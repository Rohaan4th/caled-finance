// app/analytics/loans/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dashboard = searchParams.get('dashboard') || 'overview';
    
    // Mock data - Replace with your actual database query
    const loanAnalytics = {
      overview: {
        totalLoans: 1248,
        totalPortfolio: 325000000,
        activeLoans: 892,
        pendingApproval: 65,
        approvalRate: 84.5,
        defaultRate: 1.8,
        averageLoanSize: 260416,
        portfolioGrowth: 18.5
      },
      performance: {
        monthlyDisbursement: [
          { month: 'Jan', count: 45, amount: 21500000 },
          { month: 'Feb', count: 38, amount: 19500000 },
          { month: 'Mar', count: 52, amount: 26500000 },
          { month: 'Apr', count: 41, amount: 20500000 },
          { month: 'May', count: 48, amount: 24500000 },
          { month: 'Jun', count: 55, amount: 28500000 },
        ],
        repaymentRateTrend: [
          { month: 'Jan', rate: 97.2 },
          { month: 'Feb', rate: 97.5 },
          { month: 'Mar', rate: 97.8 },
          { month: 'Apr', rate: 98.0 },
          { month: 'May', rate: 98.2 },
          { month: 'Jun', rate: 98.4 },
        ],
        riskDistribution: [
          { level: 'Low Risk', count: 748, percentage: 60 },
          { level: 'Medium Risk', count: 374, percentage: 30 },
          { level: 'High Risk', count: 126, percentage: 10 },
        ]
      },
      portfolio: {
        byLoanType: [
          { type: 'Personal Loans', count: 625, amount: 156250000, percentage: 48.1 },
          { type: 'Business Loans', count: 312, amount: 93600000, percentage: 28.8 },
          { type: 'Mortgage Loans', count: 156, amount: 78000000, percentage: 12.5 },
          { type: 'Auto Loans', count: 94, amount: 23500000, percentage: 7.2 },
          { type: 'Education Loans', count: 61, amount: 12200000, percentage: 3.8 },
        ],
        byTerm: [
          { term: 'Short-term (<1 year)', count: 312, amount: 39000000, percentage: 12.0 },
          { term: 'Medium-term (1-3 years)', count: 748, amount: 187000000, percentage: 57.5 },
          { term: 'Long-term (>3 years)', count: 188, amount: 99000000, percentage: 30.5 },
        ],
        byInterestRate: [
          { range: '8-10%', count: 187, amount: 48750000, percentage: 15.0 },
          { range: '10-12%', count: 374, amount: 97500000, percentage: 30.0 },
          { range: '12-15%', count: 561, amount: 146250000, percentage: 45.0 },
          { range: '15-18%', count: 126, amount: 32500000, percentage: 10.0 },
        ]
      },
      metrics: {
        averageProcessingTime: '2.4 days',
        averageRepaymentPeriod: '18 months',
        averageInterestRate: '12.8%',
        netInterestMargin: '4.2%',
        costToIncomeRatio: '38.5%',
        returnOnAssets: '2.8%'
      }
    };

    return NextResponse.json({
      success: true,
      data: loanAnalytics
    });

  } catch (error: any) {
    console.error('Error in loans analytics API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch loans analytics' },
      { status: 500 }
    );
  }
}