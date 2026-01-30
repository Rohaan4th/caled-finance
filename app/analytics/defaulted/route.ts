// app/analytics/defaulted/route.ts - FIXED VERSION
import { NextRequest, NextResponse } from 'next/server'; // Fixed: Use 'next/server' not 'next-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'year_to_date';
    
    // Mock data - Replace with your actual database query
    const defaultStats = {
      summary: {
        totalDefaulted: 46,
        defaultedAmount: 3250000,
        defaultRate: 1.8,
        recoveryRate: 28.5,
        averageDefaultAmount: 70652
      },
      monthlyDefaults: [
        { month: 'Jan', count: 3, amount: 215000 },
        { month: 'Feb', count: 2, amount: 145000 },
        { month: 'Mar', count: 4, amount: 285000 },
        { month: 'Apr', count: 5, amount: 355000 },
        { month: 'May', count: 3, amount: 215000 },
        { month: 'Jun', count: 2, amount: 145000 },
      ],
      byLoanType: [
        { type: 'Personal', count: 28, percentage: 60.9, amount: 1890000 },
        { type: 'Business', count: 8, percentage: 17.4, amount: 640000 },
        { type: 'Auto', count: 6, percentage: 13.0, amount: 450000 },
        { type: 'Mortgage', count: 3, percentage: 6.5, amount: 225000 },
        { type: 'Education', count: 1, percentage: 2.2, amount: 45000 },
      ],
      riskFactors: [
        { factor: 'Late Payment History', count: 38, percentage: 82.6 },
        { factor: 'High Debt-to-Income', count: 32, percentage: 69.6 },
        { factor: 'Employment Changes', count: 25, percentage: 54.3 },
        { factor: 'Medical Emergency', count: 18, percentage: 39.1 },
        { factor: 'Business Failure', count: 12, percentage: 26.1 },
      ],
      recovery: {
        totalRecovered: 926250,
        recoveryRate: 28.5,
        recoveryMethods: [
          { method: 'Voluntary Repayment', amount: 512000, percentage: 55.3 },
          { method: 'Collection Agency', amount: 245000, percentage: 26.5 },
          { method: 'Legal Action', amount: 125000, percentage: 13.5 },
          { method: 'Asset Seizure', amount: 44250, percentage: 4.8 },
        ],
        timeToRecovery: [
          { period: '< 1 month', count: 8, percentage: 17.4 },
          { period: '1-3 months', count: 15, percentage: 32.6 },
          { period: '3-6 months', count: 12, percentage: 26.1 },
          { period: '6-12 months', count: 7, percentage: 15.2 },
          { period: '> 12 months', count: 4, percentage: 8.7 },
        ]
      }
    };

    return NextResponse.json({
      success: true,
      data: defaultStats
    });

  } catch (error: any) {
    console.error('Error in defaulted loans analytics API:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch defaulted loans analytics' },
      { status: 500 }
    );
  }
}