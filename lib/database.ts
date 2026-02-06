/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/database.ts - UPDATED VERSION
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
  
  // Contact Information
  addressLocation: { type: String },
  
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
  females: { type: Number, default: 0 },
  male: { type: Number, default: 0 },
  gender: { type: String, enum: ['male', 'female', 'mixed', 'not specified'] },
  
  // Employment Information
  employmentStatus: { type: String },
  monthlyIncome: { type: Number },
  companyName: { type: String },
  
  // Loan Purpose and Details
  purpose: { type: String },
  collateral: { type: String },
  businessRegistrationNumber: { type: String },
  businessGpsLocation: { type: String },
  
  // Guarantor Information
  guarantorName: { type: String },
  guarantorPhone: { type: String },
  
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
  overdueDate: { type: Date },
  rejectedDate: { type: Date },
  lastPaymentDate: { type: Date },
  nextPaymentDate: { type: Date },
  
  // Document Uploads
  documents: [{
    documentType: { 
      type: String, 
      enum: ['identification', 'business_registration', 'payslip', 'collateral', 'other'] 
    },
    fileName: { type: String },
    fileUrl: { type: String },
    fileSize: { type: Number },
    mimeType: { type: String },
    uploadedAt: { type: Date, default: Date.now },
    uploadedBy: { type: String },
    verified: { type: Boolean, default: false }
  }],
  
  // Status History
  statusHistory: [{
    status: { type: String },
    changedBy: { type: String },
    changedAt: { type: Date, default: Date.now },
    notes: { type: String }
  }],
  
  // Import Metadata
  importedFromExcel: { type: Boolean, default: false },
  excelRowNumber: { type: Number },
  
  // Notes
  notes: { type: String },
  internalNotes: { type: String },
  createdBy: { type: String, default: 'system' },
  updatedBy: { type: String }
};

const loanSchema = new mongoose.Schema(loanSchemaDefinition, {
  timestamps: true
});

// Add indexes for better query performance
loanSchema.index({ loanId: 1 });
loanSchema.index({ status: 1 });
loanSchema.index({ borrowerEmail: 1 });
loanSchema.index({ borrowerName: 1 });
loanSchema.index({ approvedDate: 1 });
loanSchema.index({ disbursedDate: 1 });
loanSchema.index({ loanType: 1 });

// ============ BORROWER SCHEMA ============
const borrowerSchemaDefinition = {
  borrowerId: { 
    type: String, 
    required: true, 
    unique: true,
    default: () => `BOR-${Date.now()}-${generateUUID().substring(0, 6)}`
  },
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
    country: { type: String, default: 'Malawi' },
    gpsCoordinates: { type: String }
  },
  
  // Employment
  employment: {
    status: { type: String },
    company: { type: String },
    position: { type: String },
    monthlySalary: { type: Number },
    employmentDate: { type: Date }
  },
  
  // Business Information (for business loans)
  businessInfo: {
    businessName: { type: String },
    registrationNumber: { type: String },
    businessType: { type: String },
    industry: { type: String },
    establishmentDate: { type: Date },
    annualRevenue: { type: Number },
    gpsLocation: { type: String }
  },
  
  // Financial Information
  creditScore: { type: Number, default: 500 },
  totalLoans: { type: Number, default: 0 },
  activeLoans: { type: Number, default: 0 },
  totalBorrowed: { type: Number, default: 0 },
  totalRepaid: { type: Number, default: 0 },
  totalOutstanding: { type: Number, default: 0 },
  averageLoanAmount: { type: Number, default: 0 },
  
  // Documents
  documents: [{
    documentType: { type: String },
    fileName: { type: String },
    fileUrl: { type: String },
    uploadedAt: { type: Date }
  }],
  
  // Contact Persons
  emergencyContact: {
    name: { type: String },
    relationship: { type: String },
    phone: { type: String }
  },
  
  // Guarantor Information
  guarantor: {
    name: { type: String },
    phone: { type: String },
    relationship: { type: String },
    address: { type: String }
  },
  
  // Status
  status: { 
    type: String, 
    enum: ['active', 'inactive', 'blocked', 'pending_verification', 'suspended'], 
    default: 'active' 
  },
  
  // Verification
  verified: { type: Boolean, default: false },
  verificationDate: { type: Date },
  verifiedBy: { type: String },
  
  // Metadata
  createdBy: { type: String, default: 'system' },
  updatedBy: { type: String },
  notes: { type: String },
  
  // Activity Tracking
  lastLoanDate: { type: Date },
  lastRepaymentDate: { type: Date }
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
  borrowerId: { type: String, required: true },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, required: true },
  
  // Receipt Details
  receiptFile: {
    url: { type: String, required: true },
    filename: { type: String },
    originalName: { type: String },
    mimeType: { type: String },
    size: { type: Number },
    uploadDate: { type: Date, default: Date.now }
  },
  
  // Payment Method
  paymentMethod: {
    type: { 
      type: String, 
      enum: ['cash', 'bank_transfer', 'mobile_money', 'cheque', 'credit_card', 'debit_card', 'other'],
      default: 'cash'
    },
    reference: { type: String },
    transactionId: { type: String },
    bankName: { type: String },
    accountNumber: { type: String }
  },
  
  // Payment Allocation
  allocation: {
    principal: { type: Number, default: 0 },
    interest: { type: Number, default: 0 },
    penalty: { type: Number, default: 0 },
    fees: { type: Number, default: 0 }
  },
  
  // Status
  status: { 
    type: String, 
    enum: ['pending', 'verified', 'rejected', 'processing', 'disputed'], 
    default: 'pending' 
  },
  
  // Verification
  verified: { type: Boolean, default: false },
  verifiedBy: { type: String },
  verifiedAt: { type: Date },
  verificationNotes: { type: String },
  
  // Rejection Details
  rejected: { type: Boolean, default: false },
  rejectedBy: { type: String },
  rejectedAt: { type: Date },
  rejectionReason: { type: String },
  
  // Metadata
  uploadedBy: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  updatedBy: { type: String },
  
  // Relationships
  loan: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan', index: true },
  borrower: { type: mongoose.Schema.Types.ObjectId, ref: 'Borrower' },
  
  // Notes
  notes: { type: String },
  internalNotes: { type: String }
};

