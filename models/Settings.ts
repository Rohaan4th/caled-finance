import mongoose from 'mongoose';

// TypeScript interfaces
export interface ILoanType {
  loan_type: string;
  interest_rate: number;
  min_amount: number;
  max_amount: number;
  allowed_terms: number[];
  collateral_required: boolean;
  guarantor_required: boolean;
  special_requirements: Record<string, any>;
}

export interface ISettings {
  general: {
    company_name: string;
    company_email: string;
    company_phone: string;
    company_address: string;
    currency: string;
    timezone: string;
    date_format: string;
    time_format: string;
  };
  loan_config: {
    min_loan_amount: number;
    max_loan_amount: number;
    default_interest_rate: number;
    late_payment_fee: number;
    processing_fee_percentage: number;
    loan_term_options: number[];
    max_loan_term_months: number;
    debt_to_income_ratio_limit: number;
    minimum_monthly_income: number;
  };
  loan_types: ILoanType[];
  notifications: {
    email_enabled: boolean;
    sms_enabled: boolean;
    repayment_reminders: boolean;
    overdue_alerts: boolean;
    new_loan_notifications: boolean;
  };
  security: {
    require_2fa: boolean;
    session_timeout: number;
    max_login_attempts: number;
    password_min_length: number;
  };
  reminder_config: {
    days_before_due: number;
    overdue_interval: number;
    enable_sms: boolean;
    enable_email: boolean;
    cutoff_time: string;
  };
  created_at: Date;
  updated_at: Date;
}

const SettingsSchema = new mongoose.Schema<ISettings>({
  // General Settings
  general: {
    company_name: { type: String, default: 'Caled Finance' },
    company_email: { type: String, default: 'info@caledfinance.com' },
    company_phone: { type: String, default: '+265 123 456 789' },
    company_address: { type: String, default: 'Lilongwe, Malawi' },
    currency: { type: String, default: 'MWK' },
    timezone: { type: String, default: 'Africa/Blantyre' },
    date_format: { type: String, default: 'DD/MM/YYYY' },
    time_format: { type: String, default: '24h' }
  },
  
  // Loan Settings
  loan_config: {
    min_loan_amount: { type: Number, default: 100000 },
    max_loan_amount: { type: Number, default: 50000000 },
    default_interest_rate: { type: Number, default: 12.5 },
    late_payment_fee: { type: Number, default: 5 },
    processing_fee_percentage: { type: Number, default: 1 },
    loan_term_options: { type: [Number], default: [3, 6, 12, 24, 36, 48, 60] },
    max_loan_term_months: { type: Number, default: 120 },
    debt_to_income_ratio_limit: { type: Number, default: 0.4 },
    minimum_monthly_income: { type: Number, default: 100000 }
  },
  
  // Loan Types Configuration
  loan_types: [
    {
      loan_type: { 
        type: String, 
        enum: ['personal', 'business', 'mortgage', 'auto', 'education', 'group'],
        required: true 
      },
      interest_rate: { type: Number, required: true },
      min_amount: { type: Number, required: true },
      max_amount: { type: Number, required: true },
      allowed_terms: { type: [Number], required: true },
      collateral_required: { type: Boolean, default: false },
      guarantor_required: { type: Boolean, default: false },
      special_requirements: { type: mongoose.Schema.Types.Mixed, default: {} }
    }
  ],
  
  // Notifications
  notifications: {
    email_enabled: { type: Boolean, default: true },
    sms_enabled: { type: Boolean, default: true },
    repayment_reminders: { type: Boolean, default: true },
    overdue_alerts: { type: Boolean, default: true },
    new_loan_notifications: { type: Boolean, default: true }
  },
  
  // Security
  security: {
    require_2fa: { type: Boolean, default: false },
    session_timeout: { type: Number, default: 30 },
    max_login_attempts: { type: Number, default: 5 },
    password_min_length: { type: Number, default: 8 }
  },
  
  // Reminders
  reminder_config: {
    days_before_due: { type: Number, default: 3 },
    overdue_interval: { type: Number, default: 7 },
    enable_sms: { type: Boolean, default: true },
    enable_email: { type: Boolean, default: true },
    cutoff_time: { type: String, default: '18:00' }
  },
  
  // Metadata
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, {
  timestamps: true,
  minimize: false
});

// Ensure only one settings document exists
SettingsSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      const Model = mongoose.model('Settings');
      const count = await Model.countDocuments();
      if (count > 0) {
        throw new Error('Only one settings document is allowed');
      }
    } catch (error) {
      return next(error as Error);
    }
  }
  this.updated_at = new Date();
  next();
});

// Static methods
SettingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

SettingsSchema.statics.updateSettings = async function(updates: Partial<ISettings>) {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create(updates);
  } else {
    Object.assign(settings, updates);
    settings.updated_at = new Date();
    await settings.save();
  }
  return settings;
};

// Type for static methods
interface SettingsModel extends mongoose.Model<ISettings> {
  getSettings(): Promise<ISettings>;
  updateSettings(updates: Partial<ISettings>): Promise<ISettings>;
}

// ============ SAFER MODEL CREATION ============

// Get existing model or create new one
// Use a try-catch approach to handle the undefined models issue
let Settings: SettingsModel;

try {
  // Try to get existing model
  Settings = mongoose.models.Settings as SettingsModel;
} catch (error) {
  // If mongoose.models is undefined or model doesn't exist, create it
  Settings = mongoose.model<ISettings, SettingsModel>('Settings', SettingsSchema);
}

// Alternative approach: Always create new model if in doubt
// This ensures the model is always available
if (!Settings) {
  Settings = mongoose.model<ISettings, SettingsModel>('Settings', SettingsSchema);
}

export default Settings;

// Helper function to get settings with connection handling
export async function getSettingsWithConnection() {
  try {
    // Import dbConnect dynamically to avoid circular dependencies
    const { dbConnect } = await import('@/lib/database');
    await dbConnect();
    
    const settings = await Settings.getSettings();
    return settings;
  } catch (error) {
    console.error('Error getting settings:', error);
    throw error;
  }
}

// Helper function to update settings with connection handling
export async function updateSettingsWithConnection(updates: Partial<ISettings>) {
  try {
    // Import dbConnect dynamically to avoid circular dependencies
    const { dbConnect } = await import('@/lib/database');
    await dbConnect();
    
    const settings = await Settings.updateSettings(updates);
    return settings;
  } catch (error) {
    console.error('Error updating settings:', error);
    throw error;
  }
}