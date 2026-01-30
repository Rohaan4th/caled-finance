import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid'; 
import dbConnect from '@/lib/dbConnect';
import { Loan } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const formData = await request.formData();
    
    const loanId = formData.get('loanId') as string;
    const amount = parseFloat(formData.get('amount') as string);
    const date = formData.get('date') as string;
    const notes = formData.get('notes') as string;
    const borrowerName = formData.get('borrowerName') as string;
    const file = formData.get('receipt') as File;

    // Validate required fields
    if (!loanId || !amount || !date || !file) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate file
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Please upload JPG, PNG, or PDF.' },
        { status: 400 }
      );
    }

    // Find the loan
    const loan = await Loan.findOne({ loanId });
    if (!loan) {
      return NextResponse.json(
        { success: false, error: 'Loan not found' },
        { status: 404 }
      );
    }

    // Generate unique filename
    const fileExtension = path.extname(file.name);
    const fileName = `receipt_${loanId}_${uuidv4()}${fileExtension}`;
    
    // Save file to uploads directory
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'receipts');
    const fs = require('fs');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const filePath = path.join(uploadsDir, fileName);
    await writeFile(filePath, buffer);

    // Create receipt URL
    const receiptUrl = `/uploads/receipts/${fileName}`;

    // Update loan with repayment
    const repayment = {
      amount,
      date: new Date(date),
      status: 'paid',
      receiptUrl,
      receiptNotes: notes || '',
      uploadedAt: new Date(),
      uploadedBy: 'admin'
    };

    // Add repayment to loan
    if (!loan.repayments) {
      loan.repayments = [];
    }
    
    loan.repayments.push(repayment);
    
    // Update running balance
    const totalPaid = loan.repayments.reduce((sum: number, r: any) => sum + r.amount, 0);
    loan.totalPaid = totalPaid;
    loan.runningBalance = loan.totalPayment - totalPaid;
    
    // Update status if fully paid
    if (loan.runningBalance <= 0) {
      loan.status = 'completed';
      loan.completedDate = new Date();
    }
    
    await loan.save();

    // Add to status history
    loan.statusHistory = loan.statusHistory || [];
    loan.statusHistory.push({
      status: loan.status,
      changedBy: 'system',
      changedAt: new Date(),
      notes: `Payment of MWK ${amount.toLocaleString()} received`
    });

    await loan.save();

    return NextResponse.json({
      success: true,
      data: {
        loanId,
        repayment,
        newBalance: loan.runningBalance,
        newStatus: loan.status
      },
      message: 'Receipt uploaded and payment recorded successfully'
    });

  } catch (error: any) {
    console.error('Error uploading receipt:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to upload receipt' },
      { status: 500 }
    );
  }
}