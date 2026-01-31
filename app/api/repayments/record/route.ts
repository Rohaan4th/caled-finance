import { NextRequest, NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const data = await request.json();
    const { loanId, amount, date, paymentMethod, notes } = data;

    // Validate required fields
    if (!loanId || !amount || !date) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: loanId, amount, and date are required' },
        { status: 400 }
      );
    }

    // Find the loan
    const loan = await Loan.findOne({ loanId });
    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      );
    }

    // Calculate installment number
    const currentRepayments = loan.repayments || [];
    const installmentNumber = currentRepayments.length + 1;

    // Create repayment record
    const repayment = {
      installmentNumber,
      amount: Number(amount),
      date: new Date(date),
      status: 'paid',
      type: 'repayment',
      paymentMethod: paymentMethod || 'cash',
      notes: notes || '',
      uploadedAt: new Date(),
      uploadedBy: 'system',
      verified: true,
      verifiedBy: 'system',
      verifiedAt: new Date()
    };

    // Add repayment to loan
    if (!loan.repayments) {
      loan.repayments = [];
    }
    
    loan.repayments.push(repayment);
    
    // Update running balance and total paid
    const totalPaid = loan.repayments.reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
    loan.totalPaid = totalPaid;
    
    // Calculate new running balance
    const loanTotal = loan.totalPayment || loan.loanAmount;
    loan.runningBalance = Math.max(0, loanTotal - totalPaid);
    
    // Update last payment date
    loan.lastPaymentDate = new Date(date);
    
    // Calculate next payment date (30 days from last payment)
    const nextPaymentDate = new Date(date);
    nextPaymentDate.setDate(nextPaymentDate.getDate() + 30);
    loan.nextPaymentDate = nextPaymentDate;
    
    // Update status if fully paid
    if (loan.runningBalance <= 0) {
      loan.status = 'completed';
      loan.completedDate = new Date();
    }

    // Add to status history
    loan.statusHistory = loan.statusHistory || [];
    loan.statusHistory.push({
      status: loan.status,
      changedBy: 'system',
      changedAt: new Date(),
      notes: `Payment of MWK ${amount.toLocaleString()} recorded via ${paymentMethod}`
    });

    await loan.save();

    return NextResponse.json({
      success: true,
      message: 'Payment recorded successfully',
      data: {
        loanId,
        repayment,
        newBalance: loan.runningBalance,
        totalPaid: loan.totalPaid,
        nextPaymentDate: loan.nextPaymentDate,
        status: loan.status
      }
    });

  } catch (error: any) {
    console.error('Error recording payment:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to record payment' },
      { status: 500 }
    );
  }
}