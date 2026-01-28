/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/create/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Loan from '@/models/Loan'
import Borrower from '@/models/Borrower'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = [
      'borrowerName',
      'borrowerEmail',
      'borrowerPhone',
      'loanAmount',
      'loanType',
      'loanTerm',
      'dateOfBirth',
    ]
    
    const missingFields = requiredFields.filter(field => !body[field])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Missing required fields: ${missingFields.join(', ')}` 
        },
        { status: 400 }
      )
    }

    // Validate date of birth
    const birthDate = new Date(body.dateOfBirth)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    // Check if borrower is at least 18 years old
    if (age < 18) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Borrower must be at least 18 years old' 
        },
        { status: 400 }
      )
    }

    // Check if borrower exists, create if not
    let borrower = await Borrower.findOne({ email: body.borrowerEmail })
    
    if (!borrower) {
      // Generate borrower ID
      const borrowerCount = await Borrower.countDocuments()
      const borrowerId = `BRW-${new Date().getFullYear()}-${String(borrowerCount + 1).padStart(4, '0')}`
      
      borrower = await Borrower.create({
        borrowerId,
        fullName: body.borrowerName,
        email: body.borrowerEmail,
        phone: body.borrowerPhone,
        nationalId: body.nationalId || '',
        dateOfBirth: new Date(body.dateOfBirth),
        address: {},
        employment: {
          status: body.employmentStatus || '',
          salary: parseFloat(body.monthlyIncome) || 0,
        },
        creditScore: 500, // Default starting score
        totalLoans: 0,
        activeLoans: 0,
        totalBorrowed: 0,
        totalRepaid: 0,
        status: 'active',
      })
    } else {
      // Update existing borrower with date of birth if missing
      if (!borrower.dateOfBirth && body.dateOfBirth) {
        borrower.dateOfBirth = new Date(body.dateOfBirth)
        await borrower.save()
      }
    }

    // Generate loan ID
    const year = new Date().getFullYear()
    const loanCount = await Loan.countDocuments()
    const loanId = `LN-${year}-${String(loanCount + 1).padStart(4, '0')}`

    // Calculate due date (loan term months from now)
    const dueDate = new Date()
    dueDate.setMonth(dueDate.getMonth() + parseInt(body.loanTerm))

    // Calculate monthly payment with interest
    const loanAmount = parseFloat(body.loanAmount)
    const interestRate = parseFloat(body.interestRate) || 12.5
    const loanTerm = parseInt(body.loanTerm)
    
    const monthlyRate = interestRate / 100 / 12
    let monthlyPayment = 0
    let totalPayment = 0
    let totalInterest = 0
    
    if (loanAmount > 0 && loanTerm > 0 && monthlyRate > 0) {
      monthlyPayment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) / 
                      (Math.pow(1 + monthlyRate, loanTerm) - 1)
      totalPayment = monthlyPayment * loanTerm
      totalInterest = totalPayment - loanAmount
    }

    // Create loan object
    const loanData = {
      loanId,
      borrowerName: body.borrowerName,
      borrowerEmail: body.borrowerEmail,
      borrowerPhone: body.borrowerPhone,
      borrowerId: borrower.borrowerId,
      loanAmount,
      interestRate,
      loanTerm,
      loanType: body.loanType,
      status: 'pending',
      applicationDate: new Date(),
      dueDate,
      collateral: body.collateral || '',
      guarantorName: body.guarantorName || '',
      guarantorContact: body.guarantorPhone || '',
      employmentStatus: body.employmentStatus || '',
      monthlyIncome: parseFloat(body.monthlyIncome) || 0,
      purpose: body.purpose || '',
      notes: body.notes || '',
      createdBy: 'admin',
      monthlyPayment,
      totalPayment,
      totalInterest,
    }

    // Create the loan
    const loan = await Loan.create(loanData)
    
    // Update borrower stats
    await Borrower.findByIdAndUpdate(borrower._id, {
      $inc: {
        totalLoans: 1,
        activeLoans: 1,
        totalBorrowed: loan.loanAmount,
      },
    })

    // Generate repayment schedule
    const repaymentSchedule = []
    
    for (let i = 1; i <= loan.loanTerm; i++) {
      const installmentDate = new Date(loan.applicationDate)
      installmentDate.setMonth(installmentDate.getMonth() + i)
      
      repaymentSchedule.push({
        installmentNumber: i,
        dueDate: installmentDate,
        amount: monthlyPayment,
        principal: loanAmount / loanTerm,
        interest: monthlyPayment - (loanAmount / loanTerm),
        status: 'pending',
        paidAmount: 0,
        paidDate: null,
      })
    }
    
    // Update loan with repayment schedule
    loan.repaymentSchedule = repaymentSchedule
    await loan.save()

    return NextResponse.json({
      success: true,
      data: loan,
      message: 'Loan application submitted successfully',
      loanId: loan.loanId,
    })
    
  } catch (error: any) {
    console.error('Error creating loan:', error)
    
    // Handle duplicate loan ID
    if (error.code === 11000) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Loan with this ID already exists. Please try again.' 
        },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to create loan application' 
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')
    const status = searchParams.get('status')
    
    const query: any = {}
    if (status) {
      query.status = status
    }
    
    const skip = (page - 1) * limit
    
    const loans = await Loan.find(query)
      .sort({ applicationDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
    
    const total = await Loan.countDocuments(query)
    
    return NextResponse.json({
      success: true,
      data: loans,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    })
    
  } catch (error: any) {
    console.error('Error fetching loans:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch loans' },
      { status: 500 }
    )
  }
}