// models/Repayment.ts
import mongoose from 'mongoose'

const RepaymentSchema = new mongoose.Schema({
  repaymentId: {
    type: String,
    required: true,
    unique: true,
  },
  loanId: {
    type: String,
    required: true,
    ref: 'Loan',
  },
  borrowerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Borrower',
  },
  installmentNumber: {
    type: Number,
    required: true,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  amountDue: {
    type: Number,
    required: true,
  },
  amountPaid: {
    type: Number,
    default: 0,
  },
  paymentDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue', 'partial'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['bank_transfer', 'mobile_money', 'cash', 'cheque', 'other'],
  },
  transactionId: {
    type: String,
  },
  lateFee: {
    type: Number,
    default: 0,
  },
  notes: {
    type: String,
  },
  reminderSent: {
    type: Boolean,
    default: false,
  },
  reminderDate: {
    type: Date,
  },
}, {
  timestamps: true,
})

// Create indexes
RepaymentSchema.index({ loanId: 1 })
RepaymentSchema.index({ dueDate: 1 })
RepaymentSchema.index({ status: 1 })
RepaymentSchema.index({ borrowerId: 1 })

export default mongoose.models.Repayment || mongoose.model('Repayment', RepaymentSchema)