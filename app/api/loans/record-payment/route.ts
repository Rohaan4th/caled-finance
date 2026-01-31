// app/api/loans/record-payment/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const data = await request.json();
    const { loanId, amount, paymentDate, paymentMethod, notes, userId = 'system' } = data;
    
    // Validate required fields
    if (!loanId || !amount || !paymentDate) {
      return NextResponse.json(
        { success: false, error: 'Loan ID, amount, and payment date are required' },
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
      date: new Date(paymentDate),
      status: 'paid',
      type: 'repayment',
      paymentMethod: paymentMethod || 'cash',
      notes: notes || '',
      uploadedAt: new Date(),
      uploadedBy: userId,
      verified: true,
      verifiedBy: userId,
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
    loan.lastPaymentDate = new Date(paymentDate);
    
    // Calculate next payment date (30 days from last payment)
    const nextPaymentDate = new Date(paymentDate);
    nextPaymentDate.setDate(nextPaymentDate.getDate() + 30);
    loan.nextPaymentDate = nextPaymentDate;
    
    // Update status if fully paid
    if (loan.runningBalance <= 0) {
      loan.status = 'completed';
      loan.completedDate = new Date();
    } else {
      // Ensure status remains active
      loan.status = 'active';
    }
    
    // Add to status history
    loan.statusHistory = loan.statusHistory || [];
    loan.statusHistory.push({
      status: loan.status,
      changedBy: userId,
      changedAt: new Date(),
      notes: `Payment of MWK ${amount.toLocaleString()} recorded via ${paymentMethod}. New balance: MWK ${loan.runningBalance.toLocaleString()}`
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