// app/api/loans/update-status/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import { Loan } from '@/lib/database'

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

    // Validate status
    const validStatuses = ['pending', 'approved', 'rejected', 'active', 'defaulted', 'completed', 'overdue']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status' },
        { status: 400 }
      )
    }

    // Find loan
    const existingLoan = await Loan.findOne({ loanId: loanId })
    if (!existingLoan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      )
    }

    // Check if status is already set
    if (existingLoan.status === status) {
      return NextResponse.json(
        { success: false, error: `Loan is already ${status}` },
        { status: 400 }
      )
    }

    // Prepare update data
    const updateData: any = {
      status,
      $push: {
        statusHistory: {
          status: status,
          changedBy: userId,
          changedAt: new Date(),
          notes: notes || `Status changed from ${existingLoan.status} to ${status}`
        }
      }
    };
    
    // Set date based on status
    const now = new Date();
    switch(status) {
      case 'approved':
        updateData.approvedDate = now;
        break;
      case 'active':
        updateData.disbursedDate = now;
        updateData.dateDisbursed = now;
        break;
      case 'defaulted':
        updateData.defaultedDate = now;
        break;
      case 'completed':
        updateData.completedDate = now;
        break;
      case 'overdue':
        updateData.overdueDate = now;
        break;
      case 'rejected':
        updateData.rejectedDate = now;
        break;
    }

    // If marking as completed, check if loan is fully paid
    if (status === 'completed') {
      if (existingLoan.runningBalance > 0) {
        return NextResponse.json(
          { success: false, error: 'Cannot mark as completed while there is an outstanding balance' },
          { status: 400 }
        )
      }
    }

    // Update loan
    const loan = await Loan.findOneAndUpdate(
      { loanId: loanId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Failed to update loan' },
        { status: 500 }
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