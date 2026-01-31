// models/settings.ts
import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema({
  // General Settings
  companyName: { type: String, default: 'Caled Finance' },
  companyLogo: { type: String },
  companyAddress: { type: String },
  companyPhone: { type: String },
  companyEmail: { type: String },
  currency: { type: String, default: 'MWK' },
  timezone: { type: String, default: 'Africa/Blantyre' },
  dateFormat: { type: String, default: 'DD/MM/YYYY' },
  timeFormat: { type: String, default: '24h' },
  
  // Notifications
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    repaymentReminders: { type: Boolean, default: true },
    overdueAlerts: { type: Boolean, default: true },
    newLoanAlerts: { type: Boolean, default: false },
    birthdayReminders: { type: Boolean, default: true },
    documentExpiry: { type: Boolean, default: true },
  },
  
  // Security
  twoFactorAuth: { type: Boolean, default: false },
  sessionTimeout: { type: Number, default: 30 },
  passwordExpiry: { type: Number, default: 90 },
  passwordMinLength: { type: Number, default: 8 },
  passwordRequireUppercase: { type: Boolean, default: true },
  passwordRequireNumbers: { type: Boolean, default: true },
  passwordRequireSpecial: { type: Boolean, default: false },
  loginAttempts: { type: Number, default: 5 },
  ipWhitelist: [{ type: String }],
  
  // Loan Settings
  maxLoanAmount: { type: Number, default: 50000000 },
  minLoanAmount: { type: Number, default: 100000 },
  maxLoanTerm: { type: Number, default: 120 },
  minLoanTerm: { type: Number, default: 1 },
  defaultInterestRate: { type: Number, default: 12.5 },
  latePaymentFee: { type: Number, default: 5 },
  defaultPenaltyRate: { type: Number, default: 15 },
  autoApprovalLimit: { type: Number, default: 1000000 },
  requireCollateral: { type: Boolean, default: false },
  collateralMultiplier: { type: Number, default: 1.5 },
  
  // Reminder Settings
  reminderDaysBefore: { type: Number, default: 3 },
  overdueReminderInterval: { type: Number, default: 7 },
  smsReminderEnabled: { type: Boolean, default: true },
  emailReminderEnabled: { type: Boolean, default: true },
  reminderCutoffTime: { type: String, default: '18:00' },
  
  // Integration Settings
  enableSMS: { type: Boolean, default: true },
  enableEmail: { type: Boolean, default: true },
  smsProvider: { type: String, default: 'africastalking' },
  emailProvider: { type: String, default: 'smtp' },
  apiKey: { type: String },
  webhookUrl: { type: String },
  
  // Reporting Settings
  autoGenerateReports: { type: Boolean, default: true },
  reportFrequency: { type: String, default: 'monthly' },
  reportEmailRecipients: { type: String },
  keepReportsFor: { type: Number, default: 365 },
  
  // Advanced Settings
  enableAutoDisbursement: { type: Boolean, default: false },
  enableAutoCollection: { type: Boolean, default: false },
  taxRate: { type: Number, default: 0 },
  vatEnabled: { type: Boolean, default: true },
  vatRate: { type: Number, default: 16.5 },
  
  // Metadata
  lastUpdated: { type: Date, default: Date.now },
  updatedBy: { type: String }
}, {
  timestamps: true
});

// Export as default
const Settings = mongoose.models.Settings || mongoose.model('Settings', SettingsSchema);
export default Settings;