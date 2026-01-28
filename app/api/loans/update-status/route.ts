/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/update-status/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import { Loan } from '@/lib/database'  // Changed from updateLoanStatus to Loan

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    
    const body = await request.json()
    
    const { loanId, status, notes, userId = 'system' } = body
    
    if (!loanId || !status) {
      return NextResponse.json(
        { success: false, error: 'Loan ID and status are required' },
        { status: 400 }
      )
    }

    // Update loan status directly
    const updateData: any = {
      status,
      $push: {
        statusHistory: {
          status: status,
          changedBy: userId,
          changedAt: new Date(),
          notes: notes || ''
        }
      }
    };
    
    // Set date based on status
    switch(status) {
      case 'approved':
        updateData.approvedDate = new Date();
        break;
      case 'active':
        updateData.disbursedDate = new Date();
        break;
      case 'defaulted':
        updateData.defaultedDate = new Date();
        break;
      case 'completed':
        updateData.completedDate = new Date();
        break;
    }

    // Update loan
    const loan = await Loan.findOneAndUpdate(
      { loanId: loanId },
      updateData,
      { new: true }
    );

    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: loan,
      message: `Loan status updated to ${status}`
    })
    
  } catch (error: any) {
    console.error('Error updating loan status:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update loan status' },
      { status: 500 }
    )
  }
}