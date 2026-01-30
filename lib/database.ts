/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/database.ts - CLEAN VERSION
import mongoose from 'mongoose';
import { randomBytes } from 'crypto';

// Helper function to generate UUID
function generateUUID(): string {
  return randomBytes(16).toString('hex');
}

// Connection options with timeout settings
const connectionOptions = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  family: 4
};

// ============ LOAN SCHEMA ============
const loanSchemaDefinition = {
  // Loan Identification
  loanId: { type: String, required: true, unique: true },
  
  // Borrower Information (from Excel)
  borrowerName: { type: String, required: true },
  borrowerEmail: { type: String, required: true },
  borrowerPhone: { type: String, required: true },
  nationalId: { type: String },
  dateOfBirth: { type: Date },
  
  // Loan Details (from Excel)
  loanAmount: { type: Number, required: true },
  interest: { type: Number },
  loanPlusInterest: { type: Number },
  
  // Loan Type and Terms
  loanType: { 
    type: String, 
    enum: ['personal', 'business', 'mortgage', 'auto', 'education', 'group'],
    default: 'personal'
  },
  loanTerm: { type: Number, default: 12 },
  interestRate: { type: Number, default: 12.5 },
  
  // Payment Calculations
  monthlyPayment: { type: Number },
  totalPayment: { type: Number },
  totalInterest: { type: Number },
  
  // Excel Specific Fields
  clientGroupName: { type: String },
  addressLocation: { type: String },
  females: { type: Number, default: 0 },
  male: { type: Number, default: 0 },
  gender: { type: String, enum: ['male', 'female', 'mixed', 'not specified'] },
  
  // Repayment Information
  repayments: [{
    installmentNumber: { type: Number },
    amount: { type: Number },
    date: { type: Date },
    type: { 
      type: String, 
      enum: ['first', 'second', 'third', 'fourth', 'additional'],
      default: 'first'
    },
    status: { 
      type: String, 
      enum: ['pending', 'paid', 'overdue', 'partial'], 
      default: 'pending' 
    },
    receiptUrl: { type: String },
    receiptNotes: { type: String },
    uploadedAt: { type: Date },
    uploadedBy: { type: String },
    verified: { type: Boolean, default: false },
    verifiedBy: { type: String },
    verifiedAt: { type: Date }
  }],
  
  // Running Balance
  runningBalance: { type: Number, default: 0 },
  totalPaid: { type: Number, default: 0 },
  
  // Excel Payment Columns
  firstRepayment: { type: Number, default: 0 },
  secondRepayment: { type: Number, default: 0 },
  thirdRepayment: { type: Number, default: 0 },
  fourthRepayment: { type: Number, default: 0 },
  
  // Status Tracking
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'active', 'defaulted', 'completed', 'overdue'],
    default: 'pending' 
  },
  
  // Dates
  dateDisbursed: { type: Date },
  applicationDate: { type: Date, default: Date.now },
  approvedDate: { type: Date },
  disbursedDate: { type: Date },
  dueDate: { type: Date },
  defaultedDate: { type: Date },
  completedDate: { type: Date },
  lastPaymentDate: { type: Date },
  nextPaymentDate: { type: Date },
  
  // Additional fields
  collateral: { type: String },
  employmentStatus: { type: String },
  monthlyIncome: { type: Number },
  purpose: { type: String },
  
  // Status History
  statusHistory: [{
    status: { type: String },
    changedBy: { type: String },
    changedAt: { type: Date },
    notes: { type: String }
  }],
  
  // Import Metadata
  importedFromExcel: { type: Boolean, default: false },
  
  // Notes
  notes: { type: String },
  createdBy: { type: String, default: 'system' }
};

const loanSchema = new mongoose.Schema(loanSchemaDefinition, {
  timestamps: true
});

// ============ BORROWER SCHEMA ============
const borrowerSchemaDefinition = {
  borrowerId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  nationalId: { type: String, unique: true, sparse: true },
  dateOfBirth: { type: Date },
  
  // Contact Information
  address: {
    street: { type: String },
    city: { type: String },
    state: { type: String },
    zipCode: { type: String },
    country: { type: String, default: 'Malawi' }
  },
  
  // Employment
  employment: {
    status: { type: String },
    company: { type: String },
    position: { type: String },
    salary: { type: Number }
  },
  
  // Financial Information
  creditScore: { type: Number, default: 500 },
  totalLoans: { type: Number, default: 0 },
  activeLoans: { type: Number, default: 0 },
  totalBorrowed: { type: Number, default: 0 },
  totalRepaid: { type: Number, default: 0 },
  
  // Status
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'blocked', 'pending_verification'], 
    default: 'active' 
  },
  
  // Metadata
  createdBy: { type: String, default: 'system' },
  notes: { type: String }
};

const borrowerSchema = new mongoose.Schema(borrowerSchemaDefinition, {
  timestamps: true
});

// ============ REPAYMENT RECEIPT SCHEMA ============
const repaymentReceiptSchemaDefinition = {
  receiptId: { 
    type: String, 
    required: true, 
    unique: true,
    default: () => `RCPT-${Date.now()}-${generateUUID().substring(0, 8)}`
  },
  loanId: { type: String, required: true },
  borrowerName: { type: String, required: true },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, required: true },
  
  // Receipt Details
  receiptFile: {
    url: { type: String, required: true },
    filename: { type: String },
    originalName: { type: String },
    mimeType: { type: String },
    size: { type: Number }
  },
  
  // Payment Method
  paymentMethod: {
    type: { type: String, enum: ['cash', 'bank_transfer', 'mobile_money', 'cheque', 'other'] },
    reference: { type: String }
  },
  
  // Status
  status: { 
    type: String, 
    enum: ['pending', 'verified', 'rejected', 'processing'], 
    default: 'pending' 
  },
  
  // Metadata
  uploadedBy: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  
  // Relationships
  loan: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan' }
};

const repaymentReceiptSchema = new mongoose.Schema(repaymentReceiptSchemaDefinition, {
  timestamps: true
});

// ============ CREATE MODELS ============
export const Loan = mongoose.models.Loan || mongoose.model('Loan', loanSchema);
export const Borrower = mongoose.models.Borrower || mongoose.model('Borrower', borrowerSchema);
export const RepaymentReceipt = mongoose.models.RepaymentReceipt || mongoose.model('RepaymentReceipt', repaymentReceiptSchema);

// ============ GLOBAL CONNECTION ============
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      ...connectionOptions
    };

    cached.promise = mongoose.connect(process.env.MONGODB_URI!, opts)
      .then((mongoose) => {
        console.log('✅ MongoDB connected successfully');
        return mongoose;
      })
      .catch((error) => {
        console.error('❌ MongoDB connection error:', error);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }

  return cached.conn;
}

// ============ HELPER FUNCTIONS ============
export async function getStats() {
  try {
    await dbConnect();
    
    const [totalLoans, activeLoans, totalPortfolio] = await Promise.all([
      Loan.countDocuments(),
      Loan.countDocuments({ status: 'active' }),
      Loan.aggregate([
        { $match: { status: { $in: ['active', 'approved'] } } },
        { $group: { _id: null, total: { $sum: '$loanAmount' } } }
      ])
    ]);
    
    return {
      totalLoans,
      activeLoans,
      totalPortfolio: totalPortfolio[0]?.total || 0
    };
  } catch (error) {
    console.error('Error getting stats:', error);
    return {
      totalLoans: 0,
      activeLoans: 0,
      totalPortfolio: 0
    };
  }
}