import { NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';
import { addDays, isAfter, isBefore, differenceInDays } from 'date-fns';

export async function GET() {
  try {
    await dbConnect();

    const today = new Date();
    const next30Days = addDays(today, 30);

    // Find active loans with next payment date
    const loans = await Loan.find({
      status: { $in: ['active', 'approved'] },
      runningBalance: { $gt: 0 }
    }).lean();

    const repayments = loans.flatMap((loan: any) => {
      if (!loan.nextPaymentDate) return [];
      
      const dueDate = new Date(loan.nextPaymentDate);
      const isOverdue = isBefore(dueDate, today);
      const isUpcoming = isAfter(dueDate, today) && isBefore(dueDate, next30Days);
      
      if (isOverdue || isUpcoming) {
        return {
          id: loan._id.toString(),
          loanId: loan.loanId,
          borrower: loan.borrowerName,
          amount: loan.monthlyPayment || (loan.loanAmount / (loan.loanTerm || 12)),
          dueDate: dueDate.toISOString(),
          status: isOverdue ? 'overdue' : 'upcoming',
          overdue: isOverdue,
          installmentNumber: loan.repayments ? loan.repayments.length + 1 : 1,
          totalInstallments: loan.loanTerm || 12,
          loanType: loan.loanType || 'personal'
        };
      }
      return [];
    });

    // Calculate totals
    const totalDue = repayments.reduce((sum, r) => sum + r.amount, 0);
    const overdueAmount = repayments
      .filter(r => r.overdue)
      .reduce((sum, r) => sum + r.amount, 0);
    
    // Calculate repayment rate
    const completedLoans = await Loan.countDocuments({ status: 'completed' });
    const totalActiveLoans = await Loan.countDocuments({ 
      status: { $in: ['active', 'approved', 'completed'] } 
    });
    
    const repaymentRate = totalActiveLoans > 0 ? 
      (completedLoans / totalActiveLoans) * 100 : 0;

    return NextResponse.json({
      success: true,
      data: {
        repayments,
        totalDue,
        overdueAmount,
        repaymentRate
      }
    });

  } catch (error) {
    console.error('Repayments error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch repayments' },
      { status: 500 }
    );
  }
}