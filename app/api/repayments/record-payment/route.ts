// app/api/repayments/record-payment/route.ts
import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  console.log('💰 [Record Payment API] Starting request');
  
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

    // Parse form data
    const formData = await request.formData();
    
    const loanId = formData.get('loanId') as string;
    const amount = parseFloat(formData.get('amount') as string);
    const paymentDate = formData.get('paymentDate') as string;
    const paymentMethod = formData.get('paymentMethod') as string || 'cash';
    const notes = formData.get('notes') as string || '';
    const receiptFile = formData.get('receipt') as File;
    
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
    
    // Validate receipt file if provided
    let receiptUrl = '';
    if (receiptFile && receiptFile.size > 0) {
      // Validate file size (2MB max)
      const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB
      if (receiptFile.size > MAX_FILE_SIZE) {
        return NextResponse.json({
          success: false,
          error: 'Receipt file size must be less than 2MB'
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
      
      // Save file to uploads directory
      try {
        const bytes = await receiptFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Create uploads directory if it doesn't exist
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'receipts');
        await mkdir(uploadsDir, { recursive: true });
        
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
    
    // Find the loan
    const loansCollection = db.collection('loans');
    const loan = await loansCollection.findOne({ loanId });
    
    if (!loan) {
      return NextResponse.json({
        success: false,
        error: 'Loan not found'
      }, { status: 404 });
    }
    
    // Calculate installment number
    const currentRepayments = loan.repayments || [];
    const installmentNumber = currentRepayments.length + 1;
    
    // Create repayment record
    const repaymentRecord = {
      installmentNumber,
      amount,
      date: new Date(paymentDate),
      paymentMethod,
      status: 'paid',
      notes,
      receiptUrl: receiptUrl || undefined,
      recordedAt: new Date(),
      recordedBy: 'admin' // In production, get from auth session
    };
    
    // Add repayment to loan
    const updatedRepayments = [...currentRepayments, repaymentRecord];
    
    // Calculate totals
    const totalPaid = updatedRepayments.reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
    const remainingBalance = Math.max(0, (loan.loanAmount || 0) - totalPaid);
    
    // Calculate next payment date (30 days from this payment)
    const nextPaymentDate = new Date(paymentDate);
    nextPaymentDate.setDate(nextPaymentDate.getDate() + 30);
    
    // Update loan document
    const updateData: any = {
      $set: {
        repayments: updatedRepayments,
        totalPaid,
        runningBalance: remainingBalance,
        lastPaymentDate: new Date(paymentDate),
        nextPaymentDate: nextPaymentDate
      }
    };
    
    // Update status if fully paid
    if (remainingBalance <= 0) {
      updateData.$set.status = 'completed';
      updateData.$set.completedDate = new Date();
    }
    
    // Add to status history
    const statusHistory = loan.statusHistory || [];
    statusHistory.push({
      status: remainingBalance <= 0 ? 'completed' : loan.status,
      changedBy: 'system',
      changedAt: new Date(),
      notes: `Payment of MWK ${amount.toLocaleString()} recorded via ${paymentMethod}`
    });
    
    updateData.$set.statusHistory = statusHistory;
    
    // Update the loan
    await loansCollection.updateOne(
      { loanId },
      updateData
    );
    
    console.log(`✅ Payment recorded for loan ${loanId}: MWK ${amount}`);
    
    return NextResponse.json({
      success: true,
      message: 'Payment recorded successfully',
      data: {
        loanId,
        repayment: repaymentRecord,
        newBalance: remainingBalance,
        totalPaid,
        nextPaymentDate,
        status: remainingBalance <= 0 ? 'completed' : 'active'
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