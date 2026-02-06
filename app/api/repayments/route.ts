// app/api/repayments/route.ts - FIXED VERSION
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { addDays, differenceInDays, format } from 'date-fns';

export async function GET(request: NextRequest) {
  console.log('🔍 [Repayments API] Fetching all active loans');
  
  try {
    // Check MongoDB URI
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({
        success: false,
        error: 'MongoDB URI not configured',
        data: { loans: [], statistics: {} }
      });
    }

    // Connect to MongoDB
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        connectTimeoutMS: 10000,
      });
      console.log('✅ Connected to MongoDB');
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('No database connection');
    }

    const loansCollection = db.collection('loans');
    
    // Fetch all active loans (status: 'active')
    const activeLoans = await loansCollection.find({
      status: 'active'
    }).toArray();
    
    console.log(`✅ Found ${activeLoans.length} active loans`);
    
    const today = new Date();
    const oneWeekFromNow = addDays(today, 7);
    
    const processedLoans: any[] = [];
    let totalDueAmount = 0;
    let totalOverdue = 0;
    let totalOverdueAmount = 0;
    let totalUpcoming = 0;
    let totalLatePenalties = 0;
    let totalLoanAmount = 0;
    let totalDaysOverdue = 0;
    
    for (const loan of activeLoans) {
      try {
        // Skip invalid loans
        if (!loan.borrowerName || !loan.loanAmount || loan.loanAmount <= 0) {
          continue;
        }
        
        // Calculate total paid from Excel columns and repayments array
        let totalPaid = (loan.firstRepayment || 0) + 
                       (loan.secondRepayment || 0) + 
                       (loan.thirdRepayment || 0) + 
                       (loan.fourthRepayment || 0);
        
        // Add repayments from array if exists
        if (loan.repayments && Array.isArray(loan.repayments)) {
          totalPaid += loan.repayments.reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
        }
        
        // Get running balance
        const totalLoanValue = loan.loanAmount + (loan.interest || 0);
        const runningBalance = loan.runningBalance || 
          Math.max(0, totalLoanValue - totalPaid);
        
        // Calculate monthly payment
        const monthlyPayment = Math.ceil(totalLoanValue / (loan.loanTerm || 12));
        
        // Calculate next installment number
        let nextInstallment = 1;
        let paidInstallments = 0;
        
        // Count from Excel columns
        if (loan.firstRepayment > 0) paidInstallments++;
        if (loan.secondRepayment > 0) paidInstallments++;
        if (loan.thirdRepayment > 0) paidInstallments++;
        if (loan.fourthRepayment > 0) paidInstallments++;
        
        // Count from repayments array
        if (loan.repayments && Array.isArray(loan.repayments)) {
          paidInstallments = Math.max(paidInstallments, loan.repayments.length);
        }
        
        nextInstallment = paidInstallments + 1;
        
        // Calculate due dates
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
        
        // Calculate next payment date (30 days per installment)
        const nextPaymentDate = addDays(disbursementDate, nextInstallment * 30);
        
        // Check status
        const isOverdue = nextPaymentDate < today;
        const daysOverdue = isOverdue ? 
          Math.max(0, differenceInDays(today, nextPaymentDate)) : 0;
        const isUpcoming = nextPaymentDate >= today && nextPaymentDate <= oneWeekFromNow;
        
        // Calculate late penalty (15% monthly = 0.5% daily)
        let latePenalty = 0;
        if (isOverdue && runningBalance > 0) {
          const dailyPenaltyRate = 0.15 / 30; // 15% per month
          latePenalty = runningBalance * dailyPenaltyRate * daysOverdue;
          latePenalty = Math.round(latePenalty * 100) / 100; // Round to 2 decimals
          latePenalty = Math.min(latePenalty, runningBalance * 0.15 * 2); // Cap at 30% max
        }
        
        // Total amount due
        const totalDue = monthlyPayment + latePenalty;
        
        // Update statistics
        totalLoanAmount += loan.loanAmount;
        totalDueAmount += totalDue;
        totalDaysOverdue += daysOverdue;
        
        if (isOverdue) {
          totalOverdue++;
          totalOverdueAmount += totalDue;
          totalLatePenalties += latePenalty;
        }
        
        if (isUpcoming) {
          totalUpcoming++;
        }
        
        // Create repayment history
        const repaymentHistory: any[] = [];
        
        // Add repayments from array
        if (loan.repayments && Array.isArray(loan.repayments)) {
          loan.repayments.forEach((repayment: any, index: number) => {
            if (repayment.amount > 0) {
              repaymentHistory.push({
                installmentNumber: index + 1,
                amount: repayment.amount,
                originalDue: monthlyPayment,
                latePenalty: repayment.latePenalty || 0,
                totalAmountDue: repayment.totalAmountDue || repayment.amount,
                date: repayment.date ? new Date(repayment.date).toISOString() : 
                     addDays(disbursementDate, (index + 1) * 30).toISOString(),
                dueDate: repayment.dueDate || addDays(disbursementDate, (index + 1) * 30).toISOString(),
                paymentMethod: repayment.paymentMethod || 'cash',
                status: repayment.status || 'paid',
                notes: repayment.notes || '',
                penaltyDetails: repayment.penaltyDetails,
                receiptUrl: repayment.receiptUrl,
                recordedAt: repayment.recordedAt || new Date().toISOString(),
                daysOverdue: repayment.daysOverdue || 0
              });
            }
          });
        }
        
        // Add Excel column payments
        const excelPayments = [
          { name: 'firstRepayment', installment: 1 },
          { name: 'secondRepayment', installment: 2 },
          { name: 'thirdRepayment', installment: 3 },
          { name: 'fourthRepayment', installment: 4 }
        ];
        
        excelPayments.forEach(payment => {
          const amount = loan[payment.name];
          if (amount > 0) {
            const existing = repaymentHistory.find(r => r.installmentNumber === payment.installment);
            if (!existing) {
              repaymentHistory.push({
                installmentNumber: payment.installment,
                amount,
                originalDue: monthlyPayment,
                latePenalty: 0,
                totalAmountDue: amount,
                date: addDays(disbursementDate, payment.installment * 30).toISOString(),
                dueDate: addDays(disbursementDate, payment.installment * 30).toISOString(),
                paymentMethod: 'cash',
                status: 'paid',
                notes: `Payment from Excel import`,
                penaltyDetails: null,
                receiptUrl: null,
                recordedAt: new Date().toISOString(),
                daysOverdue: 0
              });
            }
          }
        });
        
        // Sort repayment history by installment number
        repaymentHistory.sort((a, b) => a.installmentNumber - b.installmentNumber);
        
        // Add loan to processed list
        processedLoans.push({
          _id: loan._id?.toString() || '',
          loanId: loan.loanId || '',
          borrowerName: loan.borrowerName || '',
          borrowerEmail: loan.borrowerEmail || '',
          borrowerPhone: loan.borrowerPhone || '',
          loanAmount: loan.loanAmount || 0,
          loanType: loan.loanType || 'personal',
          status: loan.status || 'active',
          runningBalance,
          totalPaid,
          monthlyPayment,
          expectedAmount: monthlyPayment,
          nextInstallment,
          remainingInstallments: Math.max(0, (loan.loanTerm || 12) - nextInstallment + 1),
          isOverdue,
          daysOverdue,
          isUpcoming,
          daysUntilDue: isOverdue ? -daysOverdue : differenceInDays(nextPaymentDate, today),
          nextPaymentDate: nextPaymentDate.toISOString(),
          latePenalty,
          totalDue,
          loanTerm: loan.loanTerm || 12,
          totalLoanAmount: totalLoanValue,
          disbursementDate: disbursementDate.toISOString(),
          totalLatePenalties: loan.totalLatePenalties || 0,
          latePenaltyPaid: loan.latePenaltyPaid || 0,
          repayments: repaymentHistory,
          dueWithinWeek: isUpcoming,
          riskLevel: daysOverdue > 30 ? 'high' : 
                    daysOverdue > 7 ? 'medium' : 
                    isUpcoming ? 'low' : 'none',
          lastPaymentDate: repaymentHistory.length > 0 
            ? repaymentHistory[repaymentHistory.length - 1].date 
            : null
        });
        
      } catch (error) {
        console.error(`❌ Error processing loan ${loan.loanId}:`, error);
        continue;
      }
    }
    
    // Sort loans: overdue first, then upcoming, then others
    processedLoans.sort((a, b) => {
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      if (a.isUpcoming && !b.isUpcoming) return -1;
      if (!a.isUpcoming && b.isUpcoming) return 1;
      if (a.latePenalty > b.latePenalty) return -1;
      if (a.latePenalty < b.latePenalty) return 1;
      return new Date(a.nextPaymentDate).getTime() - new Date(b.nextPaymentDate).getTime();
    });
    
    // Calculate statistics
    const statistics = {
      totalLoans: processedLoans.length,
      totalDueAmount: Math.round(totalDueAmount),
      totalOverdue,
      totalOverdueAmount: Math.round(totalOverdueAmount),
      totalUpcoming,
      totalLatePenalties: Math.round(totalLatePenalties),
      averageLoanAmount: processedLoans.length > 0 
        ? Math.round(totalLoanAmount / processedLoans.length)
        : 0,
      averageDaysOverdue: totalOverdue > 0
        ? Math.round(totalDaysOverdue / totalOverdue * 10) / 10
        : 0,
      totalPaid: processedLoans.reduce((sum, loan) => sum + loan.totalPaid, 0),
      totalExpected: processedLoans.reduce((sum, loan) => sum + loan.expectedAmount, 0)
    };
    
    return NextResponse.json({
      success: true,
      data: {
        loans: processedLoans,
        statistics
      },
      timestamp: new Date().toISOString(),
      count: processedLoans.length
    });
    
  } catch (error: any) {
    console.error('❌ Error fetching repayments:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch repayments',
      data: {
        loans: [],
        statistics: {
          totalLoans: 0,
          totalDueAmount: 0,
          totalOverdue: 0,
          totalOverdueAmount: 0,
          totalUpcoming: 0,
          totalLatePenalties: 0,
          averageLoanAmount: 0,
          averageDaysOverdue: 0,
          totalPaid: 0,
          totalExpected: 0
        }
      }
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  console.log('📝 [Repayments API] Creating new repayment record');
  
  try {
    const body = await request.json();
    const { loanId, amount, paymentMethod, notes } = body;
    
    // Validate required fields
    if (!loanId || !amount) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: loanId and amount are required'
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
    
    // Find the loan
    const loan = await loansCollection.findOne({ loanId });
    
    if (!loan) {
      return NextResponse.json({
        success: false,
        error: 'Loan not found'
      }, { status: 404 });
    }
    
    // Calculate next installment number
    let nextInstallment = 1;
    let currentRepayments: any[] = [];
    
    if (loan.repayments && Array.isArray(loan.repayments)) {
      currentRepayments = [...loan.repayments];
      nextInstallment = currentRepayments.length + 1;
    } else {
      // Count from Excel columns
      let paidInstallments = 0;
      if (loan.firstRepayment > 0) paidInstallments++;
      if (loan.secondRepayment > 0) paidInstallments++;
      if (loan.thirdRepayment > 0) paidInstallments++;
      if (loan.fourthRepayment > 0) paidInstallments++;
      nextInstallment = paidInstallments + 1;
    }
    
    // Create repayment record
    const repaymentRecord = {
      installmentNumber: nextInstallment,
      amount: parseFloat(amount),
      paymentMethod: paymentMethod || 'cash',
      status: 'paid',
      notes: notes || '',
      recordedAt: new Date(),
      recordedBy: 'system'
    };
    
    // Add to repayments array
    currentRepayments.push(repaymentRecord);
    
    // Calculate new totals
    const totalPaid = currentRepayments.reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
    const totalLoanValue = loan.loanAmount + (loan.interest || 0);
    const runningBalance = Math.max(0, totalLoanValue - totalPaid);
    
    // Update loan document - FIXED VERSION
    const updateResult = await loansCollection.updateOne(
      { loanId },
      {
        $set: {
          repayments: currentRepayments,
          totalPaid,
          runningBalance,
          lastPaymentDate: new Date(),
          updatedAt: new Date()
        }
      }
    );
    
    if (updateResult.modifiedCount === 0) {
      throw new Error('Failed to update loan');
    }
    
    return NextResponse.json({
      success: true,
      message: 'Repayment recorded successfully',
      data: {
        loanId,
        repayment: repaymentRecord,
        nextInstallment,
        totalPaid,
        runningBalance
      }
    });
    
  } catch (error: any) {
    console.error('❌ Error creating repayment:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to create repayment record'
    }, { status: 500 });
  }
}