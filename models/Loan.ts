import mongoose from 'mongoose'

const StatusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'active', 'defaulted', 'completed'],
    required: true
  },
  changedBy: {
    type: String,
    default: 'system'
  },
  changedAt: {
    type: Date,
    default: Date.now
  },
  notes: String
})

const RepaymentScheduleSchema = new mongoose.Schema({
  installmentNumber: Number,
  dueDate: Date,
  amount: Number,
  principal: Number,
  interest: Number,
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending'
  },
  paidAmount: {
    type: Number,
    default: 0
  },
  paidDate: Date
})

const LoanSchema = new mongoose.Schema({
  loanId: {
    type: String,
    required: true,
    unique: true
  },
  borrowerName: {
    type: String,
    required: true
  },
  borrowerEmail: {
    type: String,
    required: true
  },
  borrowerPhone: String,
  borrowerId: String,
  loanAmount: {
    type: Number,
    required: true
  },
  interestRate: {
    type: Number,
    default: 12.5
  },
  loanTerm: {
    type: Number,
    required: true
  },
  loanType: {
    type: String,
    enum: ['personal', 'business', 'mortgage', 'auto', 'education'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'active', 'defaulted', 'completed'],
    default: 'pending'
  },
  statusHistory: [StatusHistorySchema],
  applicationDate: {
    type: Date,
    default: Date.now
  },
  dueDate: Date,
  disbursementDate: Date,
  monthlyPayment: Number,
  totalPayment: Number,
  totalInterest: Number,
  collateral: String,
  guarantorName: String,
  guarantorContact: String,
  employmentStatus: String,
  monthlyIncome: Number,
  purpose: String,
  notes: String,
  createdBy: {
    type: String,
    default: 'admin'
  },
  repaymentSchedule: [RepaymentScheduleSchema]
}, {
  timestamps: true
})

export default mongoose.models.Loan || mongoose.model('Loan', LoanSchema)