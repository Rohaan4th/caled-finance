// app/api/repayments/record-payment/route.ts
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { differenceInDays, addDays, parseISO } from 'date-fns';

export async function POST(request: NextRequest) {
  console.log('💰 [Record Payment API] Starting payment recording');
  
  try {
    // Check MongoDB URI
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({
        success: false,
        error: 'Database connection not configured'
      }, { status: 500 });
    }

    // Connect to MongoDB
    try {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');
      }
    } catch (connectError) {
      console.error('❌ MongoDB connection error:', connectError);
      return NextResponse.json({
        success: false,
        error: 'Database connection failed'
      }, { status: 500 });
    }

    const db = mongoose.connection.db;
    if (!db) {
      return NextResponse.json({
        success: false,
        error: 'No database connection'
      }, { status: 500 });
    }

    const loansCollection = db.collection('loans');
    
    // Parse form data
    const formData = await request.formData();
    
    const loanId = formData.get('loanId') as string;
    const amount = parseFloat(formData.get('amount') as string);
    const paymentDate = formData.get('paymentDate') as string;
    const paymentMethod = formData.get('paymentMethod') as string || 'cash';
    const notes = formData.get('notes') as string || '';
    const receiptFile = formData.get('receipt') as File;
    
    console.log(`📝 Processing payment for loan ${loanId}, amount: ${amount}`);
    
    // Validate required fields
    if (!loanId || !amount || !paymentDate) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: loanId, amount, and paymentDate are required'
      }, { status: 400 });
    }
    
    // Validate amount
    if (amount <= 0) {
      return NextResponse.json({
        success: false,
        error: 'Amount must be greater than 0'
      }, { status: 400 });
    }
    
    // Find the loan
    const loan = await loansCollection.findOne({ loanId });
    
    if (!loan) {
      return NextResponse.json({
        success: false,
        error: 'Loan not found'
      }, { status: 404 });
    }
    
    console.log(`📊 Found loan: ${loan.borrowerName}, balance: ${loan.runningBalance}`);
    
    // Calculate loan metrics
    const totalLoanValue = loan.loanAmount + (loan.interest || 0);
    const monthlyPayment = Math.ceil(totalLoanValue / (loan.loanTerm || 12));
    
    // Calculate total paid so far
    let totalPaid = (loan.firstRepayment || 0) + 
                   (loan.secondRepayment || 0) + 
                   (loan.thirdRepayment || 0) + 
                   (loan.fourthRepayment || 0);
    
    if (loan.repayments && Array.isArray(loan.repayments)) {
      totalPaid += loan.repayments.reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
    }
    
    const runningBalance = loan.runningBalance || Math.max(0, totalLoanValue - totalPaid);
    
    // Calculate next installment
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
    
    // Calculate due date for this installment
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
    const paymentDateObj = new Date(paymentDate);
    
    // Calculate late penalty
    const today = new Date();
    const daysOverdue = Math.max(0, differenceInDays(paymentDateObj, dueDate));
    let latePenalty = 0;
    let penaltyDetails = '';
    
    if (daysOverdue > 0 && runningBalance > 0) {
      // Calculate 15% monthly penalty (0.5% daily)
      const dailyPenaltyRate = 0.15 / 30;
      latePenalty = runningBalance * dailyPenaltyRate * daysOverdue;
      latePenalty = Math.round(latePenalty * 100) / 100;
      
      // Cap penalty at 30% of the loan amount
      const maxPenalty = totalLoanValue * 0.3;
      latePenalty = Math.min(latePenalty, maxPenalty);
      
      penaltyDetails = `Late penalty for ${daysOverdue} days: MWK ${latePenalty.toLocaleString()} (15% monthly rate)`;
      
      console.log(`⚠️ Calculated late penalty: ${latePenalty} for ${daysOverdue} days overdue`);
    }
    
    // Calculate total amount due
    const totalAmountDue = monthlyPayment + latePenalty;
    
    // Check if payment covers at least the monthly payment
    if (amount < monthlyPayment) {
      return NextResponse.json({
        success: false,
        error: `Payment must cover at least the monthly installment of MWK ${monthlyPayment.toLocaleString()}`
      }, { status: 400 });
    }
    
    // Check if payment covers penalty if overdue
    if (latePenalty > 0 && amount < totalAmountDue) {
      return NextResponse.json({
        success: false,
        error: `Payment must cover the late penalty. Minimum amount due: MWK ${totalAmountDue.toLocaleString()} (includes MWK ${latePenalty.toLocaleString()} penalty)`
      }, { status: 400 });
    }
    
    // Process receipt upload
    let receiptUrl = '';
    if (receiptFile && receiptFile.size > 0) {
      // Validate file size (5MB max)
      const MAX_FILE_SIZE = 5 * 1024 * 1024;
      if (receiptFile.size > MAX_FILE_SIZE) {
        return NextResponse.json({
          success: false,
          error: 'Receipt file size must be less than 5MB'
        }, { status: 400 });
      }
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'image/webp'];
      if (!validTypes.includes(receiptFile.type)) {
        return NextResponse.json({
          success: false,
          error: 'Invalid file type. Please upload JPG, PNG, PDF, or WebP files only.'
        }, { status: 400 });
      }
      
      // Generate unique filename
      const fileExtension = receiptFile.name.split('.').pop() || 'jpg';
      const fileName = `receipt_${loanId}_${uuidv4()}.${fileExtension}`;
      
      try {
        const bytes = await receiptFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Create uploads directory
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'receipts');
        await mkdir(uploadsDir, { recursive: true });
        
        // Save file
        const filePath = path.join(uploadsDir, fileName);
        await writeFile(filePath, buffer);
        
        receiptUrl = `/uploads/receipts/${fileName}`;
        console.log(`✅ Receipt saved: ${receiptUrl}`);
      } catch (fileError: any) {
        console.error('❌ Error saving receipt file:', fileError);
        return NextResponse.json({
          success: false,
          error: 'Failed to save receipt file'
        }, { status: 500 });
      }
    }
    
    // Create repayment record
    const repaymentRecord = {
      installmentNumber: nextInstallment,
      amount,
      originalDue: monthlyPayment,
      latePenalty,
      totalAmountDue: monthlyPayment + latePenalty,
      date: paymentDateObj,
      dueDate,
      paymentMethod,
      status: 'paid',
      notes,
      penaltyDetails: latePenalty > 0 ? penaltyDetails : null,
      receiptUrl: receiptUrl || null,
      recordedAt: new Date(),
      recordedBy: 'admin',
      daysOverdue
    };
    
    // Calculate new totals
    const newTotalPaid = totalPaid + amount;
    const newRunningBalance = Math.max(0, totalLoanValue - newTotalPaid);
    
    // Calculate next payment date (30 days from this payment)
    const nextPaymentDate = addDays(paymentDateObj, 30);
    
    // Prepare update data
    const updateData: any = {
      $set: {
        totalPaid: newTotalPaid,
        runningBalance: newRunningBalance,
        lastPaymentDate: paymentDateObj,
        nextPaymentDate,
        updatedAt: new Date()
      },
      $push: {
        repayments: repaymentRecord
      }
    };
    
    // Add penalty tracking
    if (latePenalty > 0) {
      updateData.$inc = {
        latePenaltyPaid: latePenalty,
        totalLatePenalties: latePenalty
      };
    }
    
    // Update status if fully paid
    if (newRunningBalance <= 0) {
      updateData.$set.status = 'completed';
      updateData.$set.completedDate = new Date();
    } else {
      updateData.$set.status = 'active';
    }
    
    // Add to status history
    const statusHistory = loan.statusHistory || [];
    const statusNote = latePenalty > 0 
      ? `Payment of MWK ${amount.toLocaleString()} recorded via ${paymentMethod} (includes MWK ${latePenalty.toLocaleString()} late penalty for ${daysOverdue} days)`
      : `Payment of MWK ${amount.toLocaleString()} recorded via ${paymentMethod}`;
    
    statusHistory.push({
      status: newRunningBalance <= 0 ? 'completed' : 'active',
      changedBy: 'system',
      changedAt: new Date(),
      notes: statusNote
    });
    
    updateData.$set.statusHistory = statusHistory;
    
    // Update the loan
    const updateResult = await loansCollection.updateOne(
      { loanId },
      updateData
    );
    
    if (updateResult.modifiedCount === 0) {
      throw new Error('Failed to update loan record');
    }
    
    console.log(`✅ Payment recorded for loan ${loanId}: MWK ${amount} (penalty: MWK ${latePenalty})`);
    
    return NextResponse.json({
      success: true,
      message: 'Payment recorded successfully',
      data: {
        loanId,
        repayment: repaymentRecord,
        newBalance: newRunningBalance,
        totalPaid: newTotalPaid,
        nextPaymentDate,
        status: newRunningBalance <= 0 ? 'completed' : 'active',
        latePenaltyApplied: latePenalty,
        daysOverdue,
        receiptUrl,
        nextInstallment: nextInstallment + 1
      }
    });

  } catch (error: any) {
    console.error('❌ Error recording payment:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to record payment'
    }, { status: 500 });
  }
}