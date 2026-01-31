// app/api/borrowers/route.ts
import { NextResponse } from 'next/server';
import { dbConnect, Borrower, Loan } from '@/lib/database';

export async function GET() {
  try {
    await dbConnect();

    // Get all borrowers
    const borrowers = await Borrower.find({})
      .sort({ createdAt: -1 })
      .lean();

    // Calculate statistics
    const totalBorrowers = borrowers.length;
    const activeBorrowers = borrowers.filter(b => b.status === 'active').length;
    
    // Calculate total portfolio (sum of active loans for all borrowers)
    const activeLoans = await Loan.find({ 
      status: { $in: ['active', 'approved'] } 
    });
    
    const totalPortfolio = activeLoans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0);
    
    // Calculate average credit score
    const avgCreditScore = borrowers.length > 0 
      ? borrowers.reduce((sum, b) => sum + (b.creditScore || 500), 0) / borrowers.length
      : 500;

    return NextResponse.json({
      success: true,
      data: borrowers,
      stats: {
        totalBorrowers,
        activeBorrowers,
        totalPortfolio,
        avgCreditScore: Math.round(avgCreditScore)
      }
    });

  } catch (error) {
    console.error('Borrowers fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch borrowers' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    
    const data = await request.json();
    
    // Generate unique borrower ID
    const borrowerId = `BOR-${Date.now().toString().slice(-6)}`;
    
    const borrower = new Borrower({
      ...data,
      borrowerId,
      status: 'pending_verification',
      createdAt: new Date()
    });
    
    await borrower.save();
    
    return NextResponse.json({
      success: true,
      message: 'Borrower created successfully',
      data: borrower
    });
    
  } catch (error: any) {
    console.error('Borrower creation error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create borrower' },
      { status: 500 }
    );
  }
}