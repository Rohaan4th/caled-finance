import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    // Connect to MongoDB
    if (!process.env.MONGODB_URI) {
      throw new Error('MongoDB URI not configured');
    }

    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI);
    }

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('No database connection');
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
    
    // Validate
    if (!loanId || !amount || !paymentDate) {
      return NextResponse.json({
        success: false,
        error: 'Missing required fields'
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

    // Process receipt upload
    let receiptUrl = '';
    if (receiptFile && receiptFile.size > 0) {
      try {
        // Validate file size (5MB max)
        const MAX_FILE_SIZE = 5 * 1024 * 1024;
        if (receiptFile.size > MAX_FILE_SIZE) {
          return NextResponse.json({
            success: false,
            error: 'Receipt file must be less than 5MB'
          }, { status: 400 });
        }
        
        // Validate file type
        const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'image/webp'];
        if (!validTypes.includes(receiptFile.type)) {
          return NextResponse.json({
            success: false,
            error: 'Invalid file type'
          }, { status: 400 });
        }
        
        // Generate unique filename
        const fileExtension = receiptFile.name.split('.').pop() || 'jpg';
        const fileName = `receipt_${loanId}_${uuidv4()}.${fileExtension}`;
        
        // Convert file to buffer
        const bytes = await receiptFile.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Create uploads directory
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'receipts');
        await mkdir(uploadsDir, { recursive: true });
        
        // Save file
        const filePath = path.join(uploadsDir, fileName);
        await writeFile(filePath, buffer);
        
        receiptUrl = `/uploads/receipts/${fileName}`;
      } catch (fileError) {
        console.error('Receipt upload error:', fileError);
        // Continue without receipt if upload fails
      }
    }

    // Create repayment record
    const repaymentRecord: any = {
      installmentNumber: loan.repayments ? loan.repayments.length + 1 : 1,
      amount,
      date: new Date(paymentDate),
      paymentMethod,
      status: 'paid',
      notes,
      receiptUrl,
      recordedAt: new Date(),
      recordedBy: 'system'
    };

    // Calculate new totals
    const newTotalPaid = (loan.totalPaid || 0) + amount;
    const newRunningBalance = Math.max(0, (loan.totalLoanAmount || loan.loanAmount) - newTotalPaid);

    // Update loan
    await loansCollection.updateOne(
      { loanId },
      {
        $set: {
          totalPaid: newTotalPaid,
          runningBalance: newRunningBalance,
          lastPaymentDate: new Date(paymentDate),
          updatedAt: new Date(),
          ...(newRunningBalance <= 0 && { status: 'completed', completedDate: new Date() })
        },
        $push: {
          repayments: repaymentRecord
        }
      } as any
    );

    return NextResponse.json({
      success: true,
      message: 'Payment recorded successfully',
      data: {
        loanId,
        repayment: repaymentRecord,
        newBalance: newRunningBalance,
        receiptUrl
      }
    });

  } catch (error: any) {
    console.error('Payment error:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to record payment'
    }, { status: 500 });
  }
}