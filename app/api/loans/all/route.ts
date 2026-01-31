// app/api/loans/all/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '100');
    const page = parseInt(searchParams.get('page') || '1');
    
    const query: any = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    
    const skip = (page - 1) * limit;
    
    const loans = await Loan.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    
    const total = await Loan.countDocuments(query);
    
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
    console.error('Error fetching loans:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch loans' },
      { status: 500 }
    );
  }
}