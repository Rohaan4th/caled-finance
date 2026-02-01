// app/api/repayments/active-loans/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Find all active loans with positive balance
    const loans = await Loan.find({
      status: { $in: ['active', 'approved'] },
      runningBalance: { $gt: 0 }
    })
    .sort({ nextPaymentDate: 1 })
    .lean();

    // Calculate expected repayments for each loan
    const today = new Date();
    const loansWithExpectedRepayments = loans.map(loan => {
      // Calculate expected monthly payment if not set
      const monthlyPayment = loan.monthlyPayment || 
        Math.ceil(loan.loanAmount / (loan.loanTerm || 12));
      
      // Calculate next installment number
      const nextInstallment = (loan.repayments?.length || 0) + 1;
      
      // Check if overdue
      const nextPaymentDate = loan.nextPaymentDate ? new Date(loan.nextPaymentDate) : null;
      const isOverdue = nextPaymentDate ? nextPaymentDate < today : false;
      const daysOverdue = nextPaymentDate ? 
        Math.floor((today.getTime() - nextPaymentDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      
      // Calculate remaining balance
      const remainingBalance = loan.runningBalance || loan.loanAmount;
      
      // Calculate remaining installments
      const remainingInstallments = Math.ceil(remainingBalance / monthlyPayment);
      
      // Calculate expected payment for next installment
      const expectedAmount = Math.min(monthlyPayment, remainingBalance);
      
      return {
        ...loan,
        monthlyPayment,
        nextInstallment,
        expectedAmount,
        isOverdue,
        daysOverdue: Math.max(0, daysOverdue),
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

    // Calculate repayment rate (percentage of loans not overdue)
    const repaymentRate = totalActiveLoans > 0 ? 
      ((totalActiveLoans - overdueLoans) / totalActiveLoans) * 100 : 100;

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
          repaymentRate: Math.round(repaymentRate * 10) / 10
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