import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import { Loan } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = searchParams.get('limit');
    const sort = searchParams.get('sort');
    const type = searchParams.get('type');
    
    // Build query
    const query: any = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (type && type !== 'all') {
      query.loanType = type;
    }
    
    // Build sort
    const sortOptions: any = {};
    if (sort) {
      const [field, order] = sort.startsWith('-') 
        ? [sort.substring(1), -1] 
        : [sort, 1];
      sortOptions[field] = order;
    } else {
      sortOptions.applicationDate = -1; // Default sort by newest
    }
    
    // Execute query
    let loansQuery = Loan.find(query).sort(sortOptions);
    
    if (limit) {
      loansQuery = loansQuery.limit(parseInt(limit, 10));
    }
    
    const loans = await loansQuery.lean();
    
    return NextResponse.json({
      success: true,
      data: loans,
      count: loans.length
    });
    
  } catch (error: any) {
    console.error('Error fetching loans:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch loans' 
      },
      { status: 500 }
    );
  }
}

// Handle POST requests (for status updates, payments, etc.)
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    const { action, loanId, status, notes, userId = 'system', ...paymentData } = body;
    
    if (action === 'update-status') {
      // Update loan status
      const loan = await Loan.findOne({ loanId });
      if (!loan) {
        return NextResponse.json(
          { success: false, error: 'Loan not found' },
          { status: 404 }
        );
      }
      
      // Update status
      loan.status = status;
      loan.statusHistory = loan.statusHistory || [];
      loan.statusHistory.push({
        status,
        changedBy: userId,
        changedAt: new Date(),
        notes: notes || `Status changed to ${status}`
      });
      
      // Update specific dates based on status
      if (status === 'approved') {
        loan.approvedDate = new Date();
      } else if (status === 'active') {
        loan.disbursedDate = new Date();
        loan.dueDate = new Date(Date.now() + (loan.loanTerm || 12) * 30 * 24 * 60 * 60 * 1000);
      } else if (status === 'completed') {
        loan.completedDate = new Date();
      } else if (status === 'defaulted') {
        loan.defaultedDate = new Date();
      }
      
      await loan.save();
      
      return NextResponse.json({
        success: true,
        message: 'Loan status updated successfully',
        data: loan
      });
      
    } else if (action === 'record-payment') {
      // Your existing payment recording code
      const { amount, paymentDate, paymentMethod } = paymentData;
      
      if (!loanId || !amount || !paymentDate) {
        return NextResponse.json(
          { success: false, error: 'Loan ID, amount, and payment date are required' },
          { status: 400 }
        );
      }
      
      const loan = await Loan.findOne({ loanId });
      if (!loan) {
        return NextResponse.json(
          { success: false, error: 'Loan not found' },
          { status: 404 }
        );
      }
      
      // ... rest of your payment code from route.ts ...
      
      return NextResponse.json({
        success: true,
        message: 'Payment recorded successfully',
        data: {
          loanId,
          amount,
          newBalance: loan.runningBalance,
          totalPaid: loan.totalPaid,
          nextPaymentDate: loan.nextPaymentDate,
          status: loan.status
        }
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