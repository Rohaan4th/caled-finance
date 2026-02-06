// app/api/reminders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { addDays, differenceInDays, parseISO, format } from 'date-fns';

export async function GET(request: NextRequest) {
  console.log('🔔 [Reminders API] Fetching payment reminders');
  
  try {
    // Check MongoDB URI
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({
        success: false,
        error: 'MongoDB URI not configured',
        data: { reminders: [], statistics: {} }
      });
    }

    // Connect to MongoDB
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('✅ Connected to MongoDB');
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('No database connection');
    }

    const loansCollection = db.collection('loans');
    
    // Fetch all active loans
    const activeLoans = await loansCollection.find({
      status: 'active'
    }).toArray();
    
    console.log(`✅ Found ${activeLoans.length} active loans`);
    
    const today = new Date();
    const oneWeekFromNow = addDays(today, 7);
    const reminders = [];
    let upcomingCount = 0;
    let overdueCount = 0;
    let highRiskCount = 0;
    
    for (const loan of activeLoans) {
      try {
        // Skip invalid loans
        if (!loan.loanId || !loan.borrowerName || !loan.loanAmount) {
          continue;
        }
        
        // Calculate loan metrics
        const totalLoanValue = loan.loanAmount + (loan.interest || 0);
        const monthlyPayment = Math.ceil(totalLoanValue / (loan.loanTerm || 12));
        
        // Calculate total paid
        let totalPaid = (loan.firstRepayment || 0) + 
                       (loan.secondRepayment || 0) + 
                       (loan.thirdRepayment || 0) + 
                       (loan.fourthRepayment || 0);
        
        if (loan.repayments && Array.isArray(loan.repayments)) {
          totalPaid += loan.repayments.reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
        }
        
        const runningBalance = loan.runningBalance || Math.max(0, totalLoanValue - totalPaid);
        
        // Calculate next installment and due date
        let nextInstallment = 1;
        if (loan.repayments && Array.isArray(loan.repayments)) {
          nextInstallment = loan.repayments.length + 1;
        } else {
          let paidInstallments = 0;
          if (loan.firstRepayment > 0) paidInstallments++;
          if (loan.secondRepayment > 0) paidInstallments++;
          if (loan.thirdRepayment > 0) paidInstallments++;
          if (loan.fourthRepayment > 0) paidInstallments++;
          nextInstallment = paidInstallments + 1;
        }
        
        // Calculate due date
        let disbursementDate: Date;
        if (loan.dateDisbursed) {
          disbursementDate = new Date(loan.dateDisbursed);
        } else if (loan.disbursedDate) {
          disbursementDate = new Date(loan.disbursedDate);
        } else if (loan.applicationDate) {
          disbursementDate = new Date(loan.applicationDate);
        } else {
          disbursementDate = new Date();
        }
        
        const dueDate = addDays(disbursementDate, nextInstallment * 30);
        const daysUntilDue = differenceInDays(dueDate, today);
        
        // Only include loans due within 1 week or overdue
        if (daysUntilDue <= 7 || daysUntilDue < 0) {
          // Calculate risk level
          let riskLevel: 'low' | 'medium' | 'high' = 'low';
          
          if (daysUntilDue < -30) {
            riskLevel = 'high';
          } else if (daysUntilDue < -7) {
            riskLevel = 'medium';
          } else if (runningBalance > 10000000) {
            riskLevel = 'high';
          } else if (runningBalance > 5000000) {
            riskLevel = 'medium';
          }
          
          // Update statistics
          if (daysUntilDue < 0) {
            overdueCount++;
          } else {
            upcomingCount++;
          }
          
          if (riskLevel === 'high') {
            highRiskCount++;
          }
          
          // Calculate late penalty (15% monthly = 0.5% daily)
          let latePenalty = 0;
          if (daysUntilDue < 0 && runningBalance > 0) {
            const daysOverdue = Math.abs(daysUntilDue);
            const dailyPenaltyRate = 0.15 / 30;
            latePenalty = runningBalance * dailyPenaltyRate * daysOverdue;
            latePenalty = Math.round(latePenalty * 100) / 100;
          }
          
          reminders.push({
            _id: loan._id?.toString() || '',
            loanId: loan.loanId || '',
            borrowerName: loan.borrowerName || '',
            borrowerEmail: loan.borrowerEmail || '',
            borrowerPhone: loan.borrowerPhone || '',
            loanAmount: loan.loanAmount || 0,
            dueDate: dueDate.toISOString(),
            formattedDueDate: format(dueDate, 'dd/MM/yyyy'),
            daysUntilDue,
            amountDue: monthlyPayment,
            runningBalance,
            monthlyPayment,
            latePenalty,
            totalDue: monthlyPayment + latePenalty,
            riskLevel,
            status: daysUntilDue < 0 ? 'overdue' : 'upcoming',
            lastReminderSent: loan.lastReminderSent || null,
            lastPaymentDate: loan.lastPaymentDate || null,
            loanType: loan.loanType || 'personal'
          });
        }
      } catch (error) {
        console.error(`❌ Error processing loan ${loan.loanId} for reminders:`, error);
        continue;
      }
    }
    
    // Sort reminders: overdue first, then by days until due
    reminders.sort((a, b) => {
      if (a.status === 'overdue' && b.status !== 'overdue') return -1;
      if (a.status !== 'overdue' && b.status === 'overdue') return 1;
      return a.daysUntilDue - b.daysUntilDue;
    });
    
    const statistics = {
      total: reminders.length,
      upcoming: upcomingCount,
      overdue: overdueCount,
      highRisk: highRiskCount,
      totalAmountDue: reminders.reduce((sum, r) => sum + r.totalDue, 0),
      totalPenalties: reminders.reduce((sum, r) => sum + r.latePenalty, 0)
    };
    
    return NextResponse.json({
      success: true,
      data: {
        reminders,
        statistics
      },
      timestamp: new Date().toISOString()
    });
    
  } catch (error: any) {
    console.error('❌ Error fetching reminders:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch reminders',
      data: {
        reminders: [],
        statistics: {
          total: 0,
          upcoming: 0,
          overdue: 0,
          highRisk: 0,
          totalAmountDue: 0,
          totalPenalties: 0
        }
      }
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  console.log('📤 [Reminders API] Updating reminder status');
  
  try {
    const body = await request.json();
    const { reminderIds, sentDate } = body;
    
    if (!reminderIds || !Array.isArray(reminderIds) || reminderIds.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'No reminder IDs provided'
      }, { status: 400 });
    }
    
    // Check MongoDB URI
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({
        success: false,
        error: 'MongoDB URI not configured'
      }, { status: 500 });
    }
    
    // Connect to MongoDB
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('No database connection');
    }
    
    const loansCollection = db.collection('loans');
    
    // Convert string IDs to ObjectIds if needed
    const objectIds = reminderIds.map(id => {
      try {
        return new mongoose.Types.ObjectId(id);
      } catch {
        return id;
      }
    });
    
    // Update last reminder sent date
    const updateResult = await loansCollection.updateMany(
      { _id: { $in: objectIds } },
      {
        $set: {
          lastReminderSent: new Date(sentDate || new Date()),
          updatedAt: new Date()
        }
      }
    );
    
    console.log(`✅ Updated ${updateResult.modifiedCount} reminder(s)`);
    
    return NextResponse.json({
      success: true,
      message: `Reminders marked as sent for ${updateResult.modifiedCount} loan(s)`,
      data: {
        modifiedCount: updateResult.modifiedCount
      }
    });
    
  } catch (error: any) {
    console.error('❌ Error updating reminder status:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to update reminder status'
    }, { status: 500 });
  }
}