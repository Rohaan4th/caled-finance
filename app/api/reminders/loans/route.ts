import { NextResponse } from 'next/server';
import { dbConnect, Loan, Borrower } from '@/lib/database';  // Fixed import
import { addMonths, subMonths } from 'date-fns';

export async function GET(request: Request) {
  try {
    await dbConnect();

    const today = new Date();
    const threeMonthsFromNow = addMonths(today, 3);
    const nineMonthsFromNow = addMonths(today, 9);

    // Find loans that are active and have dueDate between 3-9 months from now
    const loans = await Loan.find({
      status: 'active',
      dueDate: {
        $gte: threeMonthsFromNow,
        $lte: nineMonthsFromNow
      }
    }).lean();

    // Format the response
    const reminders = await Promise.all(loans.map(async (loan) => {
      // Find borrower by email (since loan has borrowerEmail)
      const borrower = await Borrower.findOne({ email: loan.borrowerEmail }).lean();
      
      const remainingMonths = loan.dueDate ? 
        Math.ceil((new Date(loan.dueDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30)) : 0;

      return {
        id: loan._id,
        loanId: loan.loanId,
        borrowerName: loan.borrowerName,
        borrowerEmail: loan.borrowerEmail,
        borrowerPhone: loan.borrowerPhone,
        loanAmount: loan.loanAmount,
        dueDate: loan.dueDate,
        remainingMonths,
        runningBalance: loan.runningBalance,
        interestRate: loan.interestRate,
        lastPaymentDate: loan.lastPaymentDate,
        riskLevel: calculateRiskLevel(remainingMonths, loan.runningBalance)
      };
    }));

    return NextResponse.json({
      success: true,
      data: {
        reminders,
        totalCount: reminders.length,
        criticalCount: reminders.filter(r => r.riskLevel === 'high').length,
        summary: {
          totalBalance: reminders.reduce((sum, r) => sum + r.runningBalance, 0),
          avgInterestRate: reminders.length > 0 ? 
            reminders.reduce((sum, r) => sum + (r.interestRate || 0), 0) / reminders.length : 0
        }
      }
    });

  } catch (error) {
    console.error('Reminders error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reminders' },
      { status: 500 }
    );
  }
}

function calculateRiskLevel(remainingMonths: number, balance: number): string {
  if (remainingMonths <= 4 && balance > 10000000) return 'high';
  if (remainingMonths <= 6 && balance > 5000000) return 'medium';
  return 'low';
}