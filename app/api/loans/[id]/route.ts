
// app/api/loans/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import mongoose from 'mongoose'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()
    
    const { id } = await params
    
    console.log('🔍 GET Loan request for ID:', id)
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Loan ID is required' },
        { status: 400 }
      )
    }
    
    const db = mongoose.connection.db
    if (!db) {
      return NextResponse.json(
        { success: false, error: 'Database not connected' },
        { status: 500 }
      )
    }
    
    const loansCollection = db.collection('loans')
    
    let loan
    
    // Try multiple ways to find the loan
    if (mongoose.isValidObjectId(id)) {
      console.log('🔍 Trying as MongoDB ObjectId...')
      loan = await loansCollection.findOne({ _id: new mongoose.Types.ObjectId(id) })
    }
    
    if (!loan) {
      console.log('🔍 Trying as loanId string...')
      loan = await loansCollection.findOne({ loanId: id })
    }
    
    if (!loan) {
      // List available loans for debugging
      const availableLoans = await loansCollection.find({})
        .project({ loanId: 1, borrowerName: 1, status: 1, loanAmount: 1 })
        .limit(10)
        .toArray()
      
      console.log('❌ Loan not found. Available loans:', availableLoans.map(l => l.loanId))
      
      return NextResponse.json({
        success: false,
        error: `Loan not found with ID: "${id}"`,
        availableLoans: availableLoans.map(l => l.loanId),
        sampleLoans: availableLoans
      }, { status: 404 })
    }
    
    console.log('✅ Found loan:', loan.loanId)
    
    return NextResponse.json({
      success: true,
      data: loan,
    })
  } catch (error: any) {
    console.error('❌ Error fetching loan:', error)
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
    
    console.log('🔄 PUT Update request for ID:', id)
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Loan ID is required' },
        { status: 400 }
      )
    }
    
    const body = await request.json()
    console.log('📝 Update body:', body)
    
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
    
    const db = mongoose.connection.db
    if (!db) {
      return NextResponse.json(
        { success: false, error: 'Database not connected' },
        { status: 500 }
      )
    }
    
    const loansCollection = db.collection('loans')
    
    // Find the loan first
    let loan
    
    if (mongoose.isValidObjectId(id)) {
      console.log('🔍 Looking for loan by ObjectId:', id)
      loan = await loansCollection.findOne({ _id: new mongoose.Types.ObjectId(id) })
    }
    
    if (!loan) {
      console.log('🔍 Looking for loan by loanId:', id)
      loan = await loansCollection.findOne({ loanId: id })
    }
    
    if (!loan) {
      console.log('❌ Loan not found in database')
      const availableLoans = await loansCollection.find({})
        .project({ loanId: 1, borrowerName: 1, status: 1 })
        .limit(5)
        .toArray()
      
      return NextResponse.json({
        success: false,
        error: `Loan "${id}" not found in database.`,
        availableLoans: availableLoans.map(l => l.loanId)
      }, { status: 404 })
    }
    
    console.log('✅ Found loan to update:', loan.loanId, 'Current status:', loan.status)
    
    // Prepare update
    const now = new Date()
    const updateData: any = {
      $set: {
        status: status,
        updatedAt: now
      },
      $push: {
        statusHistory: {
          status: status,
          changedBy: userId,
          changedAt: now,
          notes: notes || ''
        }
      }
    }
    
    // Set date based on status
    switch(status) {
      case 'approved':
        updateData.$set.approvedDate = now
        break
      case 'active':
        updateData.$set.disbursedDate = now
        break
      case 'defaulted':
        updateData.$set.defaultedDate = now
        break
      case 'completed':
        updateData.$set.completedDate = now
        break
      case 'rejected':
        updateData.$set.rejectedDate = now
        break
    }
    
    // Perform update
    const result = await loansCollection.updateOne(
      { _id: loan._id },
      updateData
    )
    
    console.log('📊 Update result:', result)
    
    if (result.modifiedCount === 0) {
      return NextResponse.json({
        success: false,
        error: 'Failed to update loan'
      }, { status: 500 })
    }
    
    // Get updated loan
    const updatedLoan = await loansCollection.findOne({ _id: loan._id })
    
    console.log('✅ Successfully updated loan:', updatedLoan?.loanId, 'New status:', updatedLoan?.status)
    
    return NextResponse.json({
      success: true,
      data: updatedLoan,
      message: `Loan status updated from ${loan.status} to ${status}`
    })
    
  } catch (error: any) {
    console.error('❌ Error updating loan:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update loan' },
      { status: 500 }
    )
  }
}
