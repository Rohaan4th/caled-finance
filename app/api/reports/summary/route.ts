import { NextResponse } from 'next/server';
import { dbConnect, Loan, Borrower } from '@/lib/database';  // Fixed import
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'current_month';
    
    let startDate, endDate;
    const today = new Date();

    switch (period) {
      case 'current_month':
        startDate = startOfMonth(today);
        endDate = endOfMonth(today);
        break;
      case 'last_month':
        startDate = startOfMonth(subMonths(today, 1));
        endDate = endOfMonth(subMonths(today, 1));
        break;
      case 'quarter':
        startDate = subMonths(today, 3);
        endDate = today;
        break;
      case 'year':
        startDate = subMonths(today, 12);
        endDate = today;
        break;
      default:
        startDate = subMonths(today, 1);
        endDate = today;
    }

    // Get financial data
    const [loans, borrowers] = await Promise.all([
      // Loans disbursed in period
      Loan.find({
        disbursedDate: { $gte: startDate, $lte: endDate },
        status: { $in: ['approved', 'active'] }
      }).lean(),
      
      // Active borrowers
      Borrower.find({ status: 'active' }).lean()
    ]);

    // Get all active loans to calculate portfolio
    const activeLoans = await Loan.find({ 
      status: { $in: ['active', 'approved'] } 
    }).lean();

    // Calculate total received from all repayments
    let totalReceived = 0;
    let totalOverdue = 0;
    const todayDate = new Date();

    activeLoans.forEach(loan => {
      // Calculate repayments received
      if (loan.repayments) {
        loan.repayments.forEach((repayment: { status: string; date: Date; amount?: number }) => {
          if (repayment.status === 'paid' && repayment.date >= startDate && repayment.date <= endDate) {
            totalReceived += repayment.amount || 0;
          }
        });
      }

      // Check for overdue (if nextPaymentDate exists and is in the past)
      if (loan.nextPaymentDate && new Date(loan.nextPaymentDate) < todayDate) {
        totalOverdue += loan.runningBalance || 0;
      }
    });

    const totalDisbursed = loans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0);
    
    // Calculate performance metrics
    const netCashFlow = totalReceived - totalDisbursed;
    const collectionEfficiency = totalDisbursed > 0 ? 
      ((totalReceived / totalDisbursed) * 100) : 0;
    
    // Aggregate loan portfolio by type
    const loanPortfolioMap = new Map();
    activeLoans.forEach(loan => {
      const type = loan.loanType || 'personal';
      const current = loanPortfolioMap.get(type) || { total: 0, count: 0 };
      loanPortfolioMap.set(type, {
        total: current.total + (loan.runningBalance || loan.loanAmount || 0),
        count: current.count + 1
      });
    });

    const loanPortfolio = Array.from(loanPortfolioMap.entries()).map(([loanType, data]) => ({
      _id: loanType,
      total: data.total,
      count: data.count
    }));

    // Generate insights and recommendations
    const insights = generateInsights(
      netCashFlow,
      collectionEfficiency,
      totalOverdue,
      loanPortfolio
    );

    return NextResponse.json({
      success: true,
      data: {
        period: {
          start: startDate,
          end: endDate,
          label: period
        },
        summary: {
          totalDisbursed,
          totalReceived,
          netCashFlow,
          totalOverdue,
          activeBorrowers: borrowers.length,
          activeLoans: activeLoans.length,
          totalPortfolioValue: loanPortfolio.reduce((sum, type) => sum + type.total, 0)
        },
        performance: {
          collectionEfficiency: Math.min(100, collectionEfficiency),
          defaultRate: calculateDefaultRate(activeLoans.length, totalOverdue > 0 ? 1 : 0),
          portfolioHealth: calculatePortfolioHealth(collectionEfficiency, totalOverdue)
        },
        portfolioBreakdown: loanPortfolio,
        insights
      }
    });

  } catch (error) {
    console.error('Report error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

function calculateDefaultRate(totalLoans: number, overdueCount: number): number {
  return totalLoans > 0 ? (overdueCount / totalLoans) * 100 : 0;
}

function calculatePortfolioHealth(collectionEfficiency: number, totalOverdue: number): string {
  if (collectionEfficiency >= 90 && totalOverdue < 1000000) return 'Excellent';
  if (collectionEfficiency >= 80 && totalOverdue < 5000000) return 'Good';
  if (collectionEfficiency >= 70) return 'Fair';
  return 'Needs Attention';
}

function generateInsights(
  netCashFlow: number,
  collectionEfficiency: number,
  totalOverdue: number,
  portfolio: any[]
): string[] {
  const insights: string[] = [];

  if (netCashFlow < 0) {
    insights.push(`⚠️ Negative cash flow: MWK ${Math.abs(netCashFlow).toLocaleString()} more disbursed than received. Consider reducing disbursements or improving collections.`);
  } else {
    insights.push(`✅ Positive cash flow: MWK ${netCashFlow.toLocaleString()} more received than disbursed. Good financial position.`);
  }

  if (collectionEfficiency < 80) {
    insights.push(`⚠️ Collection efficiency at ${collectionEfficiency.toFixed(1)}%. Need to improve follow-up on overdue payments.`);
  } else {
    insights.push(`✅ Strong collection efficiency: ${collectionEfficiency.toFixed(1)}%. Collections process is effective.`);
  }

  if (totalOverdue > 1000000) {
    insights.push(`🚨 High overdue amount: MWK ${totalOverdue.toLocaleString()}. Focus on recovery efforts.`);
  }

  // Portfolio concentration insights
  const largestPortfolio = portfolio.sort((a, b) => b.total - a.total)[0];
  if (largestPortfolio && largestPortfolio.total > 10000000) {
    insights.push(`📊 ${largestPortfolio._id} loans make up the largest portion of your portfolio. Consider diversification.`);
  }

  if (insights.length === 0) {
    insights.push("✅ All metrics are within healthy ranges. Continue current operations.");
  }

  return insights;
}