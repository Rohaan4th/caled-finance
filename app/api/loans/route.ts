
/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Loan } from '@/lib/database';
import dbConnect from '@/lib/dbConnect';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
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
    
    // Fetch loans
    const loans = await Loan.find(filter)
      .sort({ applicationDate: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    
    const total = await Loan.countDocuments(filter);
    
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
      { 
        success: false, 
        error: error.message || 'Failed to fetch loans',
        message: 'Database connection issue. Please try again.'
      },
      { status: 500 }
    );
  }
}

// Add POST method for status updates
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { action, loanId, status, notes, userId = 'system' } = body;
    
    if (action === 'update-status') {
      if (!loanId || !status) {
        return NextResponse.json(
          { success: false, error: 'Loan ID and status are required' },
          { status: 400 }
        );
      }
      
      const validStatuses = ['pending', 'approved', 'rejected', 'active', 'defaulted', 'completed'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { success: false, error: 'Invalid status' },
          { status: 400 }
        );
      }
      
      const updateData: any = {
        status,
        $push: {
          statusHistory: {
            status: status,
            changedBy: userId,
            changedAt: new Date(),
            notes: notes || ''
          }
        }
      };
      
      const now = new Date();
      switch(status) {
        case 'approved':
          updateData.approvedDate = now;
          break;
        case 'active':
          updateData.disbursedDate = now;
          break;
        case 'defaulted':
          updateData.defaultedDate = now;
          break;
        case 'completed':
          updateData.completedDate = now;
          break;
        case 'rejected':
          updateData.rejectedDate = now;
          break;
      }
      
      const loan = await Loan.findOneAndUpdate(
        { loanId: loanId },
        updateData,
        { new: true, runValidators: true }
      );
      
      if (!loan) {
        return NextResponse.json(
          { success: false, error: 'Loan not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json({
        success: true,
        data: loan,
        message: `Loan status updated to ${status}`
      });
    }
    
    return NextResponse.json(
      { success: false, error: 'Invalid action' },
      { status: 400 }
    );
    
  } catch (error: any) {
    console.error('Error updating loan:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update loan' },
      { status: 500 }
    );
  }
}
