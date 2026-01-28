/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/stats/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getStats } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const stats = await getStats();
    
    return NextResponse.json({
      success: true,
      data: stats
    });
    
  } catch (error: any) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}