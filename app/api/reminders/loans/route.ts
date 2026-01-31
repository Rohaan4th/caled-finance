// app/api/reminders/route.ts
import { NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';
import { isAfter, isBefore, differenceInDays, addDays } from 'date-fns';

export async function GET() {
  try {
    await dbConnect();

    // Get all active loans
    const loans = await Loan.find({
      status: { $in: ['active', 'approved'] },
      runningBalance: { $gt: 0 }
    }).lean() as any[];

    const today = new Date();
    const reminders = loans.map(loan => {
      const nextPaymentDate = loan.nextPaymentDate ? new Date(loan.nextPaymentDate) : null;
      const lastPaymentDate = loan.lastPaymentDate ? new Date(loan.lastPaymentDate) : null;
      
      let status: 'active' | 'overdue' | 'upcoming' | 'completed' = 'active';
      let daysUntilDue = 0;
      let riskLevel: 'low' | 'medium' | 'high' = 'low';

      if (nextPaymentDate) {
        daysUntilDue = differenceInDays(nextPaymentDate, today);
        
        if (daysUntilDue < 0) {
          status = 'overdue';
        } else if (daysUntilDue <= 7) {
          status = 'upcoming';
        }

        // Calculate risk level
        if (daysUntilDue < 0 && Math.abs(daysUntilDue) > 30) {
          riskLevel = 'high';
        } else if (daysUntilDue < 0 && Math.abs(daysUntilDue) > 7) {
          riskLevel = 'medium';
        } else if (loan.runningBalance && loan.runningBalance > 10000000) {
          riskLevel = 'high';
        } else if (loan.runningBalance && loan.runningBalance > 5000000) {
          riskLevel = 'medium';
        }
      }

      return {
        _id: loan._id.toString(),
        loanId: loan.loanId,
        borrowerName: loan.borrowerName,
        borrowerEmail: loan.borrowerEmail,
        borrowerPhone: loan.borrowerPhone,
        loanAmount: loan.loanAmount || 0,
        nextPaymentDate: nextPaymentDate?.toISOString() || null,
        lastPaymentDate: lastPaymentDate?.toISOString() || null,
        runningBalance: loan.runningBalance || 0,
        monthlyPayment: loan.monthlyPayment || (loan.loanAmount || 0) / (loan.loanTerm || 12),
        daysUntilDue,
        status,
        riskLevel
      };
    });

    return NextResponse.json({
      success: true,
      data: reminders
    });

  } catch (error) {
    console.error('Reminders fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reminders' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    
    const { reminderIds } = await request.json();
    
    // Update reminder sent status
    await Loan.updateMany(
      { _id: { $in: reminderIds } },
      { $set: { lastReminderSent: new Date() } }
    );

    return NextResponse.json({
      success: true,
      message: 'Reminders marked as sent'
    });

  } catch (error: any) {
    console.error('Reminders send error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to send reminders' },
      { status: 500 }
    );
  }
}