const repaymentReceiptSchema = new mongoose.Schema(repaymentReceiptSchemaDefinition, {
  timestamps: true
});

// ============ LOAN APPROVAL WORKFLOW SCHEMA ============
const loanApprovalSchemaDefinition = {
  workflowId: {
    type: String,
    required: true,
    unique: true,
    default: () => `WF-${Date.now()}-${generateUUID().substring(0, 6)}`
  },
  loanId: { type: String, required: true, index: true },
  borrowerId: { type: String, required: true },
  currentStep: { type: Number, default: 1 },
  totalSteps: { type: Number, default: 5 },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'approved', 'rejected', 'on_hold', 'cancelled'],
    default: 'pending'
  },
  
  // Steps in approval workflow
  steps: [{
    stepNumber: { type: Number, required: true },
    stepName: { type: String, required: true },
    assignedTo: { type: String }, // User ID or role
    completedBy: { type: String },
    completedAt: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'rejected', 'skipped'],
      default: 'pending'
    },
    notes: { type: String },
    requiredDocuments: [{ type: String }],
    submittedDocuments: [{
      documentType: { type: String },
      fileName: { type: String },
      fileUrl: { type: String },
      uploadedAt: { type: Date }
    }]
  }],
  
  // Approval details
  approvedBy: { type: String },
  approvedAt: { type: Date },
  approvalNotes: { type: String },
  
  // Rejection details
  rejectedBy: { type: String },
  rejectedAt: { type: Date },
  rejectionReason: { type: String },
  
  // Timeline
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
  
  // Metadata
  createdBy: { type: String, required: true },
  updatedBy: { type: String }
};

const loanApprovalSchema = new mongoose.Schema(loanApprovalSchemaDefinition, {
  timestamps: true
});

// ============ CREATE MODELS ============
export const Loan = mongoose.models.Loan || mongoose.model('Loan', loanSchema);
export const Borrower = mongoose.models.Borrower || mongoose.model('Borrower', borrowerSchema);
export const RepaymentReceipt = mongoose.models.RepaymentReceipt || mongoose.model('RepaymentReceipt', repaymentReceiptSchema);
export const LoanApproval = mongoose.models.LoanApproval || mongoose.model('LoanApproval', loanApprovalSchema);

// ============ GLOBAL CONNECTION ============
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

// Check if mongoose cache exists in global
const globalWithMongoose = global as typeof globalThis & {
  mongoose?: MongooseCache;
};

// Initialize cache
const cached: MongooseCache = globalWithMongoose.mongoose || { conn: null, promise: null };

// Only assign to global if we're not in production to avoid memory leaks
if (process.env.NODE_ENV !== 'production' && !globalWithMongoose.mongoose) {
  globalWithMongoose.mongoose = cached;
}

