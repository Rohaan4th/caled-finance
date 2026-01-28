/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getLoans, getTotalLoanCount, createLoan, getStats } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const page = parseInt(searchParams.get('page') || '1');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    
    const skip = (page - 1) * limit;
    
    // Build filter
    const filter: any = {};
    if (status && status !== 'all') filter.status = status;
    if (type && type !== 'all') filter.loanType = type;
    
    // Check if it's stats request
    if (searchParams.has('stats')) {
      const stats = await getStats();
      return NextResponse.json({
        success: true,
        data: stats
      });
    }
    
    // Fetch loans
    const loans = await getLoans(filter, { applicationDate: -1 }, limit, skip);
    const total = await getTotalLoanCount(filter);
    
    return NextResponse.json({
      success: true,
      data: loans,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
    
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch loans' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['borrowerName', 'borrowerEmail', 'loanAmount', 'loanType', 'loanTerm'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Missing required fields: ${missingFields.join(', ')}` 
        },
        { status: 400 }
      );
    }
    
    const loan = await createLoan(body);
    
    return NextResponse.json({
      success: true,
      data: loan,
      message: 'Loan application submitted successfully',
    });
  } catch (error: any) {
    console.error('Error creating loan:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create loan' },
      { status: 500 }
    );
  }
}