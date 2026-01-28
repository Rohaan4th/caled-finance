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
});

// Create or get model
const Loan = mongoose.models.Loan || mongoose.model('Loan', loanSchema);

// Borrower Schema
const borrowerSchema = new mongoose.Schema({
  borrowerId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  nationalId: { type: String, required: true, unique: true },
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
  status: { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Borrower = mongoose.models.Borrower || mongoose.model('Borrower', borrowerSchema);

// Database functions
export async function getLoans(filter = {}, sort = { applicationDate: -1 }, limit = 50) {
  await dbConnect();
  return await Loan.find(filter).sort(sort).limit(limit).lean();
}

export async function getLoanById(id: string) {
  await dbConnect();
  return await Loan.findById(id).lean();
}

export async function updateLoanStatus(loanId: string, status: string, additionalData = {}) {
  await dbConnect();
  
  const updateData: any = {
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
  
  return await Loan.findByIdAndUpdate(
    loanId,
    updateData,
    { new: true }
  );
}

export async function createLoan(loanData: any) {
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
}

export async function getBorrowerByEmail(email: string) {
  await dbConnect();
  return await Borrower.findOne({ email }).lean();
}

export async function createOrUpdateBorrower(borrowerData: any) {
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
}

export async function getStats() {
  await dbConnect();
  
  const [
    totalLoans,
    activeLoans,
    pendingLoans,
    defaultedLoans,
    totalPortfolio,
    totalRepaid
  ] = await Promise.all([
    Loan.countDocuments(),
    Loan.countDocuments({ status: 'active' }),
    Loan.countDocuments({ status: 'pending' }),
    Loan.countDocuments({ status: 'defaulted' }),
    Loan.aggregate([{ $group: { _id: null, total: { $sum: '$loanAmount' } } }]),
    Loan.aggregate([{ $match: { status: { $in: ['active', 'completed'] } } }, { $group: { _id: null, total: { $sum: '$loanAmount' } } }])
  ]);
  
  return {
    totalLoans,
    activeLoans,
    pendingLoans,
    defaultedLoans,
    totalPortfolio: totalPortfolio[0]?.total || 0,
    totalRepaid: totalRepaid[0]?.total || 0,
    repaymentRate: totalPortfolio[0]?.total ? ((totalRepaid[0]?.total || 0) / totalPortfolio[0].total * 100).toFixed(1) : '0'
  };
}

export async function exportLoansToCSV(filter = {}) {
  await dbConnect();
  const loans = await Loan.find(filter).lean();
  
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
    loan.loanAmount,
    loan.loanType,
    loan.status,
    new Date(loan.applicationDate).toLocaleDateString(),
    loan.approvedDate ? new Date(loan.approvedDate).toLocaleDateString() : '',
    loan.interestRate,
    loan.loanTerm,
    loan.purpose || ''
  ]);
  
  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

export { Loan, Borrower };