import { NextResponse } from 'next/server';
import { dbConnect, Borrower, Loan } from '@/lib/database';

export async function GET() {
  try {
    await dbConnect();

    // Get all borrowers who have loans (active or completed)
    const borrowers = await Borrower.aggregate([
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
          'loans.0': { $exists: true } // Only borrowers with loans
        }
      },
      {
        $addFields: {
          totalLoans: { $size: '$loans' },
          activeLoans: {
            $size: {
              $filter: {
                input: '$loans',
                as: 'loan',
                cond: { $in: ['$$loan.status', ['active', 'approved']] }
              }
            }
          },
          totalBorrowed: {
            $sum: '$loans.loanAmount'
          },
          totalRepaid: {
            $sum: {
              $map: {
                input: '$loans',
                as: 'loan',
                in: {
                  $sum: '$$loan.repayments.amount'
                }
              }
            }
          },
          // Determine borrower status based on loan statuses
          status: {
            $cond: {
              if: {
                $gt: [
                  {
                    $size: {
                      $filter: {
                        input: '$loans',
                        as: 'loan',
                        cond: { $in: ['$$loan.status', ['active', 'approved']] }
                      }
                    }
                  },
                  0
                ]
              },
              then: 'active',
              else: {
                $cond: {
                  if: {
                    $gt: [
                      {
                        $size: {
                          $filter: {
                            input: '$loans',
                            as: 'loan',
                            cond: { $eq: ['$$loan.status', 'defaulted'] }
                          }
                        }
                      },
                      0
                    ]
                  },
                  then: 'blocked',
                  else: 'inactive'
                }
              }
            }
          }
        }
      },
      {
        $project: {
          _id: 1,
          borrowerId: 1,
          fullName: 1,
          email: 1,
          phone: 1,
          nationalId: 1,
          dateOfBirth: 1,
          address: 1,
          creditScore: 1,
          totalLoans: 1,
          activeLoans: 1,
          totalBorrowed: 1,
          totalRepaid: 1,
          status: 1,
          createdAt: 1,
          updatedAt: 1
        }
      },
      {
        $sort: { activeLoans: -1, totalBorrowed: -1 }
      }
    ]);

    // Calculate statistics
    const totalBorrowers = borrowers.length;
    const activeBorrowers = borrowers.filter(b => b.status === 'active').length;
    
    // Calculate total portfolio (sum of all loan amounts)
    const totalPortfolio = borrowers.reduce((sum, borrower) => 
      sum + (borrower.totalBorrowed || 0), 0);
    
    // Calculate average credit score
    const avgCreditScore = borrowers.length > 0 
      ? borrowers.reduce((sum, b) => sum + (b.creditScore || 500), 0) / borrowers.length
      : 500;

    return NextResponse.json({
      success: true,
      data: borrowers,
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