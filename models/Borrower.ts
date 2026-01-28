// models/Borrower.ts
import mongoose from 'mongoose'

const BorrowerSchema = new mongoose.Schema({
  borrowerId: {
    type: String,
    required: true,
    unique: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  phone: {
    type: String,
    required: true,
  },
  nationalId: {
    type: String,
    required: true,
    unique: true,
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: {
      type: String,
      default: 'Malawi',
    },
  },
  employment: {
    employer: String,
    position: String,
    salary: Number,
    employmentType: String,
  },
  creditScore: {
    type: Number,
    default: 500,
    min: 300,
    max: 850,
  },
  totalLoans: {
    type: Number,
    default: 0,
  },
  activeLoans: {
    type: Number,
    default: 0,
  },
  totalBorrowed: {
    type: Number,
    default: 0,
  },
  totalRepaid: {
    type: Number,
    default: 0,
  },
  defaultRate: {
    type: Number,
    default: 0,
  },
  documents: [{
    documentType: String,
    documentUrl: String,
    uploadedDate: Date,
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'blocked', 'pending_verification'],
    default: 'pending_verification',
  },
  createdBy: {
    type: String,
  },
  notes: {
    type: String,
  },
}, {
  timestamps: true,
})

// Create indexes
BorrowerSchema.index({ email: 1 })
BorrowerSchema.index({ phone: 1 })
BorrowerSchema.index({ nationalId: 1 })
BorrowerSchema.index({ status: 1 })

export default mongoose.models.Borrower || mongoose.model('Borrower', BorrowerSchema)