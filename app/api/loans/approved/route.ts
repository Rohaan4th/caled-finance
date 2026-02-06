// app/api/loans/approved/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import { Loan } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'approved,active'
    const sort = searchParams.get('sort') || '-approvedDate'
    const limit = parseInt(searchParams.get('limit') || '100')
    const loanType = searchParams.get('loanType')
    const minAmount = searchParams.get('minAmount')
    const maxAmount = searchParams.get('maxAmount')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const searchTerm = searchParams.get('search')

    // Parse status filter
    const statuses = status.split(',').map(s => s.trim())

    // Build query
    const query: any = {
      status: { $in: statuses }
    }

    // Apply additional filters
    if (loanType && loanType !== 'all') {
      query.loanType = loanType
    }

    if (minAmount) {
      query.loanAmount = { $gte: Number(minAmount) }
    }

    if (maxAmount) {
      query.loanAmount = { ...query.loanAmount, $lte: Number(maxAmount) }
    }

    if (dateFrom || dateTo) {
      query.approvedDate = {}
      if (dateFrom) {
        query.approvedDate.$gte = new Date(dateFrom)
      }
      if (dateTo) {
        query.approvedDate.$lte = new Date(dateTo)
      }
    }

    // Apply search term
    if (searchTerm) {
      query.$or = [
        { loanId: { $regex: searchTerm, $options: 'i' } },
        { borrowerName: { $regex: searchTerm, $options: 'i' } },
        { borrowerEmail: { $regex: searchTerm, $options: 'i' } },
        { addressLocation: { $regex: searchTerm, $options: 'i' } }
      ]
    }

    // Build sort object
    const sortObj: any = {}
    if (sort.startsWith('-')) {
      sortObj[sort.substring(1)] = -1
    } else {
      sortObj[sort] = 1
    }

    // Fetch loans with populated data
    const loans = await Loan.find(query)
      .sort(sortObj)
      .limit(limit)
      .lean()

    // Transform data for response - FIXED: Properly handle ObjectId conversion
    const transformedLoans = loans.map(loan => {
      // Create a safe transformation
      const transformed: any = {
        loanId: loan.loanId || '',
        borrowerName: loan.borrowerName || '',
        borrowerEmail: loan.borrowerEmail || '',
        borrowerPhone: loan.borrowerPhone || '',
        nationalId: loan.nationalId || '',
        addressLocation: loan.addressLocation || '',
        loanAmount: Number(loan.loanAmount) || 0,
        interestRate: Number(loan.interestRate) || 12.5,
        interest: Number(loan.interest) || 0,
        loanPlusInterest: Number(loan.loanPlusInterest) || 0,
        loanTerm: Number(loan.loanTerm) || 12,
        status: loan.status || 'pending',
        loanType: loan.loanType || 'personal',
        purpose: loan.purpose || '',
        collateral: loan.collateral || '',
        employmentStatus: loan.employmentStatus || '',
        monthlyIncome: Number(loan.monthlyIncome) || 0,
        monthlyPayment: Number(loan.monthlyPayment) || 0,
        totalPayment: Number(loan.totalPayment) || 0,
        totalInterest: Number(loan.totalInterest) || 0,
        runningBalance: Number(loan.runningBalance) || Number(loan.loanAmount) || 0,
        totalPaid: Number(loan.totalPaid) || 0,
        firstRepayment: Number(loan.firstRepayment) || 0,
        secondRepayment: Number(loan.secondRepayment) || 0,
        thirdRepayment: Number(loan.thirdRepayment) || 0,
        fourthRepayment: Number(loan.fourthRepayment) || 0,
        createdBy: loan.createdBy || 'system',
        importedFromExcel: loan.importedFromExcel || false,
        statusHistory: loan.statusHistory || [],
        notes: loan.notes || ''
      }

      // Handle dates - ensure they're properly formatted
      if (loan.applicationDate) {
        transformed.applicationDate = loan.applicationDate.toISOString()
      } else if (loan.createdAt) {
        transformed.applicationDate = loan.createdAt.toISOString()
      } else {
        transformed.applicationDate = new Date().toISOString()
      }

      if (loan.approvedDate) {
        transformed.approvedDate = loan.approvedDate.toISOString()
      }

      if (loan.disbursedDate) {
        transformed.disbursedDate = loan.disbursedDate.toISOString()
      }

      if (loan.dateDisbursed) {
        transformed.dateDisbursed = loan.dateDisbursed.toISOString()
      }

      // Handle _id - convert ObjectId to string safely
      if (loan._id) {
        if (typeof loan._id === 'object' && loan._id.toString) {
          transformed._id = loan._id.toString()
        } else {
          transformed._id = String(loan._id)
        }
      } else {
        // Generate a fallback ID if none exists
        transformed._id = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }

      return transformed
    })

    // Calculate statistics
    const totalApproved = transformedLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)
    const activeLoans = transformedLoans.filter(loan => loan.status === 'active')
    const totalDisbursed = activeLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)
    const pendingDisbursement = totalApproved - totalDisbursed
    const averageLoanAmount = transformedLoans.length > 0 ? totalApproved / transformedLoans.length : 0

    return NextResponse.json({
      success: true,
      data: transformedLoans,
      stats: {
        totalApproved,
        totalDisbursed,
        pendingDisbursement,
        averageLoanAmount,
        activeLoansCount: activeLoans.length,
        approvedLoansCount: transformedLoans.filter(loan => loan.status === 'approved').length
      },
      count: transformedLoans.length,
      message: 'Approved loans fetched successfully'
    })

  } catch (error: any) {
    console.error('Error fetching approved loans:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch approved loans',
        data: [],
        stats: {
          totalApproved: 0,
          totalDisbursed: 0,
          pendingDisbursement: 0,
          averageLoanAmount: 0,
          activeLoansCount: 0,
          approvedLoansCount: 0
        }
      },
      { status: 500 }
    )
  }
}

