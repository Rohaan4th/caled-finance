// app/analytics/api/repayments/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'current_month';
    
    // Mock data - Replace with your actual database query
    const repaymentData = {
      summary: {
        totalDueThisMonth: 42850000,
        overdueAmount: 3250000,
        repaymentRate: 98.2,
        onTimePayments: 245,
        latePayments: 12,
        defaultedPayments: 3
      },
      monthlyTrend: [
        { month: 'Jan', paid: 42, overdue: 3 },
        { month: 'Feb', paid: 48, overdue: 2 },
        { month: 'Mar', paid: 52, overdue: 4 },
        { month: 'Apr', paid: 45, overdue: 5 },
        { month: 'May', paid: 58, overdue: 3 },
        { month: 'Jun', paid: 62, overdue: 2 },
      ],
      byLoanType: [
        { type: 'Personal', repaymentRate: 97.5, averageDelay: 2.3 },
        { type: 'Business', repaymentRate: 98.8, averageDelay: 1.8 },
        { type: 'Mortgage', repaymentRate: 99.2, averageDelay: 1.2 },
        { type: 'Auto', repaymentRate: 96.7, averageDelay: 3.1 },
        { type: 'Education', repaymentRate: 95.4, averageDelay: 4.5 },
      ]
    };

    return NextResponse.json({
      success: true,
      data: repaymentData
    });

  } catch (error: any) {
    console.error('Error in repayments analytics API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch repayment analytics' },
      { status: 500 }
    );
  }
}