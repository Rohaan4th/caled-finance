/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { Loan } from '@/lib/database';
import dbConnect from '@/lib/dbConnect';

export const dynamic = 'force-dynamic'; // Important for Vercel
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const page = parseInt(searchParams.get('page') || '1');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    
    const skip = (page - 1) * limit;
    
    // Build filter
    const filter: any = {};
    if (status && status !== 'all') filter.status = status;
    if (type && type !== 'all') filter.loanType = type;
    
    // Check if it's stats request
    if (searchParams.has('stats')) {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const [
        totalLoans,
        totalPortfolioResult,
        recentLoans,
        statusBreakdown,
        approvedLoansCount,
        defaultedLoansCount
      ] = await Promise.all([
        Loan.countDocuments(),
        Loan.aggregate([
          { $match: { status: { $in: ['approved', 'active'] } } },
          { $group: { _id: null, total: { $sum: '$loanAmount' } } }
        ]),
        Loan.countDocuments({ applicationDate: { $gte: thirtyDaysAgo } }),
        Loan.aggregate([
          { $group: { 
            _id: '$status',
            count: { $sum: 1 },
            amount: { $sum: '$loanAmount' }
          }}
        ]),
        Loan.countDocuments({ status: 'approved' }),
        Loan.countDocuments({ status: 'defaulted' })
      ]);
      
      const totalPortfolio = totalPortfolioResult[0]?.total || 0;
      const approvalRate = totalLoans > 0 ? Math.round((approvedLoansCount / totalLoans) * 100) : 0;
      const defaultRate = totalLoans > 0 ? Math.round((defaultedLoansCount / totalLoans) * 100) : 0;
      
      const statusBreakdownObj: Record<string, { count: number; amount: number }> = {};
      statusBreakdown.forEach((item: any) => {
        statusBreakdownObj[item._id] = {
          count: item.count,
          amount: item.amount
        };
      });
      
      return NextResponse.json({
        success: true,
        data: {
          totalLoans,
          totalPortfolio,
          recentLoans,
          approvalRate,
          defaultRate,
          statusBreakdown: statusBreakdownObj
        }
      });
    }
    
    // Fetch loans with timeout
    const loans = await Promise.race([
      Loan.find(filter)
        .sort({ applicationDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database timeout')), 8000)
      )
    ]);
    
    const total = await Loan.countDocuments(filter);
    
    return NextResponse.json({
      success: true,
      data: loans,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    });
    
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Failed to fetch loans',
        message: 'Database connection issue. Please try again.'
      },
      { status: 500 }
    );
  }
}