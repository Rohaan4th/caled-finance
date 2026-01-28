/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/update-status/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { updateLoanStatus } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { loanId, status, userId = 'admin', notes = '' } = body;
    
    if (!loanId || !status) {
      return NextResponse.json(
        { success: false, error: 'Loan ID and status are required' },
        { status: 400 }
      );
    }
    
    const updatedLoan = await updateLoanStatus(loanId, status, userId, notes);
    
    return NextResponse.json({
      success: true,
      data: updatedLoan,
      message: `Loan status updated to ${status}`
    });
    
  } catch (error: any) {
    console.error('Error updating loan status:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update loan status' },
      { status: 500 }
    );
  }
}