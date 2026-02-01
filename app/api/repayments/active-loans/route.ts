import { NextRequest, NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';  // Changed import
// Remove: import dbConnect from '@/lib/dbConnect'

export async function GET(request: NextRequest) {
  try {
    await dbConnect();  // This now comes from lib/database
    // ... rest of your code

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status') || 'active';
    
    // Find all active loans
    const loans = await Loan.find({
      status: { $in: ['active', 'approved'] },
      runningBalance: { $gt: 0 }
    })
    .sort({ nextPaymentDate: 1 })
    .lean();

    // Calculate expected repayments for each loan
    const loansWithExpectedRepayments = loans.map(loan => {
      // Calculate expected monthly payment if not set
      const monthlyPayment = loan.monthlyPayment || 
        (loan.loanAmount / (loan.loanTerm || 12));
      
      // Calculate next installment number
      const nextInstallment = (loan.repayments?.length || 0) + 1;
      
      // Check if overdue
      const today = new Date();
      const nextPaymentDate = loan.nextPaymentDate ? new Date(loan.nextPaymentDate) : null;
      const isOverdue = nextPaymentDate ? nextPaymentDate < today : false;
      const daysOverdue = nextPaymentDate ? 
        Math.floor((today.getTime() - nextPaymentDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      
      // Calculate total expected (remaining installments)
      const remainingInstallments = Math.ceil((loan.runningBalance || loan.loanAmount) / monthlyPayment);
      
      // Calculate expected payment for next installment
      const expectedAmount = Math.min(monthlyPayment, loan.runningBalance || loan.loanAmount);
      
      return {
        ...loan,
        monthlyPayment,
        nextInstallment,
        expectedAmount,
        isOverdue,
        daysOverdue,
        remainingInstallments,
        lastPaymentAmount: loan.repayments?.length > 0 ? 
          loan.repayments[loan.repayments.length - 1]?.amount : 0,
        lastPaymentDate: loan.lastPaymentDate || loan.applicationDate
      };
    });

    // Calculate statistics
    const totalActiveLoans = loans.length;
    const totalExpectedThisMonth = loansWithExpectedRepayments.reduce(
      (sum, loan) => sum + loan.expectedAmount, 0
    );
    const overdueLoans = loansWithExpectedRepayments.filter(loan => loan.isOverdue).length;
    const overdueAmount = loansWithExpectedRepayments
      .filter(loan => loan.isOverdue)
      .reduce((sum, loan) => sum + loan.expectedAmount, 0);

    // Get recently completed payments (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentPayments = await Loan.aggregate([
      {
        $match: {
          status: 'active',
          'repayments.date': { $gte: thirtyDaysAgo }
        }
      },
      { $unwind: '$repayments' },
      {
        $match: {
          'repayments.date': { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: null,
          totalPaid: { $sum: '$repayments.amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const totalPaidLast30Days = recentPayments[0]?.totalPaid || 0;
    const paymentCountLast30Days = recentPayments[0]?.count || 0;

    return NextResponse.json({
      success: true,
      data: {
        loans: loansWithExpectedRepayments,
        statistics: {
          totalActiveLoans,
          totalExpectedThisMonth,
          overdueLoans,
          overdueAmount,
          totalPaidLast30Days,
          paymentCountLast30Days,
          repaymentRate: totalActiveLoans > 0 ? 
            ((totalActiveLoans - overdueLoans) / totalActiveLoans) * 100 : 100
        }
      }
    });

  } catch (error: any) {
    console.error('Error fetching active loans for repayments:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch active loans',
        data: { loans: [], statistics: {} }
      },
      { status: 500 }
    );
  }
}