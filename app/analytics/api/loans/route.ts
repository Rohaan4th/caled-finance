// app/analytics/api/loans/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '6_months';
    
    // Calculate date range
    const now = new Date();
    let startDate: Date;
    
    switch (range) {
      case '1_month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        break;
      case '3_months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        break;
      case '6_months':
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
        break;
      case '1_year':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
    }

    // Mock data - Replace with your actual database query
    const monthlyStats = [
      { month: 'Jan', personal: 42, business: 28, mortgage: 15, auto: 12 },
      { month: 'Feb', personal: 48, business: 32, mortgage: 18, auto: 14 },
      { month: 'Mar', personal: 52, business: 38, mortgage: 22, auto: 16 },
      { month: 'Apr', personal: 58, business: 42, mortgage: 25, auto: 18 },
      { month: 'May', personal: 65, business: 48, mortgage: 28, auto: 22 },
      { month: 'Jun', personal: 72, business: 52, mortgage: 30, auto: 25 },
    ];

    const loanTypes = [
      { name: 'Personal Loans', value: 265, amount: 12450000 },
      { name: 'Business Loans', value: 188, amount: 56400000 },
      { name: 'Mortgage Loans', value: 108, amount: 32400000 },
      { name: 'Auto Loans', value: 82, amount: 12300000 },
      { name: 'Education Loans', value: 45, amount: 6750000 },
    ];

    return NextResponse.json({
      success: true,
      data: {
        monthlyStats,
        loanTypes,
        timeRange: range,
        period: `${startDate.toLocaleDateString()} - ${now.toLocaleDateString()}`
      }
    });

  } catch (error: any) {
    console.error('Error in loan analytics API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch loan analytics' },
      { status: 500 }
    );
  }
}