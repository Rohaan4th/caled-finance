// app/api/borrowers/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { dbConnect, Borrower, Loan } from '@/lib/database';

export async function GET() {
  try {
    await dbConnect();

    // Get all unique borrowers from loans
    const loans = await Loan.aggregate([
      {
        $group: {
          _id: '$borrowerEmail',
          borrowerName: { $first: '$borrowerName' },
          borrowerPhone: { $first: '$borrowerPhone' },
          loanIds: { $push: '$loanId' },
          totalLoans: { $sum: 1 },
          activeLoans: {
            $sum: {
              $cond: [{ $in: ['$status', ['active', 'approved']] }, 1, 0]
            }
          },
          totalBorrowed: { $sum: '$loanAmount' },
          totalRepaid: { $sum: '$totalPaid' },
          latestLoanDate: { $max: '$applicationDate' }
        }
      },
      {
        $sort: { latestLoanDate: -1 }
      }
    ]);

    // Convert loan data to borrower format and sync with database
    const syncedBorrowers = await Promise.all(
      loans.map(async (loanData) => {
        // Find or create borrower in database
        let borrower = await Borrower.findOne({ email: loanData._id });
        
        if (!borrower) {
          // Create new borrower if doesn't exist
          borrower = new Borrower({
            borrowerId: `BOR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            fullName: loanData.borrowerName,
            email: loanData._id,
            phone: loanData.borrowerPhone || 'Not provided',
            nationalId: '',
            address: {
              street: '',
              city: '',
              state: '',
              country: 'Malawi'
            },
            employment: {
              status: 'unknown',
              company: '',
              position: '',
              salary: 0
            },
            creditScore: 500 + Math.floor(Math.random() * 350), // Random score between 500-850
            totalLoans: loanData.totalLoans,
            activeLoans: loanData.activeLoans,
            totalBorrowed: loanData.totalBorrowed,
            totalRepaid: loanData.totalRepaid,
            status: loanData.activeLoans > 0 ? 'active' : 'inactive'
          });
          
          await borrower.save();
        } else {
          // Update existing borrower with latest loan data
          borrower.totalLoans = loanData.totalLoans;
          borrower.activeLoans = loanData.activeLoans;
          borrower.totalBorrowed = loanData.totalBorrowed;
          borrower.totalRepaid = loanData.totalRepaid;
          borrower.status = loanData.activeLoans > 0 ? 'active' : 'inactive';
          
          await borrower.save();
        }
        
        return borrower.toObject();
      })
    );

    // Also get manually added borrowers (with no loans)
    const manualBorrowers = await Borrower.find({
      email: { $nin: loans.map(l => l._id) }
    });

    const allBorrowers = [...syncedBorrowers, ...manualBorrowers.map(b => b.toObject())];

    // Calculate statistics
    const totalBorrowers = allBorrowers.length;
    const activeBorrowers = allBorrowers.filter(b => b.status === 'active').length;
    const totalPortfolio = allBorrowers.reduce((sum, b) => sum + (b.totalBorrowed || 0), 0);
    const avgCreditScore = totalBorrowers > 0 
      ? allBorrowers.reduce((sum, b) => sum + (b.creditScore || 500), 0) / totalBorrowers
      : 500;

    return NextResponse.json({
      success: true,
      data: allBorrowers,
      stats: {
        totalBorrowers,
        activeBorrowers,
        totalPortfolio,
        avgCreditScore: Math.round(avgCreditScore)
      }
    });

  } catch (error: any) {
    console.error('Borrowers fetch error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch borrowers' },
      { status: 500 }
    );
  }
}

// POST method to add new borrower manually
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const body = await request.json();
    
    // Validate required fields
    if (!body.fullName || !body.email || !body.phone) {
      return NextResponse.json(
        { success: false, error: 'Full name, email, and phone are required' },
        { status: 400 }
      );
    }
    
    // Check if borrower already exists
    const existingBorrower = await Borrower.findOne({ 
      $or: [{ email: body.email }, { phone: body.phone }] 
    });
    
    if (existingBorrower) {
      return NextResponse.json(
        { success: false, error: 'Borrower with this email or phone already exists' },
        { status: 400 }
      );
    }
    
    // Create new borrower
    const borrower = new Borrower({
      borrowerId: `BOR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      nationalId: body.nationalId || '',
      dateOfBirth: body.dateOfBirth ? new Date(body.dateOfBirth) : undefined,
      address: {
        street: body.street || '',
        city: body.city || '',
        state: body.state || '',
        country: body.country || 'Malawi'
      },
      employment: {
        status: body.employmentStatus || 'unknown',
        company: body.company || '',
        position: body.position || '',
        salary: body.salary || 0
      },
      creditScore: body.creditScore || 500,
      totalLoans: 0,
      activeLoans: 0,
      totalBorrowed: 0,
      totalRepaid: 0,
      status: 'active'
    });
    
    await borrower.save();
    
    return NextResponse.json({
      success: true,
      message: 'Borrower added successfully',
      data: borrower
    });
    
  } catch (error: any) {
    console.error('Add borrower error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to add borrower' },
      { status: 500 }
    );
  }
}