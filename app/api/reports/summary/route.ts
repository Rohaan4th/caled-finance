// app/api/reports/summary/route.ts
import { NextResponse } from 'next/server';
import { dbConnect, Loan, Borrower } from '@/lib/database';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

// Mark as dynamic since we use request.url
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    await dbConnect();

    // Get search params correctly
    const url = new URL(request.url)
    const searchParams = url.searchParams
    const period = searchParams.get('period') || 'current_month';
    const startParam = searchParams.get('start');
    const endParam = searchParams.get('end');
    
    // ... rest of your code stays the same
    
    let startDate, endDate;
    const today = new Date();

    // Handle custom date range
    if (startParam && endParam) {
      startDate = new Date(startParam);
      endDate = new Date(endParam);
    } else {
      switch (period) {
        case 'today':
          startDate = new Date(today.setHours(0, 0, 0, 0));
          endDate = new Date(today.setHours(23, 59, 59, 999));
          break;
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
        case 'ytd':
          startDate = new Date(today.getFullYear(), 0, 1);
          endDate = today;
          break;
        default:
          startDate = subMonths(today, 1);
          endDate = today;
      }
    }

    // Get loans data for the period
    const loansInPeriod = await Loan.find({
      applicationDate: { $gte: startDate, $lte: endDate }
    }).lean();

    // Get all active loans
    const activeLoans = await Loan.find({ 
      status: { $in: ['active', 'approved'] } 
    }).lean();

    // Get all borrowers
    const allBorrowers = await Borrower.find().lean();
    const activeBorrowers = allBorrowers.filter(borrower => borrower.status === 'active');

    // Calculate key metrics
    let totalDisbursed = 0;
    let totalReceived = 0;
    let totalOverdue = 0;
    let totalDefaulted = 0;
    let totalApproved = 0;
    let totalPending = 0;
    const todayDate = new Date();

    // Calculate from all loans
    const allLoans = await Loan.find().lean();
    
    allLoans.forEach(loan => {
      const loanAmount = loan.loanAmount || 0;
      const runningBalance = loan.runningBalance || 0;
      
      // Disbursed in period
      if (loan.disbursedDate && 
          new Date(loan.disbursedDate) >= startDate && 
          new Date(loan.disbursedDate) <= endDate &&
          (loan.status === 'active' || loan.status === 'completed')) {
        totalDisbursed += loanAmount;
      }

      // Status counts
      if (loan.status === 'approved') totalApproved++;
      if (loan.status === 'pending') totalPending++;
      if (loan.status === 'defaulted') totalDefaulted++;

      // Repayments received
      if (loan.repayments && loan.repayments.length > 0) {
        loan.repayments.forEach((repayment: any) => {
          if (repayment.status === 'paid' && repayment.date) {
            const paymentDate = new Date(repayment.date);
            if (paymentDate >= startDate && paymentDate <= endDate) {
              totalReceived += repayment.amount || 0;
            }
          }
        });
      }

      // Overdue amount (if nextPaymentDate is in the past)
      if (loan.nextPaymentDate && new Date(loan.nextPaymentDate) < todayDate) {
        totalOverdue += runningBalance;
      }
    });

    // Calculate portfolio value
    const totalPortfolioValue = activeLoans.reduce((sum, loan) => 
      sum + (loan.runningBalance || loan.loanAmount || 0), 0
    );

    // Calculate performance metrics
    const netCashFlow = totalReceived - totalDisbursed;
    const collectionEfficiency = totalDisbursed > 0 ? 
      ((totalReceived / totalDisbursed) * 100) : 0;
    
    const defaultRate = allLoans.length > 0 ? 
      (totalDefaulted / allLoans.length) * 100 : 0;

    // Portfolio breakdown by type
    const portfolioBreakdown = activeLoans.reduce((acc: any, loan) => {
      const type = loan.loanType || 'personal';
      if (!acc[type]) {
        acc[type] = { total: 0, count: 0, averageAmount: 0 };
      }
      acc[type].total += loan.runningBalance || loan.loanAmount || 0;
      acc[type].count += 1;
      return acc;
    }, {});

    const portfolioArray = Object.entries(portfolioBreakdown).map(([loanType, data]: [string, any]) => ({
      _id: loanType.charAt(0).toUpperCase() + loanType.slice(1),
      total: data.total,
      count: data.count,
      averageAmount: data.count > 0 ? data.total / data.count : 0,
      percentage: totalPortfolioValue > 0 ? (data.total / totalPortfolioValue) * 100 : 0
    })).sort((a, b) => b.total - a.total);

    // Generate insights
    const insights = generateInsights(
      netCashFlow,
      collectionEfficiency,
      defaultRate,
      totalOverdue,
      portfolioArray,
      totalPortfolioValue
    );

    // Calculate growth metrics (if comparing periods)
    let growthRate = 0;
    if (period === 'current_month' || period === 'last_month') {
      const previousPeriodStart = subMonths(startDate, 1);
      const previousPeriodEnd = subMonths(endDate, 1);
      
      const previousLoans = await Loan.find({
        applicationDate: { $gte: previousPeriodStart, $lte: previousPeriodEnd }
      }).lean();

      const previousDisbursed = previousLoans.reduce((sum, loan) => 
        sum + (loan.loanAmount || 0), 0
      );

      growthRate = previousDisbursed > 0 ? 
        ((totalDisbursed - previousDisbursed) / previousDisbursed) * 100 : 0;
    }

    return NextResponse.json({
      success: true,
      data: {
        period: {
          start: startDate.toISOString(),
          end: endDate.toISOString(),
          label: period.replace('_', ' ').toUpperCase(),
          display: `${format(startDate, 'dd MMM yyyy')} - ${format(endDate, 'dd MMM yyyy')}`
        },
        summary: {
          totalDisbursed,
          totalReceived,
          netCashFlow,
          totalOverdue,
          activeBorrowers: activeBorrowers.length,
          activeLoans: activeLoans.length,
          totalPortfolioValue,
          pendingLoans: totalPending,
          approvedLoans: totalApproved,
          defaultedLoans: totalDefaulted
        },
        performance: {
          collectionEfficiency: Math.min(100, Math.max(0, collectionEfficiency)),
          defaultRate: Math.min(100, Math.max(0, defaultRate)),
          growthRate: growthRate,
          portfolioHealth: calculatePortfolioHealth(collectionEfficiency, defaultRate, totalOverdue),
          cashFlowHealth: netCashFlow >= 0 ? 'Positive' : 'Negative'
        },
        portfolioBreakdown: portfolioArray,
        insights,
        recommendations: generateRecommendations(
          netCashFlow,
          collectionEfficiency,
          defaultRate,
          totalOverdue,
          portfolioArray
        )
      }
    });

  } catch (error) {
    console.error('Report error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to generate report',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

function calculatePortfolioHealth(collectionEfficiency: number, defaultRate: number, totalOverdue: number): string {
  if (collectionEfficiency >= 95 && defaultRate < 1 && totalOverdue < 1000000) return 'Excellent 🏆';
  if (collectionEfficiency >= 85 && defaultRate < 3 && totalOverdue < 3000000) return 'Good 👍';
  if (collectionEfficiency >= 75 && defaultRate < 5 && totalOverdue < 5000000) return 'Fair ⚠️';
  if (collectionEfficiency >= 60 && defaultRate < 8) return 'Needs Attention 📋';
  return 'Critical 🚨';
}

function generateInsights(
  netCashFlow: number,
  collectionEfficiency: number,
  defaultRate: number,
  totalOverdue: number,
  portfolio: any[],
  totalPortfolio: number
): string[] {
  const insights: string[] = [];

  // Cash flow insights
  if (netCashFlow > 0) {
    insights.push(`✅ Positive cash flow of ${formatCurrency(netCashFlow)} indicates healthy financial operations.`);
  } else if (netCashFlow < -1000000) {
    insights.push(`⚠️ Negative cash flow of ${formatCurrency(Math.abs(netCashFlow))}. Consider optimizing disbursement schedules.`);
  }

  // Collection efficiency insights
  if (collectionEfficiency >= 95) {
    insights.push(`🏆 Excellent collection efficiency at ${collectionEfficiency.toFixed(1)}%! Keep up the great work.`);
  } else if (collectionEfficiency >= 85) {
    insights.push(`👍 Good collection efficiency at ${collectionEfficiency.toFixed(1)}%. Room for improvement.`);
  } else if (collectionEfficiency < 75) {
    insights.push(`📉 Low collection efficiency at ${collectionEfficiency.toFixed(1)}%. Review collection strategies.`);
  }

  // Default rate insights
  if (defaultRate < 1) {
    insights.push(`✅ Very low default rate of ${defaultRate.toFixed(2)}%. Excellent risk management.`);
  } else if (defaultRate >= 5) {
    insights.push(`🚨 High default rate of ${defaultRate.toFixed(2)}%. Review credit assessment process.`);
  }

  // Overdue insights
  if (totalOverdue > 0) {
    if (totalOverdue > 5000000) {
      insights.push(`⚠️ Significant overdue amount of ${formatCurrency(totalOverdue)}. Focus on recovery efforts.`);
    } else {
      insights.push(`📋 Manageable overdue amount of ${formatCurrency(totalOverdue)}. Monitor closely.`);
    }
  } else {
    insights.push(`✅ No overdue payments! Excellent collection management.`);
  }

  // Portfolio concentration insights
  if (portfolio.length > 0) {
    const largestType = portfolio[0];
    const concentration = (largestType.total / totalPortfolio) * 100;
    
    if (concentration > 50) {
      insights.push(`📊 High concentration in ${largestType._id} loans (${concentration.toFixed(1)}%). Consider diversification.`);
    } else if (concentration > 30) {
      insights.push(`📈 Moderate concentration in ${largestType._id} loans. Monitor for risk exposure.`);
    }
  }

  if (insights.length === 0) {
    insights.push("📊 All financial metrics are within acceptable ranges. Continue monitoring performance.");
  }

  return insights;
}

function generateRecommendations(
  netCashFlow: number,
  collectionEfficiency: number,
  defaultRate: number,
  totalOverdue: number,
  portfolio: any[]
): string[] {
  const recommendations: string[] = [];

  if (netCashFlow < -1000000) {
    recommendations.push("💰 Implement stricter disbursement controls and prioritize high-quality loans.");
    recommendations.push("💳 Offer flexible payment plans to improve cash collection.");
  }

  if (collectionEfficiency < 85) {
    recommendations.push("⏰ Set up automated payment reminders 3 days before due dates.");
    recommendations.push("📱 Implement mobile payment options for easier repayment.");
    recommendations.push("👥 Train collection team on effective communication techniques.");
  }

  if (defaultRate >= 5) {
    recommendations.push("🔍 Review and tighten credit assessment criteria.");
    recommendations.push("🏠 Increase collateral requirements for high-risk loans.");
    recommendations.push("📊 Implement early warning system for at-risk loans.");
  }

  if (totalOverdue > 3000000) {
    recommendations.push("📞 Schedule weekly follow-ups for overdue accounts.");
    recommendations.push("🤝 Consider restructuring options for struggling borrowers.");
    recommendations.push("⚖️ Initiate recovery process for long-overdue accounts.");
  }

  if (portfolio.length > 0 && portfolio[0].percentage > 50) {
    recommendations.push("🌱 Develop new loan products to diversify portfolio.");
    recommendations.push("🎯 Target underserved market segments.");
    recommendations.push("📈 Conduct market research for expansion opportunities.");
  }

  // Always include general best practices
  recommendations.push("📋 Conduct monthly portfolio reviews with management team.");
  recommendations.push("🎯 Set clear performance targets for each loan officer.");
  recommendations.push("📊 Track key metrics weekly for proactive management.");

  return recommendations;
}

// Helper function for currency formatting
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-MW', {
    style: 'currency',
    currency: 'MWK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}