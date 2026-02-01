// app/api/loans/route.ts
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  console.log('🔍 [Loans API] Starting request');
  
  try {
    // Check MongoDB URI
    if (!process.env.MONGODB_URI) {
      console.log('⚠️ No MONGODB_URI found, using fallback data');
      return getFallbackResponse();
    }

    // Connect to MongoDB
    try {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
      }
    } catch (connectError) {
      console.error('❌ MongoDB connection error:', connectError);
      return getFallbackResponse();
    }

    // Get database connection
    const db = mongoose.connection.db;
    if (!db) {
      console.error('❌ No database connection');
      return getFallbackResponse();
    }

    try {
      // Get query parameters
      const { searchParams } = new URL(request.url);
      const limit = parseInt(searchParams.get('limit') || '10');
      const sort = searchParams.get('sort') || '-applicationDate';
      const status = searchParams.get('status');

      // Build query
      const query: any = {};
      if (status) {
        query.status = status;
      }

      // Get loans collection
      const loansCollection = db.collection('loans');
      
      // Create sort object
      let sortObj: any = {};
      if (sort.startsWith('-')) {
        sortObj[sort.substring(1)] = -1; // Descending
      } else {
        sortObj[sort] = 1; // Ascending
      }

      // Fetch loans
      const rawLoans = await loansCollection.find(query)
        .sort(sortObj)
        .limit(limit)
        .toArray();

      console.log(`✅ Found ${rawLoans.length} loans`);

      // Transform and validate data
      const loans = rawLoans.map((loan: any) => ({
        _id: loan._id?.toString() || '',
        loanId: loan.loanId || loan.loanNumber || '',
        borrowerName: loan.borrowerName || loan.borrower?.fullName || 'Unknown Borrower',
        borrowerId: loan.borrowerId || '',
        loanAmount: Number(loan.loanAmount) || 0,
        interestRate: Number(loan.interestRate) || 0,
        loanTerm: Number(loan.loanTerm) || 12,
        status: loan.status || 'pending',
        loanType: loan.loanType || 'personal',
        purpose: loan.purpose || '',
        applicationDate: loan.applicationDate || loan.createdAt || new Date().toISOString(),
        approvedDate: loan.approvedDate,
        disbursementDate: loan.disbursementDate,
        nextPaymentDate: loan.nextPaymentDate,
        runningBalance: Number(loan.runningBalance) || Number(loan.loanAmount) || 0,
        totalPaid: Number(loan.totalPaid) || 0,
        monthlyPayment: Number(loan.monthlyPayment) || 0,
        repayments: loan.repayments || [],
        documents: loan.documents || [],
        notes: loan.notes || ''
      }));

      return NextResponse.json({
        success: true,
        data: loans,
        count: loans.length,
        message: 'Loans fetched successfully'
      });

    } catch (dbError: any) {
      console.error('❌ Database query error:', dbError);
      return getFallbackResponse();
    }

  } catch (error: any) {
    console.error('❌ Unexpected error:', error);
    return getFallbackResponse();
  }
}

// Helper function for fallback response
function getFallbackResponse() {
  const fallbackLoans = [
    {
      _id: 'fallback-1',
      loanId: 'LOAN001',
      borrowerName: 'John Doe',
      borrowerId: 'BOR001',
      loanAmount: 500000,
      interestRate: 12.5,
      loanTerm: 12,
      status: 'active',
      loanType: 'personal',
      purpose: 'Business expansion',
      applicationDate: new Date().toISOString(),
      runningBalance: 250000,
      totalPaid: 250000,
      monthlyPayment: 50000
    },
    {
      _id: 'fallback-2',
      loanId: 'LOAN002',
      borrowerName: 'Jane Smith',
      borrowerId: 'BOR002',
      loanAmount: 1000000,
      interestRate: 10.5,
      loanTerm: 24,
      status: 'approved',
      loanType: 'business',
      purpose: 'Equipment purchase',
      applicationDate: new Date().toISOString(),
      runningBalance: 1000000,
      totalPaid: 0,
      monthlyPayment: 50000
    },
    {
      _id: 'fallback-3',
      loanId: 'LOAN003',
      borrowerName: 'Mike Johnson',
      borrowerId: 'BOR003',
      loanAmount: 750000,
      interestRate: 11.0,
      loanTerm: 18,
      status: 'pending',
      loanType: 'auto',
      purpose: 'Vehicle purchase',
      applicationDate: new Date().toISOString(),
      runningBalance: 750000,
      totalPaid: 0,
      monthlyPayment: 45000
    }
  ];

  return NextResponse.json({
    success: true,
    data: fallbackLoans,
    count: fallbackLoans.length,
    message: 'Using fallback data'
  });
}