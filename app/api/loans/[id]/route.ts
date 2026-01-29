
// app/api/loans/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import { Loan } from '@/lib/database'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()
    
    const { id } = await params
    
    console.log('GET Loan by ID:', id)
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Loan ID is required' },
        { status: 400 }
      )
    }
    
    // First try to find by loanId (like "LN-2024-001")
    let loan = await Loan.findOne({ loanId: id }).lean()
    
    console.log('Found by loanId?', loan ? 'Yes' : 'No')
    
    if (!loan) {
      // Try to find all loans to show what's available
      const allLoans = await Loan.find({}).select('loanId borrowerName status loanAmount').limit(10).lean()
      
      return NextResponse.json({
        success: false,
        error: `Loan not found with ID: ${id}`,
        suggestion: 'Available loans:',
        availableLoans: allLoans.map(l => ({
          loanId: l.loanId,
          borrowerName: l.borrowerName,
          status: l.status,
          amount: l.loanAmount
        }))
      }, { status: 404 })
    }
    
    return NextResponse.json({
      success: true,
      data: loan,
    })
  } catch (error: any) {
    console.error('Error fetching loan:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch loan' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()
    
    const { id } = await params
    
    console.log('PUT Update loan:', id)
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Loan ID is required' },
        { status: 400 }
      )
    }
    
    const body = await request.json()
    console.log('Update body:', body)
    
    const { status, notes, userId = 'admin' } = body
    
    if (!status) {
      return NextResponse.json(
        { success: false, error: 'Status is required' },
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
    
    // Prepare update data
    const updateData: any = {
      status: status
    }
    
    // Add status history
    updateData.$push = {
      statusHistory: {
        status: status,
        changedBy: userId,
        changedAt: new Date(),
        notes: notes || ''
      }
    }
    
    // Set date based on status
    const now = new Date()
    switch(status) {
      case 'approved':
        updateData.approvedDate = now
        break
      case 'active':
        updateData.disbursedDate = now
        break
      case 'defaulted':
        updateData.defaultedDate = now
        break
      case 'completed':
        updateData.completedDate = now
        break
      case 'rejected':
        updateData.rejectedDate = now
        break
    }
    
    // Update loan by loanId
    const loan = await Loan.findOneAndUpdate(
      { loanId: id },
      updateData,
      { new: true, runValidators: true }
    ).lean()
    
    if (!loan) {
      return NextResponse.json(
        { success: false, error: `Loan not found with ID: ${id}` },
        { status: 404 }
      )
    }
    
    console.log('Successfully updated loan:', loan.loanId)
    
    return NextResponse.json({
      success: true,
      data: loan,
      message: `Loan status updated to ${status}`
    })
  } catch (error: any) {
    console.error('Error updating loan:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update loan' },
      { status: 500 }
    )
  }
}
