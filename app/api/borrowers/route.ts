import { NextResponse } from 'next/server';
import { dbConnect, Borrower } from '@/lib/database';

export async function GET() {
  try {
    await dbConnect();

    console.log('🔍 Fetching borrowers using Mongoose model...');
    
    // Get all borrowers
    const borrowers: any[] = await Borrower.find({})
      .sort({ createdAt: -1 })
      .lean();
    
    console.log(`✅ Found ${borrowers.length} borrowers`);
    
    // Calculate statistics
    const totalBorrowers = borrowers.length;
    const activeBorrowers = borrowers.filter(b => b.status === 'active').length;
    const totalPortfolio = borrowers.reduce((sum, borrower) => 
      sum + (borrower.totalBorrowed || 0), 0);
    const avgCreditScore = borrowers.length > 0 
      ? borrowers.reduce((sum, b) => sum + (b.creditScore || 500), 0) / borrowers.length
      : 500;

    return NextResponse.json({
      success: true,
      data: borrowers.map(b => ({
        ...b,
        _id: b._id.toString()  // Convert ObjectId to string
      })),
      stats: {
        totalBorrowers,
        activeBorrowers,
        totalPortfolio,
        avgCreditScore: Math.round(avgCreditScore)
      }
    });

  } catch (error: any) {
    console.error('❌ Borrowers fetch error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch borrowers',
        data: [],
        stats: {
          totalBorrowers: 0,
          activeBorrowers: 0,
          totalPortfolio: 0,
          avgCreditScore: 0
        }
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    
    const body = await request.json();
    console.log('📝 Creating new borrower:', body);
    
    // Check if email already exists
    const existingBorrower = await Borrower.findOne({ email: body.email });
    if (existingBorrower) {
      return NextResponse.json(
        { success: false, error: 'Borrower with this email already exists' },
        { status: 400 }
      );
    }
    
    // Generate borrower ID
    const borrowerId = `BOR-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    
    const newBorrower = new Borrower({
      borrowerId,
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      nationalId: body.nationalId || '',
      dateOfBirth: body.dateOfBirth || null,
      address: {
        street: body.street || '',
        city: body.city || '',
        state: body.state || '',
        country: body.country || 'Malawi'
      },
      employment: {
        status: body.employmentStatus || 'employed',
        company: body.company || '',
        position: body.position || '',
        salary: parseFloat(body.salary) || 0
      },
      creditScore: parseInt(body.creditScore) || 500,
      createdBy: 'admin'
    });
    
    await newBorrower.save();
    
    console.log('✅ Borrower created successfully:', newBorrower._id);
    
    return NextResponse.json({
      success: true,
      data: newBorrower,
      message: 'Borrower created successfully'
    });
    
  } catch (error: any) {
    console.error('❌ Error creating borrower:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create borrower' },
      { status: 500 }
    );
  }
}