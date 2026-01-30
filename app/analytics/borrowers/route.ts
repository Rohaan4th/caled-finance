// app/analytics/borrowers/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const segment = searchParams.get('segment') || 'all';
    
    // Mock data - Replace with your actual database query
    const borrowerStats = {
      summary: {
        totalBorrowers: 892,
        activeBorrowers: 748,
        newThisMonth: 65,
        averageLoansPerBorrower: 1.4,
        repeatBorrowers: 245
      },
      demographics: {
        byAge: [
          { range: '18-25', count: 128, percentage: 14.3 },
          { range: '26-35', count: 356, percentage: 39.9 },
          { range: '36-45', count: 245, percentage: 27.5 },
          { range: '46-55', count: 112, percentage: 12.6 },
          { range: '56+', count: 51, percentage: 5.7 },
        ],
        byGender: [
          { gender: 'Male', count: 512, percentage: 57.4 },
          { gender: 'Female', count: 365, percentage: 40.9 },
          { gender: 'Other', count: 15, percentage: 1.7 },
        ],
        byLocation: [
          { location: 'Lilongwe', count: 345, percentage: 38.7 },
          { location: 'Blantyre', count: 278, percentage: 31.2 },
          { location: 'Mzuzu', count: 125, percentage: 14.0 },
          { location: 'Zomba', count: 89, percentage: 10.0 },
          { location: 'Other', count: 55, percentage: 6.2 },
        ]
      },
      behavior: {
        creditScoreDistribution: [
          { score: '300-500', count: 56, percentage: 6.3 },
          { score: '501-600', count: 178, percentage: 20.0 },
          { score: '601-700', count: 345, percentage: 38.7 },
          { score: '701-800', count: 245, percentage: 27.5 },
          { score: '801-850', count: 68, percentage: 7.6 },
        ],
        repaymentBehavior: [
          { category: 'Always On Time', count: 512, percentage: 57.4 },
          { category: 'Occasionally Late', count: 245, percentage: 27.5 },
          { category: 'Frequently Late', count: 89, percentage: 10.0 },
          { category: 'Defaulted', count: 46, percentage: 5.2 },
        ],
        loanHistory: [
          { loans: '1', count: 512, percentage: 57.4 },
          { loans: '2', count: 245, percentage: 27.5 },
          { loans: '3', count: 89, percentage: 10.0 },
          { loans: '4+', count: 46, percentage: 5.2 },
        ]
      },
      acquisition: {
        monthlyGrowth: [
          { month: 'Jan', newBorrowers: 42, growthRate: 5.2 },
          { month: 'Feb', newBorrowers: 38, growthRate: 4.7 },
          { month: 'Mar', newBorrowers: 52, growthRate: 6.4 },
          { month: 'Apr', newBorrowers: 41, growthRate: 5.0 },
          { month: 'May', newBorrowers: 48, growthRate: 5.9 },
          { month: 'Jun', newBorrowers: 55, growthRate: 6.7 },
        ],
        referralSources: [
          { source: 'Website', count: 345, percentage: 38.7 },
          { source: 'Mobile App', count: 278, percentage: 31.2 },
          { source: 'Referral', count: 125, percentage: 14.0 },
          { source: 'Branch', count: 89, percentage: 10.0 },
          { source: 'Other', count: 55, percentage: 6.2 },
        ]
      }
    };

    return NextResponse.json({
      success: true,
      data: borrowerStats
    });

  } catch (error: any) {
    console.error('Error in borrowers analytics API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch borrower analytics' },
      { status: 500 }
    );
  }
}