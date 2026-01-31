import { NextResponse } from 'next/server';
import { dbConnect, Loan } from '@/lib/database';

export async function GET() {
  try {
    await dbConnect();

    // Get defaulted loans
    const defaultedLoans = await Loan.find({
      status: 'defaulted'
    })
    .sort({ defaultedDate: -1 })
    .lean();

    // Calculate statistics
    const totalAmountDefaulted = defaultedLoans.reduce(
      (sum, loan) => sum + (loan.runningBalance || loan.loanAmount || 0), 
      0
    );
    
    const avgDaysOverdue = defaultedLoans.length > 0 ? 
      defaultedLoans.reduce((sum, loan) => {
        if (loan.dueDate) {
          const dueDate = new Date(loan.dueDate);
          const today = new Date();
          const diffTime = Math.abs(today.getTime() - dueDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          return sum + diffDays;
        }
        return sum;
      }, 0) / defaultedLoans.length : 0;

    const criticalCases = defaultedLoans.filter(loan => {
      const dueDate = new Date(loan.dueDate || '');
      const today = new Date();
      const diffTime = Math.abs(today.getTime() - dueDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 90;
    }).length;

    return NextResponse.json({
      success: true,
      data: {
        loans: defaultedLoans.map(loan => ({
          _id: (loan._id as any).toString(),
          loanId: loan.loanId,
          borrowerName: loan.borrowerName,
          loanAmount: loan.loanAmount || 0,
          defaultedAmount: loan.runningBalance || loan.loanAmount || 0,
          lastPaymentDate: loan.lastPaymentDate || loan.applicationDate,
          daysOverdue: loan.dueDate ? 
            Math.ceil((new Date().getTime() - new Date(loan.dueDate).getTime()) / (1000 * 60 * 60 * 24)) : 0,
          borrowerPhone: loan.borrowerPhone || '',
          borrowerEmail: loan.borrowerEmail || '',
          riskLevel: loan.dueDate ? 
            (Math.ceil((new Date().getTime() - new Date(loan.dueDate).getTime()) / (1000 * 60 * 60 * 24)) > 90 ? 'critical' : 
             Math.ceil((new Date().getTime() - new Date(loan.dueDate).getTime()) / (1000 * 60 * 60 * 24)) > 30 ? 'high' : 'medium') : 'medium',
          lastContactDate: loan.lastPaymentDate || loan.applicationDate,
          principalBalance: loan.loanAmount || 0,
          interestAccrued: (loan.totalInterest || 0) - (loan.totalPaid || 0)
        })),
        stats: {
          totalDefaulted: defaultedLoans.length,
          totalAmountDefaulted,
          avgDaysOverdue,
          criticalCases
        }
      }
    });

  } catch (error) {
    console.error('Defaulted loans error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch defaulted loans' },
      { status: 500 }
    );
  }
}