export async function dbConnect(): Promise<typeof mongoose> {
// If connection is in progress, wait for it
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      ...connectionOptions
    };

    // Create connection promise
    cached.promise = mongoose.connect(process.env.MONGODB_URI!, opts)
      .then((mongooseInstance) => {
        console.log('✅ MongoDB connected successfully');
        return mongooseInstance;
      })
      .catch((error) => {
        console.error('❌ MongoDB connection error:', error);
        // Clear promise on error to allow retry
        cached.promise = null;
        throw error;
      });
  }

  try {
    // Wait for connection to be established
    cached.conn = await cached.promise;
  } catch (error) {
    // Clear cached promise on error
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
    
    const [
      totalLoans,
      activeLoans,
      approvedLoans,
      totalPortfolio,
      totalBorrowers,
      recentLoans,
      loanTypesStats,
      monthlyStats
    ] = await Promise.all([
      Loan.countDocuments(),
      Loan.countDocuments({ status: 'active' }),
      Loan.countDocuments({ status: 'approved' }),
      Loan.aggregate([
        { $match: { status: { $in: ['active', 'approved'] } } },
        { $group: { _id: null, total: { $sum: '$loanAmount' } } }
      ]),
      Borrower.countDocuments(),
      Loan.find({}).sort({ createdAt: -1 }).limit(5).lean(),
      Loan.aggregate([
        { $group: { 
          _id: '$loanType', 
          count: { $sum: 1 },
          totalAmount: { $sum: '$loanAmount' }
        }}
      ]),
      Loan.aggregate([
        { 
          $match: { 
            applicationDate: { 
              $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
            }
          }
        },
        {
          $group: {
            _id: { 
              month: { $month: '$applicationDate' },
              year: { $year: '$applicationDate' }
            },
            count: { $sum: 1 },
            totalAmount: { $sum: '$loanAmount' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ])
    ]);
    
    return {
      totalLoans,
      activeLoans,
      approvedLoans,
      totalPortfolio: totalPortfolio[0]?.total || 0,
      totalBorrowers,
      recentLoans: recentLoans.map(loan => ({
        loanId: loan.loanId,
        borrowerName: loan.borrowerName,
        amount: loan.loanAmount,
        status: loan.status,
        date: loan.applicationDate
      })),
      loanTypes: loanTypesStats,
      monthlyStats: monthlyStats.map(stat => ({
        month: stat._id.month,
        year: stat._id.year,
        count: stat.count,
        totalAmount: stat.totalAmount
      }))
    };
  } catch (error) {
    console.error('Error getting stats:', error);
    return {
      totalLoans: 0,
      activeLoans: 0,
      approvedLoans: 0,
      totalPortfolio: 0,
      totalBorrowers: 0,
      recentLoans: [],
      loanTypes: [],
      monthlyStats: []
    };
  }
}

// Function to calculate loan metrics
export function calculateLoanMetrics(loanAmount: number, interestRate: number, loanTerm: number) {
  const monthlyRate = interestRate / 100 / 12;
  const monthlyPayment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) / 
                        (Math.pow(1 + monthlyRate, loanTerm) - 1);
  const totalPayment = monthlyPayment * loanTerm;
  const totalInterest = totalPayment - loanAmount;
  
  return {
    monthlyPayment: parseFloat(monthlyPayment.toFixed(2)),
    totalPayment: parseFloat(totalPayment.toFixed(2)),
    totalInterest: parseFloat(totalInterest.toFixed(2)),
    loanPlusInterest: parseFloat((loanAmount + totalInterest).toFixed(2))
  };
}

// Function to update loan status
export async function updateLoanStatus(loanId: string, status: string, changedBy: string, notes?: string) {
  try {
    await dbConnect();
    
    const loan = await Loan.findOneAndUpdate(
      { loanId },
      {
        $set: { 
          status,
          ...(status === 'approved' && { approvedDate: new Date() }),
          ...(status === 'active' && { disbursedDate: new Date(), dateDisbursed: new Date() }),
          ...(status === 'completed' && { completedDate: new Date() }),
          ...(status === 'defaulted' && { defaultedDate: new Date() }),
          ...(status === 'overdue' && { overdueDate: new Date() }),
          ...(status === 'rejected' && { rejectedDate: new Date() })
        },
        $push: {
          statusHistory: {
            status,
            changedBy,
            changedAt: new Date(),
            notes: notes || `Status changed to ${status}`
          }
        }
      },
      { new: true }
    );
    
    return loan;
  } catch (error) {
    console.error('Error updating loan status:', error);
    throw error;
  }
}

// Function to get approved loans with filters
export async function getApprovedLoans(filters: any = {}) {
  try {
    await dbConnect();
    
    const query: any = {
      status: { $in: ['approved', 'active'] }
    };
    
    // Apply filters
    if (filters.loanType && filters.loanType !== 'all') {
      query.loanType = filters.loanType;
    }
    
    if (filters.minAmount) {
      query.loanAmount = { $gte: Number(filters.minAmount) };
    }
    
    if (filters.maxAmount) {
      query.loanAmount = { ...query.loanAmount, $lte: Number(filters.maxAmount) };
    }
    
    if (filters.dateFrom || filters.dateTo) {
      query.approvedDate = {};
      if (filters.dateFrom) {
        query.approvedDate.$gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        query.approvedDate.$lte = new Date(filters.dateTo);
      }
    }
    
    // Search term
    if (filters.searchTerm) {
      query.$or = [
        { loanId: { $regex: filters.searchTerm, $options: 'i' } },
        { borrowerName: { $regex: filters.searchTerm, $options: 'i' } },
        { borrowerEmail: { $regex: filters.searchTerm, $options: 'i' } },
        { addressLocation: { $regex: filters.searchTerm, $options: 'i' } }
      ];
    }
    
    const loans = await Loan.find(query)
      .sort({ approvedDate: -1 })
      .lean();
    
    return loans;
  } catch (error) {
    console.error('Error getting approved loans:', error);
    throw error;  
  }
}