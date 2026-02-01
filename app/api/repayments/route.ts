// app/api/repayments/route.ts - FIXED VERSION
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { addDays } from 'date-fns';

export async function GET(request: NextRequest) {
  console.log('🔍 [Repayments API] Starting request');
  
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({
        success: false,
        error: 'MongoDB URI not configured',
        data: { repayments: [] }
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
    
    // Fetch active loans (status: 'active' from your CSV)
    const activeLoans = await loansCollection.find({
      status: 'active'
    }).toArray();
    
    console.log(`✅ Found ${activeLoans.length} active loans`);
    
    const today = new Date();
    const repayments = [];
    
    for (const loan of activeLoans) {
      // Skip invalid loans
      if (!loan.borrowerName || !loan.loanAmount || loan.loanAmount <= 0) {
        continue;
      }
      
      // Calculate total paid from your CSV repayment columns
      const totalPaid = (loan.firstRepayment || 0) + 
                       (loan.secondRepayment || 0) + 
                       (loan.thirdRepayment || 0) + 
                       (loan.fourthRepayment || 0);
      
      // Get running balance (from your CSV field)
      const runningBalance = loan.runningBalance || 0;
      
      // Calculate remaining balance if runningBalance is 0
      const remainingBalance = runningBalance > 0 ? runningBalance : 
        (loan.loanAmount + (loan.interest || 0) - totalPaid);
      
      // Calculate repayment percentage
      const totalLoanAmount = loan.loanAmount + (loan.interest || 0);
      const repaymentPercentage = totalLoanAmount > 0 
        ? Math.round((totalPaid / totalLoanAmount) * 100) 
        : 0;
      
      // Calculate monthly payment based on loan term
      const monthlyPayment = Math.ceil(totalLoanAmount / (loan.loanTerm || 12));
      
      // Calculate next installment number based on payments made
      let nextInstallment = 1;
      let paidInstallments = 0;
      if (loan.firstRepayment > 0) paidInstallments++;
      if (loan.secondRepayment > 0) paidInstallments++;
      if (loan.thirdRepayment > 0) paidInstallments++;
      if (loan.fourthRepayment > 0) paidInstallments++;
      nextInstallment = paidInstallments + 1;
      
      // Calculate next payment date
      const disbursementDate = loan.dateDisbursed ? new Date(loan.dateDisbursed) : 
                              loan.applicationDate ? new Date(loan.applicationDate) : 
                              new Date();
      const nextPaymentDate = addDays(disbursementDate, nextInstallment * 30);
      
      // Check if overdue
      const isOverdue = nextPaymentDate < today;
      const daysOverdue = isOverdue ? 
        Math.floor((today.getTime() - nextPaymentDate.getTime()) / (1000 * 60 * 60 * 24)) : 0;
      
      // Check if upcoming (within next 30 days)
      const thirtyDaysFromNow = addDays(today, 30);
      const isUpcoming = nextPaymentDate >= today && nextPaymentDate <= thirtyDaysFromNow;
      
      // Create repayment history from your CSV columns
      const repaymentHistory = [];
      if (loan.firstRepayment > 0) {
        repaymentHistory.push({
          amount: loan.firstRepayment,
          date: addDays(disbursementDate, 30).toISOString(),
          status: 'paid'
        });
      }
      if (loan.secondRepayment > 0) {
        repaymentHistory.push({
          amount: loan.secondRepayment,
          date: addDays(disbursementDate, 60).toISOString(),
          status: 'paid'
        });
      }
      if (loan.thirdRepayment > 0) {
        repaymentHistory.push({
          amount: loan.thirdRepayment,
          date: addDays(disbursementDate, 90).toISOString(),
          status: 'paid'
        });
      }
      if (loan.fourthRepayment > 0) {
        repaymentHistory.push({
          amount: loan.fourthRepayment,
          date: addDays(disbursementDate, 120).toISOString(),
          status: 'paid'
        });
      }
      
      // Transform to match frontend expectations
      repayments.push({
        loanId: loan.loanId || '',
        borrowerName: loan.borrowerName || '',
        amount: monthlyPayment, // For dashboard component
        dueDate: nextPaymentDate.toISOString(), // For dashboard component
        status: loan.status || 'active',
        isOverdue: isOverdue,
        isUpcoming: isUpcoming,
        daysUntilDue: isOverdue ? 0 : Math.ceil((nextPaymentDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
        loanType: loan.loanType || 'personal',
        monthlyPayment: monthlyPayment,
        totalPaid: totalPaid,
        remainingBalance: remainingBalance,
        repaymentPercentage: repaymentPercentage,
        // Additional fields for repayments page
        _id: loan._id?.toString() || '',
        borrowerEmail: '', // Not in your CSV
        borrowerPhone: '', // Not in your CSV
        loanAmount: loan.loanAmount || 0,
        runningBalance: remainingBalance,
        lastPaymentDate: repaymentHistory.length > 0 ? repaymentHistory[repaymentHistory.length - 1].date : null,
        nextPaymentDate: nextPaymentDate.toISOString(),
        expectedAmount: monthlyPayment,
        nextInstallment: nextInstallment,
        remainingInstallments: Math.max(0, (loan.loanTerm || 12) - nextInstallment + 1),
        lastPaymentAmount: repaymentHistory.length > 0 ? repaymentHistory[repaymentHistory.length - 1].amount : 0,
        loanTerm: loan.loanTerm || 12,
        repayments: repaymentHistory
      });
    }
    
    // Calculate statistics
    const totalActiveLoans = repayments.length;
    const totalExpectedThisMonth = repayments.reduce((sum, loan) => sum + loan.monthlyPayment, 0);
    const overdueLoans = repayments.filter(loan => loan.isOverdue).length;
    const overdueAmount = repayments
      .filter(loan => loan.isOverdue)
      .reduce((sum, loan) => sum + loan.monthlyPayment, 0);
    
    // Calculate total paid in last 30 days
    const thirtyDaysAgo = addDays(today, -30);
    let totalPaidLast30Days = 0;
    let paymentCountLast30Days = 0;
    
    repayments.forEach(loan => {
      loan.repayments?.forEach(repayment => {
        if (repayment.date && new Date(repayment.date) > thirtyDaysAgo) {
          totalPaidLast30Days += repayment.amount || 0;
          paymentCountLast30Days++;
        }
      });
    });
    
    // Calculate repayment rate (percentage of loans with at least one payment)
    const loansWithPayments = repayments.filter(loan => loan.totalPaid > 0).length;
    const repaymentRate = totalActiveLoans > 0 
      ? (loansWithPayments / totalActiveLoans) * 100 
      : 0;
    
    // For dashboard stats
    const upcomingRepayments = repayments.filter(r => r.isUpcoming);
    const totalDue = upcomingRepayments.reduce((sum, r) => sum + r.monthlyPayment, 0);
    const totalOverdue = repayments.filter(r => r.isOverdue).length;
    
    return NextResponse.json({
      success: true,
      data: {
        repayments: repayments,
        statistics: {
          totalActiveLoans,
          totalExpectedThisMonth,
          overdueLoans,
          overdueAmount, // FIXED: This was duplicated below
          totalPaidLast30Days,
          paymentCountLast30Days,
          repaymentRate: Math.round(repaymentRate * 10) / 10,
          // Additional for dashboard
          totalDue: totalDue,
          totalOverdue: totalOverdue,
          totalUpcoming: upcomingRepayments.length
          // REMOVED: overdueAmount: overdueAmount (duplicate)
        }
      }
    });
    
  } catch (error: any) {
    console.error('❌ Error fetching repayments:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to fetch repayments',
      data: {
        repayments: [],
        statistics: {
          totalActiveLoans: 0,
          totalExpectedThisMonth: 0,
          overdueLoans: 0,
          overdueAmount: 0,
          totalPaidLast30Days: 0,
          paymentCountLast30Days: 0,
          repaymentRate: 0,
          totalDue: 0,
          totalOverdue: 0,
          totalUpcoming: 0
        }
      }
    });
  }
}