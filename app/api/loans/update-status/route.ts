
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/update-status/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import { Loan } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    
    const body = await request.json()
    
    console.log('Update status request:', body)
    
    const { loanId, status, notes, userId = 'admin' } = body
    
    if (!loanId || !status) {
      return NextResponse.json(
        { success: false, error: 'Loan ID and status are required' },
        { status: 400 }
      )
    }

    // Validate status
    const validStatuses = ['pending', 'approved', 'rejected', 'active', 'defaulted', 'completed']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      )
    }

    // Check if loan exists
    const existingLoan = await Loan.findOne({ loanId: loanId })
    
    if (!existingLoan) {
      // For debugging, list some loans
      const sampleLoans = await Loan.find({}).select('loanId borrowerName status').limit(5).lean()
      
      return NextResponse.json({
        success: false,
        error: `Loan "${loanId}" not found. Available loans: ${sampleLoans.map(l => l.loanId).join(', ')}`,
        availableLoans: sampleLoans
      }, { status: 404 })
    }

    // Prepare update data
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
    const now = new Date();
    switch(status) {
      case 'approved':
        updateData.approvedDate = now;
        break;
      case 'active':
        updateData.disbursedDate = now;
        break;
      case 'defaulted':
        updateData.defaultedDate = now;
        break;
      case 'completed':
        updateData.completedDate = now;
        break;
      case 'rejected':
        updateData.rejectedDate = now;
        break;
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

    console.log('Successfully updated loan:', loan.loanId)
    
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
