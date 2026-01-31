import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { Loan } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const [
      totalLoans,
      activeLoans,
      pendingLoans,
      defaultedLoans,
      portfolioValue,
      completedLoans
    ] = await Promise.all([
      Loan.countDocuments(),
      Loan.countDocuments({ status: 'active' }),
      Loan.countDocuments({ status: 'pending' }),
      Loan.countDocuments({ status: 'defaulted' }),
      Loan.aggregate([
        { $match: { status: { $in: ['active', 'approved'] } } },
        { $group: { _id: null, total: { $sum: '$loanAmount' } } }
      ]),
      Loan.countDocuments({ status: 'completed' })
    ]);
    
    // Calculate repayment rate
    const totalProcessedLoans = activeLoans + completedLoans;
    const repaymentRate = totalProcessedLoans > 0 
      ? (completedLoans / totalProcessedLoans) * 100 
      : 0;
    
    return NextResponse.json({
      success: true,
      data: {
        totalLoans,
        activeLoans,
        pendingLoans,
        defaultedLoans,
        portfolioValue: portfolioValue[0]?.total || 0,
        repaymentRate: Math.round(repaymentRate * 10) / 10
      }
    });
    
  } catch (error: any) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch stats',
        data: {
          totalLoans: 0,
          activeLoans: 0,
          pendingLoans: 0,
          defaultedLoans: 0,
          portfolioValue: 0,
          repaymentRate: 0
        }
      },
      { status: 500 }
    );
  }
}