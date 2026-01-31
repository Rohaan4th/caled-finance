import { NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';  // Fixed import
import { format, subMonths } from 'date-fns';

export async function GET(request: Request) {
  try {
    await dbConnect();  // Use Mongoose connection

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '6_months';
    
    // Calculate date range
    let months = 6;
    if (range === '3_months') months = 3;
    if (range === '1_year') months = 12;
    if (range === 'all') months = 60; // 5 years

    const startDate = subMonths(new Date(), months);
    
    // Get loans created in the date range
    const loans = await Loan.find({
      createdAt: { $gte: startDate }
    }).lean();

    // Aggregate by month
    const monthlyData: Record<string, {
      month: string;
      loansDisbursed: number;
      amountDisbursed: number;
      repaymentsReceived: number;
      amountReceived: number;
      netCashFlow: number;
    }> = {};

    // Initialize months
    for (let i = 0; i < months; i++) {
      const date = subMonths(new Date(), i);
      const monthKey = format(date, 'yyyy-MM');
      const monthLabel = format(date, 'MMM yyyy');
      
      monthlyData[monthKey] = {
        month: monthLabel,
        loansDisbursed: 0,
        amountDisbursed: 0,
        repaymentsReceived: 0,
        amountReceived: 0,
        netCashFlow: 0
      };
    }

    // Process loans
    loans.forEach(loan => {
      if (loan.status === 'approved' || loan.status === 'active') {
        const disbursementDate = loan.disbursedDate || loan.approvedDate || loan.createdAt;
        if (disbursementDate) {
          const monthKey = format(new Date(disbursementDate), 'yyyy-MM');
          if (monthlyData[monthKey]) {
            monthlyData[monthKey].loansDisbursed += 1;
            monthlyData[monthKey].amountDisbursed += loan.loanAmount || 0;
          }
        }
      }
      
      // Process repayments from the loan's repayments array
      if (loan.repayments && loan.repayments.length > 0) {
        loan.repayments.forEach((repayment: { status: string; date: Date; amount?: number }) => {
          if (repayment.status === 'paid' && repayment.date) {
            const monthKey = format(new Date(repayment.date), 'yyyy-MM');
            if (monthlyData[monthKey]) {
              monthlyData[monthKey].repaymentsReceived += 1;
              monthlyData[monthKey].amountReceived += repayment.amount || 0;
            }
          }
        });
      }
    });

    // Calculate net cash flow
    Object.keys(monthlyData).forEach(key => {
      monthlyData[key].netCashFlow = 
        monthlyData[key].amountReceived - monthlyData[key].amountDisbursed;
    });

    // Convert to array and sort chronologically
    const monthlyStats = Object.values(monthlyData)
      .sort((a, b) => {
        const dateA = new Date(a.month);
        const dateB = new Date(b.month);
        return dateA.getTime() - dateB.getTime();
      });

    // Calculate totals
    const totalStats = {
      totalLoansDisbursed: monthlyStats.reduce((sum, month) => sum + month.loansDisbursed, 0),
      totalAmountDisbursed: monthlyStats.reduce((sum, month) => sum + month.amountDisbursed, 0),
      totalRepaymentsReceived: monthlyStats.reduce((sum, month) => sum + month.repaymentsReceived, 0),
      totalAmountReceived: monthlyStats.reduce((sum, month) => sum + month.amountReceived, 0),
      totalNetCashFlow: monthlyStats.reduce((sum, month) => sum + month.netCashFlow, 0)
    };

    return NextResponse.json({
      success: true,
      data: {
        monthlyStats,
        totalStats,
        timeframe: range
      }
    });

  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}