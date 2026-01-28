import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Loan from '@/models/Loan'
import { Types } from 'mongoose'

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

    // Validate loan ID format
    let query: any
    if (Types.ObjectId.isValid(loanId)) {
      query = { _id: loanId }
    } else {
      query = { loanId: loanId }
    }

    // Update loan status
    const loan = await Loan.findOneAndUpdate(
      query,
      { 
        $set: { 
          status: status,
          updatedAt: new Date()
        },
        $push: {
          statusHistory: {
            status: status,
            changedBy: userId,
            changedAt: new Date(),
            notes: notes || ''
          }
        }
      },
      { new: true }
    )

    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      )
    }

    // If status is changed to 'approved', create repayment schedule
    if (status === 'approved' && !loan.repaymentSchedule?.length) {
      const repaymentSchedule = []
      const monthlyPayment = loan.monthlyPayment || loan.loanAmount / loan.loanTerm
      
      for (let i = 1; i <= loan.loanTerm; i++) {
        const installmentDate = new Date(loan.applicationDate || new Date())
        installmentDate.setMonth(installmentDate.getMonth() + i)
        
        repaymentSchedule.push({
          installmentNumber: i,
          dueDate: installmentDate,
          amount: monthlyPayment,
          status: 'pending',
          principal: loan.loanAmount / loan.loanTerm,
          interest: monthlyPayment - (loan.loanAmount / loan.loanTerm),
        })
      }
      
      await Loan.findByIdAndUpdate(loan._id, {
        repaymentSchedule,
        disbursementDate: new Date()
      })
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