/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Loan from '@/models/Loan'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const loanType = searchParams.get('type')
    const sortBy = searchParams.get('sortBy') || 'applicationDate'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    
    const skip = (page - 1) * limit
    
    // Build query
    const query: any = {}
    if (status) query.status = status
    if (loanType) query.loanType = loanType
    
    // Build sort
    const sort: any = {}
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1
    
    // Execute query
    const loans = await Loan.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
    
    const total = await Loan.countDocuments(query)
    
    // Calculate summary stats
    const totalPortfolio = await Loan.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: '$loanAmount' } } }
    ])
    
    const statusStats = await Loan.aggregate([
      { $match: query },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ])
    
    const typeStats = await Loan.aggregate([
      { $match: query },
      { $group: { _id: '$loanType', count: { $sum: 1 } } }
    ])
    
    return NextResponse.json({
      success: true,
      data: loans,
      summary: {
        total,
        totalPortfolio: totalPortfolio[0]?.total || 0,
        statusStats: statusStats.reduce((acc, stat) => ({ ...acc, [stat._id]: stat.count }), {}),
        typeStats: typeStats.reduce((acc, stat) => ({ ...acc, [stat._id]: stat.count }), {}),
      },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error('Error fetching loans:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['borrowerName', 'borrowerEmail', 'loanAmount', 'loanType']
    const missingFields = requiredFields.filter(field => !body[field])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { success: false, error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      )
    }
    
    // Generate loan ID
    const year = new Date().getFullYear()
    const count = await Loan.countDocuments({})
    const loanId = `LN-${year}-${String(count + 1).padStart(4, '0')}`
    
    const loanData = {
      ...body,
      loanId,
      status: body.status || 'pending',
      applicationDate: body.applicationDate || new Date(),
    }
    
    const loan = await Loan.create(loanData)
    
    return NextResponse.json({
      success: true,
      data: loan,
      message: 'Loan application submitted successfully',
    })
  } catch (error: any) {
    console.error('Error creating loan:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}