// app/api/analytics/route.ts
import { NextResponse } from 'next/server';
import { dbConnect, Loan, Borrower } from '@/lib/database';
import { subDays, subMonths, format, startOfMonth, endOfMonth } from 'date-fns';

export async function GET(request: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '30days';
    
    let startDate = new Date();
    switch (range) {
      case '7days':
        startDate = subDays(new Date(), 7);
        break;
      case '30days':
        startDate = subDays(new Date(), 30);
        break;
      case '90days':
        startDate = subDays(new Date(), 90);
        break;
      case 'year':
        startDate = subMonths(new Date(), 12);
        break;
    }

    // Get loan statistics
    const loanStats = await Loan.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$loanAmount' }
        }
      }
    ]);

    // Get total loans count
    const totalLoans = await Loan.countDocuments();
    
    // Get active loans (status active or approved with disbursed date)
    const activeLoans = await Loan.countDocuments({
      $or: [
        { status: 'active' },
        { status: 'approved', disbursedDate: { $ne: null } }
      ]
    });

    // Get defaulted loans
    const defaultedLoans = await Loan.countDocuments({
      status: 'defaulted'
    });

    // Get pending loans
    const pendingLoans = await Loan.countDocuments({
      status: 'pending'
    });

    // Calculate total portfolio value
    const portfolioResult = await Loan.aggregate([
      {
        $match: {
          status: { $in: ['active', 'approved'] }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$loanAmount' }
        }
      }
    ]);

    // Get total borrowers
    const totalBorrowers = await Borrower.countDocuments();

    // Calculate collection rate from repayments
    const allLoans = await Loan.find({ status: { $in: ['active', 'completed'] } });
    let totalExpected = 0;
    let totalCollected = 0;

    allLoans.forEach(loan => {
      if (loan.repayments && loan.repayments.length > 0) {
        const expected = loan.totalPayment || loan.loanAmount;
        const collected = loan.repayments.reduce((sum: number, repayment: any) => 
          sum + (repayment.amount || 0), 0
        );
        totalExpected += expected;
        totalCollected += collected;
      }
    });

    const collectionRate = totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;

    // Loan status distribution with percentages
    const statusDistribution = loanStats.map(stat => ({
      status: stat._id,
      count: stat.count,
      percentage: totalLoans > 0 ? Math.round((stat.count / totalLoans) * 100) : 0,
      amount: stat.totalAmount || 0
    }));

    // Monthly performance data
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(new Date(), i));
      const monthEnd = endOfMonth(subMonths(new Date(), i));
      
      const monthLoans = await Loan.find({
        createdAt: { $gte: monthStart, $lte: monthEnd }
      });

      const disbursed = monthLoans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0);
      const collected = monthLoans.reduce((sum, loan) => {
        if (loan.repayments && loan.repayments.length > 0) {
          return sum + loan.repayments.reduce((rSum: number, repayment: any) => 
            rSum + (repayment.amount || 0), 0
          );
        }
        return sum;
      }, 0);

      monthlyData.push({
        month: format(monthStart, 'MMM yyyy'),
        disbursed,
        collected,
        newLoans: monthLoans.length
      });
    }

    // Top borrowers
    const topBorrowers = await Borrower.aggregate([
      {
        $lookup: {
          from: 'loans',
          localField: 'email',
          foreignField: 'borrowerEmail',
          as: 'loans'
        }
      },
      {
        $match: {
          'loans.status': { $in: ['active', 'defaulted', 'completed'] }
        }
      },
      {
        $addFields: {
          loanCount: { $size: '$loans' },
          totalBorrowed: {
            $sum: '$loans.loanAmount'
          },
          currentStatus: {
            $arrayElemAt: ['$loans.status', 0]
          }
        }
      },
      {
        $sort: { totalBorrowed: -1 }
      },
      {
        $limit: 10
      },
      {
        $project: {
          name: '$fullName',
          loanCount: 1,
          totalBorrowed: 1,
          status: '$currentStatus'
        }
      }
    ]);

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalLoans,
          activeLoans,
          defaultedLoans,
          pendingLoans,
          totalPortfolio: portfolioResult[0]?.total || 0,
          totalBorrowers,
          collectionRate: Math.round(collectionRate)
        },
        loanStatusDistribution: statusDistribution,
        monthlyPerformance: monthlyData,
        topBorrowers
      }
    });

  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}