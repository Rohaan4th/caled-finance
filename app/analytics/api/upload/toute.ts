// app/analytics/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Mock data - Replace with your actual database query
    const uploadStats = {
      summary: {
        totalUploads: 156,
        verifiedUploads: 142,
        pendingVerification: 8,
        rejectedUploads: 6,
        uploadSuccessRate: 91.0
      },
      dailyUploads: [
        { date: '2024-06-01', count: 12, verified: 11 },
        { date: '2024-06-02', count: 8, verified: 7 },
        { date: '2024-06-03', count: 15, verified: 14 },
        { date: '2024-06-04', count: 10, verified: 9 },
        { date: '2024-06-05', count: 14, verified: 13 },
        { date: '2024-06-06', count: 11, verified: 10 },
        { date: '2024-06-07', count: 9, verified: 8 },
      ],
      byFileType: [
        { type: 'PDF', count: 89, percentage: 57.1 },
        { type: 'JPG', count: 42, percentage: 26.9 },
        { type: 'PNG', count: 18, percentage: 11.5 },
        { type: 'Other', count: 7, percentage: 4.5 },
      ],
      verificationTime: {
        averageHours: 4.2,
        fastestHours: 0.5,
        slowestHours: 24.1,
        within24Hours: 95.5
      }
    };

    return NextResponse.json({
      success: true,
      data: uploadStats
    });

  } catch (error: any) {
    console.error('Error in upload analytics API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch upload analytics' },
      { status: 500 }
    );
  }
}