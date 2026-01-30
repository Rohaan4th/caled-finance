// app/analytics/approved/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeFrame = searchParams.get('timeFrame') || 'month';
    
    // Mock data - Replace with your actual database query
    const approvedStats = {
      summary: {
        totalApproved: 1248,
        approvedThisMonth: 65,
        approvalRate: 84.5,
        averageProcessingTime: '2.4 days',
        totalApprovedAmount: 325000000
      },
      monthlyApprovals: [
        { month: 'Jan', count: 45, amount: 21500000 },
        { month: 'Feb', count: 38, amount: 19500000 },
        { month: 'Mar', count: 52, amount: 26500000 },
        { month: 'Apr', count: 41, amount: 20500000 },
        { month: 'May', count: 48, amount: 24500000 },
        { month: 'Jun', count: 55, amount: 28500000 },
      ],
      byLoanOfficer: [
        { officer: 'John Smith', count: 156, approvalRate: 88.2 },
        { officer: 'Sarah Johnson', count: 142, approvalRate: 85.6 },
        { officer: 'Michael Brown', count: 128, approvalRate: 82.4 },
        { officer: 'Emma Wilson', count: 95, approvalRate: 79.8 },
        { officer: 'David Miller', count: 87, approvalRate: 86.5 },
      ],
      byLoanType: [
        { type: 'Personal', count: 625, approvalRate: 85.2 },
        { type: 'Business', count: 312, approvalRate: 82.8 },
        { type: 'Mortgage', count: 156, approvalRate: 88.5 },
        { type: 'Auto', count: 94, approvalRate: 80.4 },
        { type: 'Education', count: 61, approvalRate: 78.9 },
      ]
    };

    return NextResponse.json({
      success: true,
      data: approvedStats
    });

  } catch (error: any) {
    console.error('Error in approved loans analytics API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch approved loans analytics' },
      { status: 500 }
    );
  }
}