// POST method to create/approve a new loan
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['borrowerName', 'borrowerEmail', 'loanAmount', 'loanType']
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

    // Generate loan ID
    const currentYear = new Date().getFullYear()
    const count = await Loan.countDocuments({ 
      loanId: new RegExp(`^LN-${currentYear}-`) 
    })
    const loanId = `LN-${currentYear}-${(count + 1).toString().padStart(4, '0')}`

    // Calculate loan metrics
    const loanAmount = Number(body.loanAmount)
    const interestRate = Number(body.interestRate) || 12.5
    const loanTerm = Number(body.loanTerm) || 12
    
    const monthlyPayment = calculateMonthlyPayment(loanAmount, interestRate, loanTerm)
    const totalPayment = calculateTotalPayment(loanAmount, interestRate, loanTerm)
    const totalInterest = calculateTotalInterest(loanAmount, interestRate, loanTerm)

    // Prepare loan data
    const loanData = {
      ...body,
      loanId,
      status: 'approved',
      approvedDate: new Date(),
      applicationDate: body.applicationDate || new Date(),
      importedFromExcel: false,
      createdBy: body.createdBy || 'admin',
      // Calculated fields
      monthlyPayment,
      totalPayment,
      totalInterest,
      loanPlusInterest: loanAmount + totalInterest,
      runningBalance: loanAmount,
      statusHistory: [{
        status: 'approved',
        changedBy: body.createdBy || 'admin',
        changedAt: new Date(),
        notes: 'Loan approved'
      }],
      // Ensure numeric fields
      loanAmount: loanAmount,
      interestRate: interestRate,
      loanTerm: loanTerm,
      monthlyIncome: body.monthlyIncome ? Number(body.monthlyIncome) : 0,
      // Additional fields with defaults
      addressLocation: body.addressLocation || '',
      nationalId: body.nationalId || '',
      dateOfBirth: body.dateOfBirth || null,
      purpose: body.purpose || '',
      collateral: body.collateral || '',
      employmentStatus: body.employmentStatus || '',
      companyName: body.companyName || '',
      businessRegistrationNumber: body.businessRegistrationNumber || '',
      businessGpsLocation: body.businessGpsLocation || '',
      guarantorName: body.guarantorName || '',
      guarantorPhone: body.guarantorPhone || '',
      clientGroupName: body.clientGroupName || '',
      notes: body.notes || ''
    }

    // Create and save loan
    const loan = new Loan(loanData)
    await loan.save()

    // Convert to response format
    const responseLoan = {
      _id: loan._id.toString(),
      loanId: loan.loanId,
      borrowerName: loan.borrowerName,
      borrowerEmail: loan.borrowerEmail,
      borrowerPhone: loan.borrowerPhone,
      nationalId: loan.nationalId,
      addressLocation: loan.addressLocation,
      loanAmount: loan.loanAmount,
      interestRate: loan.interestRate,
      interest: loan.interest,
      loanPlusInterest: loan.loanPlusInterest,
      loanTerm: loan.loanTerm,
      status: loan.status,
      loanType: loan.loanType,
      purpose: loan.purpose,
      collateral: loan.collateral,
      employmentStatus: loan.employmentStatus,
      monthlyIncome: loan.monthlyIncome,
      monthlyPayment: loan.monthlyPayment,
      totalPayment: loan.totalPayment,
      totalInterest: loan.totalInterest,
      applicationDate: loan.applicationDate?.toISOString(),
      approvedDate: loan.approvedDate?.toISOString(),
      runningBalance: loan.runningBalance,
      totalPaid: loan.totalPaid,
      createdBy: loan.createdBy,
      importedFromExcel: loan.importedFromExcel,
      statusHistory: loan.statusHistory,
      notes: loan.notes
    }

    return NextResponse.json({
      success: true,
      data: responseLoan,
      message: 'Loan approved successfully'
    })

  } catch (error: any) {
    console.error('Error approving loan:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to approve loan' 
      },
      { status: 500 }
    )
  }
}

// PUT method to update an approved loan
export async function PUT(request: NextRequest) {
  try {
    await dbConnect()
    
    const body = await request.json()
    const { loanId, ...updateData } = body
    
    if (!loanId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Loan ID is required' 
        },
        { status: 400 }
      )
    }

    // Find and update loan
    const loan = await Loan.findOneAndUpdate(
      { loanId },
      updateData,
      { new: true, runValidators: true }
    )

    if (!loan) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Loan not found' 
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: loan,
      message: 'Loan updated successfully'
    })

  } catch (error: any) {
    console.error('Error updating loan:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to update loan' 
      },
      { status: 500 }
    )
  }
}

// Helper functions for calculations
function calculateMonthlyPayment(amount: number, interestRate: number, term: number): number {
  const monthlyRate = interestRate / 100 / 12
  if (monthlyRate === 0) {
    return amount / term
  }
  const numerator = amount * monthlyRate * Math.pow(1 + monthlyRate, term)
  const denominator = Math.pow(1 + monthlyRate, term) - 1
  const result = numerator / denominator
  return isNaN(result) ? 0 : parseFloat(result.toFixed(2))
}

function calculateTotalPayment(amount: number, interestRate: number, term: number): number {
  const monthlyPayment = calculateMonthlyPayment(amount, interestRate, term)
  const result = monthlyPayment * term
  return parseFloat(result.toFixed(2))
}

function calculateTotalInterest(amount: number, interestRate: number, term: number): number {
  const totalPayment = calculateTotalPayment(amount, interestRate, term)
  const result = totalPayment - amount
  return parseFloat(result.toFixed(2))
}