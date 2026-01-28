/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/database.ts
import mongoose from 'mongoose';

// Loan Schema
const loanSchema = new mongoose.Schema({
  loanId: { type: String, required: true, unique: true },
  borrowerName: { type: String, required: true },
  borrowerEmail: { type: String, required: true },
  borrowerPhone: { type: String, required: true },
  nationalId: { type: String },
  dateOfBirth: { type: Date },
  loanAmount: { type: Number, required: true },
  loanType: { 
    type: String, 
    enum: ['personal', 'business', 'mortgage', 'auto', 'education'],
    required: true 
  },
  loanTerm: { type: Number, required: true },
  interestRate: { type: Number, default: 12.5 },
  monthlyPayment: { type: Number },
  totalPayment: { type: Number },
  totalInterest: { type: Number },
  collateral: String,
  guarantorName: String,
  guarantorPhone: String,
  employmentStatus: String,
  monthlyIncome: Number,
  purpose: String,
  notes: String,
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'active', 'defaulted', 'completed'],
    default: 'pending' 
  },
  applicationDate: { type: Date, default: Date.now },
  approvedDate: Date,
  disbursedDate: Date,
  dueDate: Date,
  defaultedDate: Date,
  completedDate: Date,
  repaymentSchedule: [{
    installmentNumber: Number,
    dueDate: Date,
    amount: Number,
    principal: Number,
    interest: Number,
    status: { type: String, enum: ['pending', 'paid', 'overdue'], default: 'pending' },
    paidAmount: Number,
    paidDate: Date
  }],
  statusHistory: [{
    status: String,
    changedBy: String,
    changedAt: Date,
    notes: String
  }],
  createdBy: { type: String, default: 'admin' },
}, {
  timestamps: true
});

// Borrower Schema
const borrowerSchema = new mongoose.Schema({
  borrowerId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  nationalId: { type: String },
  dateOfBirth: { type: Date },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String
  },
  employment: {
    status: String,
    company: String,
    position: String,
    salary: Number
  },
  creditScore: { type: Number, default: 500 },
  totalLoans: { type: Number, default: 0 },
  activeLoans: { type: Number, default: 0 },
  totalBorrowed: { type: Number, default: 0 },
  totalRepaid: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' }
}, {
  timestamps: true
});

// Create indexes
borrowerSchema.index({ email: 1 }, { unique: true });
borrowerSchema.index({ nationalId: 1 }, { unique: true, sparse: true });

// Create models
export const Loan = mongoose.models.Loan || mongoose.model('Loan', loanSchema);
export const Borrower = mongoose.models.Borrower || mongoose.model('Borrower', borrowerSchema);

// Database functions
export async function getLoans(
  filter: Record<string, any> = {}, 
  sort: Record<string, 1 | -1> = { applicationDate: -1 }, 
  limit: number = 50,
  skip: number = 0
) {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    
    return await Loan.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
  } catch (error) {
    console.error('Error getting loans:', error);
    return [];
  }
}

export async function getTotalLoanCount(filter: Record<string, any> = {}) {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    return await Loan.countDocuments(filter);
  } catch (error) {
    console.error('Error counting loans:', error);
    return 0;
  }
}

export async function getLoanById(id: string) {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    return await Loan.findById(id).lean();
  } catch (error) {
    console.error('Error getting loan by ID:', error);
    return null;
  }
}

export async function updateLoanStatus(
  loanId: string, 
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'defaulted' | 'completed',
  userId: string = 'admin',
  notes: string = ''
) {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    
    const updateData: Record<string, any> = {
      status,
      $push: {
        statusHistory: {
          status,
          changedBy: userId,
          changedAt: new Date(),
          notes
        }
      }
    };
    
    // Set date based on status
    switch(status) {
      case 'approved':
        updateData.approvedDate = new Date();
        break;
      case 'active':
        updateData.disbursedDate = new Date();
        break;
      case 'defaulted':
        updateData.defaultedDate = new Date();
        break;
      case 'completed':
        updateData.completedDate = new Date();
        break;
    }
    
    return await Loan.findOneAndUpdate(
      { loanId },
      updateData,
      { new: true }
    ).lean();
  } catch (error) {
    console.error('Error updating loan status:', error);
    throw error;
  }
}

export async function createLoan(loanData: Record<string, any>) {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    
    // Generate loan ID
    const year = new Date().getFullYear();
    const loanCount = await Loan.countDocuments();
    const loanId = `LN-${year}-${String(loanCount + 1).padStart(4, '0')}`;
    
    const loan = new Loan({
      ...loanData,
      loanId,
      applicationDate: new Date()
    });
    
    return await loan.save();
  } catch (error: any) {
    console.error('Error creating loan:', error);
    throw error;
  }
}

export async function getStats() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const [
      totalLoans,
      totalPortfolioResult,
      recentLoans,
      statusBreakdown,
      approvedLoansCount,
      defaultedLoansCount
    ] = await Promise.all([
      Loan.countDocuments(),
      Loan.aggregate([
        { $match: { status: { $in: ['approved', 'active'] } } },
        { $group: { _id: null, total: { $sum: '$loanAmount' } } }
      ]),
      Loan.countDocuments({ applicationDate: { $gte: thirtyDaysAgo } }),
      Loan.aggregate([
        { $group: { 
          _id: '$status',
          count: { $sum: 1 },
          amount: { $sum: '$loanAmount' }
        }}
      ]),
      Loan.countDocuments({ status: 'approved' }),
      Loan.countDocuments({ status: 'defaulted' })
    ]);
    
    const totalPortfolio = totalPortfolioResult[0]?.total || 0;
    const approvalRate = totalLoans > 0 ? Math.round((approvedLoansCount / totalLoans) * 100) : 0;
    const defaultRate = totalLoans > 0 ? Math.round((defaultedLoansCount / totalLoans) * 100) : 0;
    
    const statusBreakdownObj: Record<string, { count: number; amount: number }> = {};
    statusBreakdown.forEach((item: any) => {
      statusBreakdownObj[item._id] = {
        count: item.count,
        amount: item.amount
      };
    });
    
    return {
      totalLoans,
      totalPortfolio,
      recentLoans,
      approvalRate,
      defaultRate,
      statusBreakdown: statusBreakdownObj
    };
  } catch (error) {
    console.error('Error getting stats:', error);
    return {
      totalLoans: 0,
      totalPortfolio: 0,
      recentLoans: 0,
      approvalRate: 0,
      defaultRate: 0,
      statusBreakdown: {}
    };
  }
}