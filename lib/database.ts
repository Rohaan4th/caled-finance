/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/database.ts
import mongoose from 'mongoose';
import dbConnect from './dbConnect';

// Loan Schema
const loanSchema = new mongoose.Schema({
  loanId: { type: String, required: true, unique: true },
  borrowerName: { type: String, required: true },
  borrowerEmail: { type: String, required: true },
  borrowerPhone: { type: String, required: true },
  nationalId: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  loanAmount: { type: Number, required: true },
  loanType: { 
    type: String, 
    enum: ['personal', 'business', 'mortgage', 'auto', 'education'],
    required: true 
  },
  loanTerm: { type: Number, required: true },
  interestRate: { type: Number, default: 12.5 },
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
  defaultedDate: Date,
  completedDate: Date,
  repaymentSchedule: [{
    installmentNumber: Number,
    dueDate: Date,
    amount: Number,
    status: { type: String, enum: ['pending', 'paid', 'overdue'], default: 'pending' },
    paidDate: Date
  }],
  createdBy: { type: String, default: 'admin' },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Borrower Schema - FIXED: Removed duplicate unique constraints
const borrowerSchema = new mongoose.Schema({
  borrowerId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true }, // REMOVED: unique: true (will be added via index below)
  phone: { type: String, required: true },
  nationalId: { type: String, required: true }, // REMOVED: unique: true (will be added via index below)
  dateOfBirth: { type: Date, required: true },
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

// Add unique indexes EXPLICITLY (not both in schema and via index() call)
borrowerSchema.index({ email: 1 }, { unique: true, sparse: true });
borrowerSchema.index({ nationalId: 1 }, { unique: true, sparse: true });

// Create models (check if they exist first)
export const Loan = mongoose.models.Loan || mongoose.model('Loan', loanSchema);
export const Borrower = mongoose.models.Borrower || mongoose.model('Borrower', borrowerSchema);

// Database functions with FIXED sort parameter
export async function getLoans(
  filter: Record<string, any> = {}, 
  sort: Record<string, 1 | -1> | string = { applicationDate: -1 }, 
  limit: number = 50,
  skip: number = 0
) {
  try {
    await dbConnect();
    
    let sortOption: Record<string, 1 | -1>;
    
    if (typeof sort === 'string') {
      // Handle string like '-applicationDate' or 'applicationDate'
      if (sort.startsWith('-')) {
        const field = sort.substring(1);
        sortOption = { [field]: -1 };
      } else {
        sortOption = { [sort]: 1 };
      }
    } else {
      sortOption = sort;
    }
    
    return await Loan.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();
  } catch (error) {
    console.error('Error getting loans:', error);
    return [];
  }
}

export async function getTotalLoanCount(filter: Record<string, any> = {}) {
  try {
    await dbConnect();
    return await Loan.countDocuments(filter);
  } catch (error) {
    console.error('Error counting loans:', error);
    return 0;
  }
}

export async function getLoanById(id: string) {
  try {
    await dbConnect();
    return await Loan.findById(id).lean().exec();
  } catch (error) {
    console.error('Error getting loan by ID:', error);
    return null;
  }
}

export async function getLoanByLoanId(loanId: string) {
  try {
    await dbConnect();
    return await Loan.findOne({ loanId }).lean().exec();
  } catch (error) {
    console.error('Error getting loan by loanId:', error);
    return null;
  }
}

export async function updateLoanStatus(
  loanId: string, 
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'defaulted' | 'completed',
  additionalData: Record<string, any> = {}
) {
  try {
    await dbConnect();
    
    const updateData: Record<string, any> = {
      status,
      updatedAt: new Date()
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
    
    Object.assign(updateData, additionalData);
    
    return await Loan.findOneAndUpdate(
      { loanId },
      updateData,
      { new: true, runValidators: true }
    ).lean().exec();
  } catch (error) {
    console.error('Error updating loan status:', error);
    throw error;
  }
}

export async function createLoan(loanData: Record<string, any>) {
  try {
    await dbConnect();
    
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
  } catch (error) {
    console.error('Error creating loan:', error);
    
    // Handle duplicate loan ID
    if (error.code === 11000) {
      // Retry with different ID
      return await createLoan(loanData);
    }
    
    throw error;
  }
}

export async function getBorrowerByEmail(email: string) {
  try {
    await dbConnect();
    return await Borrower.findOne({ email }).lean().exec();
  } catch (error) {
    console.error('Error getting borrower by email:', error);
    return null;
  }
}

export async function getBorrowerByNationalId(nationalId: string) {
  try {
    await dbConnect();
    return await Borrower.findOne({ nationalId }).lean().exec();
  } catch (error) {
    console.error('Error getting borrower by nationalId:', error);
    return null;
  }
}

export async function createOrUpdateBorrower(borrowerData: Record<string, any>) {
  try {
    await dbConnect();
    
    let borrower = await Borrower.findOne({ email: borrowerData.email });
    
    if (!borrower) {
      // Generate borrower ID
      const borrowerCount = await Borrower.countDocuments();
      const borrowerId = `BRW-${new Date().getFullYear()}-${String(borrowerCount + 1).padStart(4, '0')}`;
      
      borrower = new Borrower({
        ...borrowerData,
        borrowerId
      });
    } else {
      // Update existing borrower
      Object.assign(borrower, borrowerData);
    }
    
    return await borrower.save();
  } catch (error) {
    console.error('Error creating/updating borrower:', error);
    
    // Handle duplicate email or nationalId
    if (error.code === 11000) {
      // Try to find by nationalId instead
      if (borrowerData.nationalId) {
        return await Borrower.findOneAndUpdate(
          { nationalId: borrowerData.nationalId },
          borrowerData,
          { new: true, upsert: true, runValidators: true }
        );
      }
    }
    
    throw error;
  }
}

export async function getStats() {
  try {
    await dbConnect();
    
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const [
      totalLoans,
      activeLoans,
      pendingLoans,
      defaultedLoans,
      recentLoans,
      totalPortfolioResult,
      totalRepaidResult
    ] = await Promise.all([
      Loan.countDocuments(),
      Loan.countDocuments({ status: 'active' }),
      Loan.countDocuments({ status: 'pending' }),
      Loan.countDocuments({ status: 'defaulted' }),
      Loan.countDocuments({ applicationDate: { $gte: thirtyDaysAgo } }),
      Loan.aggregate([
        { 
          $match: { 
            status: { $in: ['approved', 'active', 'completed'] } 
          } 
        },
        { 
          $group: { 
            _id: null, 
            total: { $sum: '$loanAmount' } 
          } 
        }
      ]),
      Loan.aggregate([
        { 
          $match: { 
            status: { $in: ['completed'] } 
          } 
        }, 
        { 
          $group: { 
            _id: null, 
            total: { $sum: '$loanAmount' } 
          } 
        }
      ])
    ]);
    
    const totalPortfolio = totalPortfolioResult[0]?.total || 0;
    const totalRepaid = totalRepaidResult[0]?.total || 0;
    const repaymentRate = totalPortfolio > 0 
      ? ((totalRepaid / totalPortfolio) * 100).toFixed(1) 
      : '0.0';
    
    return {
      totalLoans,
      activeLoans,
      pendingLoans,
      defaultedLoans,
      recentLoans,
      totalPortfolio,
      totalRepaid,
      repaymentRate,
      approvalRate: totalLoans > 0 ? ((totalLoans - pendingLoans) / totalLoans * 100).toFixed(1) : '0.0'
    };
  } catch (error) {
    console.error('Error getting stats:', error);
    return {
      totalLoans: 0,
      activeLoans: 0,
      pendingLoans: 0,
      defaultedLoans: 0,
      recentLoans: 0,
      totalPortfolio: 0,
      totalRepaid: 0,
      repaymentRate: '0.0',
      approvalRate: '0.0'
    };
  }
}

export async function exportLoansToCSV(filter: Record<string, any> = {}) {
  try {
    await dbConnect();
    const loans = await Loan.find(filter).lean().exec();
    
    const headers = [
      'Loan ID', 'Borrower Name', 'Borrower Email', 'Borrower Phone',
      'Loan Amount', 'Loan Type', 'Status', 'Application Date',
      'Approved Date', 'Interest Rate', 'Loan Term', 'Purpose'
    ];
    
    const rows = loans.map(loan => [
      loan.loanId,
      loan.borrowerName,
      loan.borrowerEmail,
      loan.borrowerPhone,
      loan.loanAmount?.toString() || '0',
      loan.loanType,
      loan.status,
      loan.applicationDate ? new Date(loan.applicationDate).toISOString().split('T')[0] : '',
      loan.approvedDate ? new Date(loan.approvedDate).toISOString().split('T')[0] : '',
      loan.interestRate?.toString() || '0',
      loan.loanTerm?.toString() || '0',
      loan.purpose || ''
    ]);
    
    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  } catch (error) {
    console.error('Error exporting loans to CSV:', error);
    return 'Error exporting data';
  }
}

// Utility function to check if database is connected
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await dbConnect();
    return true;
  } catch (error) {
    console.error('Database connection check failed:', error);
    return false;
  }
}