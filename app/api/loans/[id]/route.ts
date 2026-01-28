// app/api/loans/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Loan from '@/models/Loan'
import { Types } from 'mongoose'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }  // FIX: params is a Promise
) {
  try {
    await dbConnect()
    
    // FIX: Await the params Promise
    const { id } = await params
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Loan ID is required' },
        { status: 400 }
      )
    }
    
    let loan
    
    // Check if id is a MongoDB ObjectId
    if (Types.ObjectId.isValid(id)) {
      loan = await Loan.findById(id).lean()
    } else {
      // Otherwise search by loanId
      loan = await Loan.findOne({ loanId: id }).lean()
    }
    
    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      )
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
  { params }: { params: Promise<{ id: string }> }  // FIX: params is a Promise
) {
  try {
    await dbConnect()
    
    // FIX: Await the params Promise
    const { id } = await params
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Loan ID is required' },
        { status: 400 }
      )
    }
    
    const body = await request.json()
    
    // Don't allow updating certain fields
    const { loanId, _id, createdAt, updatedAt, ...updateData } = body
    
    let loan
    
    // Check if id is a MongoDB ObjectId
    if (Types.ObjectId.isValid(id)) {
      loan = await Loan.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).lean()
    } else {
      // Otherwise update by loanId
      loan = await Loan.findOneAndUpdate(
        { loanId: id },
        updateData,
        { new: true, runValidators: true }
      ).lean()
    }
    
    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: loan,
      message: 'Loan updated successfully',
    })
  } catch (error: any) {
    console.error('Error updating loan:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update loan' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }  // FIX: params is a Promise
) {
  try {
    await dbConnect()
    
    // FIX: Await the params Promise
    const { id } = await params
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Loan ID is required' },
        { status: 400 }
      )
    }
    
    let loan
    
    // Check if id is a MongoDB ObjectId
    if (Types.ObjectId.isValid(id)) {
      loan = await Loan.findByIdAndDelete(id).lean()
    } else {
      // Otherwise delete by loanId
      loan = await Loan.findOneAndDelete({ loanId: id }).lean()
    }
    
    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: loan,
      message: 'Loan deleted successfully',
    })
  } catch (error: any) {
    console.error('Error deleting loan:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete loan' },
      { status: 500 }
    )
  }
}