import { NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';
import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns';

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '6_months';
    
    let monthsBack = 6;
    switch (range) {
      case '3_months':
        monthsBack = 3;
        break;
      case '1_year':
        monthsBack = 12;
        break;
      case 'all':
        monthsBack = 60; // 5 years
        break;
    }

    const monthlyStats = [];
    const today = new Date();

    for (let i = monthsBack - 1; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(today, i));
      const monthEnd = endOfMonth(subMonths(today, i));
      
      // Get loans disbursed in this month
      const disbursedLoans = await Loan.find({
        disbursedDate: { $gte: monthStart, $lte: monthEnd },
        status: { $in: ['active', 'approved', 'completed'] }
      });

      // Get repayments received in this month
      const loansWithRepayments = await Loan.find({
        'repayments.date': { $gte: monthStart, $lte: monthEnd },
        'repayments.status': 'paid'
      });

      const disbursed = disbursedLoans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0);
      
      let received = 0;
      loansWithRepayments.forEach(loan => {
        if (loan.repayments) {
          loan.repayments.forEach((repayment: any) => {
            const paymentDate = new Date(repayment.date);
            if (paymentDate >= monthStart && paymentDate <= monthEnd && repayment.status === 'paid') {
              received += repayment.amount || 0;
            }
          });
        }
      });

      monthlyStats.push({
        month: format(monthStart, 'MMM yyyy'),
        disbursed,
        received,
        netCashFlow: received - disbursed
      });
    }

    // Calculate totals
    const totalStats = monthlyStats.reduce((acc, month) => ({
      totalDisbursed: acc.totalDisbursed + month.disbursed,
      totalReceived: acc.totalReceived + month.received,
      totalNetCashFlow: acc.totalNetCashFlow + month.netCashFlow
    }), { totalDisbursed: 0, totalReceived: 0, totalNetCashFlow: 0 });

    return NextResponse.json({
      success: true,
      data: {
        monthlyStats,
        totalStats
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