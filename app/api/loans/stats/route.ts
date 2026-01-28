import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Loan from '@/models/Loan'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    
    // Fetch statistics in parallel
    const [
      totalLoans,
      totalPortfolio,
      recentLoans,
      statusBreakdown,
      defaultedLoans,
      approvedLoans
    ] = await Promise.all([
      // Total loans count
      Loan.countDocuments(),
      
      // Total portfolio amount
      Loan.aggregate([
        { $match: { status: { $in: ['approved', 'active'] } } },
        { $group: { _id: null, total: { $sum: '$loanAmount' } } }
      ]),
      
      // Recent loans (last 30 days)
      Loan.countDocuments({ 
        applicationDate: { $gte: thirtyDaysAgo } 
      }),
      
      // Status breakdown with amounts
      Loan.aggregate([
        { 
          $group: { 
            _id: '$status',
            count: { $sum: 1 },
            amount: { $sum: '$loanAmount' }
          }
        }
      ]),
      
      // Defaulted loans
      Loan.countDocuments({ status: 'defaulted' }),
      
      // Approved loans
      Loan.countDocuments({ status: 'approved' })
    ])
    
    // Calculate rates
    const totalApprovedLoans = approvedLoans || 0
    const totalDefaultedLoans = defaultedLoans || 0
    const approvalRate = totalLoans > 0 ? Math.round((totalApprovedLoans / totalLoans) * 100) : 0
    const defaultRate = totalLoans > 0 ? Math.round((totalDefaultedLoans / totalLoans) * 100) : 0
    
    // Convert status breakdown to object
    const statusBreakdownObj: Record<string, { count: number; amount: number }> = {}
    statusBreakdown.forEach(item => {
      statusBreakdownObj[item._id] = {
        count: item.count,
        amount: item.amount
      }
    })
    
    return NextResponse.json({
      success: true,
      data: {
        totalLoans,
        totalPortfolio: totalPortfolio[0]?.total || 0,
        recentLoans,
        approvalRate,
        defaultRate,
        statusBreakdown: statusBreakdownObj
      }
    })
    
  } catch (error: any) {
    console.error('Error fetching loan statistics:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}