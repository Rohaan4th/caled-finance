/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/repayments/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Repayment from '@/models/Repayment'
import Loan from '@/models/Loan'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const fromDate = searchParams.get('fromDate')
    const toDate = searchParams.get('toDate')
    const loanId = searchParams.get('loanId')
    
    const query: any = {}
    
    if (status) query.status = status
    if (loanId) query.loanId = loanId
    
    if (fromDate || toDate) {
      query.dueDate = {}
      if (fromDate) query.dueDate.$gte = new Date(fromDate)
      if (toDate) query.dueDate.$lte = new Date(toDate)
    }
    
    const repayments = await Repayment.find(query)
      .sort({ dueDate: 1 })
      .limit(50)
      .lean()
    
    // Get loan details for each repayment
    const repaymentsWithLoanDetails = await Promise.all(
      repayments.map(async (repayment) => {
        const loan = await Loan.findOne({ loanId: repayment.loanId })
          .select('borrowerName loanAmount loanType')
          .lean()
        
        return {
          ...repayment,
          borrowerName: loan && !Array.isArray(loan) ? loan.borrowerName : 
                       Array.isArray(loan) && loan[0]?.borrowerName || '',
          loanAmount: loan && !Array.isArray(loan) ? loan.loanAmount : 
                      Array.isArray(loan) && loan[0]?.loanAmount || 0,
          loanType: loan && !Array.isArray(loan) ? loan.loanType : 
                    Array.isArray(loan) && loan[0]?.loanType || '',
        }
      })
    )
    
    return NextResponse.json({
      success: true,
      data: repaymentsWithLoanDetails,
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}