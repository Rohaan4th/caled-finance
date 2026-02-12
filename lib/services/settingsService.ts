// lib/services/settingsService.ts - FIXED VERSION
import dbConnect from '@/lib/dbConnect';
import Settings, { ISettings } from '@/models/Settings';

export interface LoanSettings {
  min_loan_amount: number;
  max_loan_amount: number;
  default_interest_rate: number;
  late_payment_fee: number;
  processing_fee_percentage: number;
  loan_term_options: number[];
  max_loan_term_months: number;
  debt_to_income_ratio_limit: number;
  minimum_monthly_income: number;
}

export interface LoanTypeSettings {
  loan_type: string;
  interest_rate: number;
  min_amount: number;
  max_amount: number;
  allowed_terms: number[];
  collateral_required: boolean;
  guarantor_required: boolean;
  special_requirements: Record<string, any>;
}

export interface SystemSettings {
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
  loan_settings: LoanSettings;
  loan_types: LoanTypeSettings[];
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
  reminders: {
    days_before_due: number;
    overdue_interval: number;
    enable_sms: boolean;
    enable_email: boolean;
    cutoff_time: string;
  };
  created_at?: Date;
  updated_at?: Date;
}

class SettingsService {
  private static instance: SettingsService;
  private settings: SystemSettings | null = null;
  private lastFetch: number = 0;
  private readonly CACHE_DURATION = 300000; // 5 minutes

  private constructor() {}

  static getInstance(): SettingsService {
    if (!SettingsService.instance) {
      SettingsService.instance = new SettingsService();
    }
    return SettingsService.instance;
  }

  async getSettings(): Promise<SystemSettings> {
    const now = Date.now();
    
    // Return cached settings if valid
    if (this.settings && (now - this.lastFetch < this.CACHE_DURATION)) {
      return this.settings;
    }

    try {
      await dbConnect();
      
      // Use the static method from the model if available
      let settingsDoc: any;
      
      if (Settings.getSettings) {
        // Use the model's static method
        settingsDoc = await Settings.getSettings();
      } else {
        // Fallback to manual query
        settingsDoc = await Settings.findOne({});
        if (!settingsDoc) {
          const defaultSettings = this.getDefaultSettingsForDB();
          settingsDoc = await Settings.create(defaultSettings);
        }
      }
      
      this.settings = this.transformToSystemSettings(settingsDoc);
      this.lastFetch = now;
      
      return this.settings;
    } catch (error) {
      console.error('Error fetching settings:', error);
      return this.getDefaultSettings();
    }
  }

  async updateSettings(updates: Partial<SystemSettings>): Promise<SystemSettings> {
    try {
      // Transform to DB schema
      const dbUpdates = this.transformToDBSchema(updates);
      
      await dbConnect();
      
      let settingsDoc: any;
      
      if (Settings.updateSettings) {
        // Use the model's static method
        settingsDoc = await Settings.updateSettings(dbUpdates);
      } else {
        // Fallback to manual update
        settingsDoc = await Settings.findOne({});
        
        if (!settingsDoc) {
          const defaultSettings = this.getDefaultSettingsForDB();
          const mergedSettings = { ...defaultSettings, ...dbUpdates };
          settingsDoc = await Settings.create(mergedSettings);
        } else {
          // Deep merge updates
          const deepMerge = (target: any, source: any) => {
            for (const key in source) {
              if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                if (!target[key]) target[key] = {};
                deepMerge(target[key], source[key]);
              } else {
                target[key] = source[key];
              }
            }
            return target;
          };
          
          const merged = deepMerge(settingsDoc.toObject(), dbUpdates);
          Object.assign(settingsDoc, merged);
          settingsDoc.updated_at = new Date();
          await settingsDoc.save();
        }
      }
      
      this.settings = this.transformToSystemSettings(settingsDoc);
      this.lastFetch = Date.now();
      
      return this.settings;
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  }

  async getLoanSettings(): Promise<LoanSettings> {
    const settings = await this.getSettings();
    return settings.loan_settings;
  }

  async getLoanTypeSettings(loanType: string): Promise<LoanTypeSettings | null> {
    const settings = await this.getSettings();
    return settings.loan_types.find(type => type.loan_type === loanType) || null;
  }

  async validateLoan(loanData: {
    amount: number;
    term: number;
    loanType: string;
    monthlyIncome: number;
  }): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];
    const loanSettings = await this.getLoanSettings();
    const loanTypeSettings = await this.getLoanTypeSettings(loanData.loanType);

    // Validate amount
    if (loanData.amount < loanSettings.min_loan_amount) {
      errors.push(`Minimum loan amount is ${loanSettings.min_loan_amount}`);
    }
    if (loanData.amount > loanSettings.max_loan_amount) {
      errors.push(`Maximum loan amount is ${loanSettings.max_loan_amount}`);
    }

    // Validate term
    if (loanData.term > loanSettings.max_loan_term_months) {
      errors.push(`Maximum loan term is ${loanSettings.max_loan_term_months} months`);
    }

    if (!loanSettings.loan_term_options.includes(loanData.term)) {
      errors.push(`Loan term must be one of: ${loanSettings.loan_term_options.join(', ')} months`);
    }

    // Validate debt-to-income ratio
    const monthlyPayment = this.calculateMonthlyPayment(
      loanData.amount,
      loanData.term,
      loanSettings.default_interest_rate
    );
    const debtToIncomeRatio = monthlyPayment / loanData.monthlyIncome;
    
    if (debtToIncomeRatio > loanSettings.debt_to_income_ratio_limit) {
      errors.push(`Debt-to-income ratio exceeds limit of ${(loanSettings.debt_to_income_ratio_limit * 100).toFixed(1)}%`);
    }

    // Validate minimum income
    if (loanData.monthlyIncome < loanSettings.minimum_monthly_income) {
      errors.push(`Minimum monthly income required is ${loanSettings.minimum_monthly_income}`);
    }

    // Validate loan type specific requirements
    if (loanTypeSettings) {
      if (loanData.amount < loanTypeSettings.min_amount) {
        errors.push(`Minimum amount for ${loanData.loanType} loans is ${loanTypeSettings.min_amount}`);
      }
      if (loanData.amount > loanTypeSettings.max_amount) {
        errors.push(`Maximum amount for ${loanData.loanType} loans is ${loanTypeSettings.max_amount}`);
      }
      if (!loanTypeSettings.allowed_terms.includes(loanData.term)) {
        errors.push(`Loan term must be one of: ${loanTypeSettings.allowed_terms.join(', ')} months`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  calculateMonthlyPayment(
    amount: number,
    term: number,
    interestRate: number
  ): number {
    const monthlyRate = interestRate / 100 / 12;
    if (monthlyRate === 0) {
      return amount / term;
    }
    
    const payment = amount * 
      (monthlyRate * Math.pow(1 + monthlyRate, term)) / 
      (Math.pow(1 + monthlyRate, term) - 1);
    
    return Number(payment.toFixed(2));
  }

  calculateTotalPayment(
    amount: number,
    term: number,
    interestRate: number
  ): number {
    const monthlyPayment = this.calculateMonthlyPayment(amount, term, interestRate);
    return Number((monthlyPayment * term).toFixed(2));
  }

  calculateTotalInterest(
    amount: number,
    term: number,
    interestRate: number
  ): number {
    const totalPayment = this.calculateTotalPayment(amount, term, interestRate);
    return Number((totalPayment - amount).toFixed(2));
  }

  async calculateLateFee(amount: number, daysLate: number): Promise<number> {
    const settings = await this.getLoanSettings();
    const dailyFeeRate = settings.late_payment_fee / 30 / 100; // Convert monthly percentage to daily decimal
    return Number((amount * dailyFeeRate * daysLate).toFixed(2));
  }

  async clearCache(): Promise<void> {
    this.settings = null;
    this.lastFetch = 0;
  }

  // Transform database schema to SystemSettings format
  private transformToSystemSettings(dbSettings: any): SystemSettings {
    const settings = dbSettings.toObject ? dbSettings.toObject() : dbSettings;
    
    return {
      general: settings.general || {
        company_name: 'Caled Finance',
        company_email: 'info@caledfinance.com',
        company_phone: '+265 123 456 789',
        company_address: 'Lilongwe, Malawi',
        currency: 'MWK',
        timezone: 'Africa/Blantyre',
        date_format: 'DD/MM/YYYY',
        time_format: '24h'
      },
      loan_settings: {
        min_loan_amount: settings.loan_config?.min_loan_amount || 100000,
        max_loan_amount: settings.loan_config?.max_loan_amount || 50000000,
        default_interest_rate: settings.loan_config?.default_interest_rate || 12.5,
        late_payment_fee: settings.loan_config?.late_payment_fee || 5,
        processing_fee_percentage: settings.loan_config?.processing_fee_percentage || 1,
        loan_term_options: settings.loan_config?.loan_term_options || [3, 6, 12, 24, 36, 48, 60],
        max_loan_term_months: settings.loan_config?.max_loan_term_months || 120,
        debt_to_income_ratio_limit: settings.loan_config?.debt_to_income_ratio_limit || 0.4,
        minimum_monthly_income: settings.loan_config?.minimum_monthly_income || 100000
      },
      loan_types: settings.loan_types || [],
      notifications: settings.notifications || {
        email_enabled: true,
        sms_enabled: true,
        repayment_reminders: true,
        overdue_alerts: true,
        new_loan_notifications: true
      },
      security: settings.security || {
        require_2fa: false,
        session_timeout: 30,
        max_login_attempts: 5,
        password_min_length: 8
      },
      reminders: settings.reminder_config || {
        days_before_due: 3,
        overdue_interval: 7,
        enable_sms: true,
        enable_email: true,
        cutoff_time: '18:00'
      },
      created_at: settings.created_at || settings.createdAt,
      updated_at: settings.updated_at || settings.updatedAt
    };
  }

  // Transform SystemSettings to database schema
  private transformToDBSchema(systemSettings: Partial<SystemSettings>): any {
    const dbSchema: any = {};
    
    if (systemSettings.general) {
      dbSchema.general = systemSettings.general;
    }
    
    if (systemSettings.loan_settings) {
      dbSchema.loan_config = {
        min_loan_amount: systemSettings.loan_settings.min_loan_amount,
        max_loan_amount: systemSettings.loan_settings.max_loan_amount,
        default_interest_rate: systemSettings.loan_settings.default_interest_rate,
        late_payment_fee: systemSettings.loan_settings.late_payment_fee,
        processing_fee_percentage: systemSettings.loan_settings.processing_fee_percentage,
        loan_term_options: systemSettings.loan_settings.loan_term_options,
        max_loan_term_months: systemSettings.loan_settings.max_loan_term_months,
        debt_to_income_ratio_limit: systemSettings.loan_settings.debt_to_income_ratio_limit,
        minimum_monthly_income: systemSettings.loan_settings.minimum_monthly_income
      };
    }
    
    if (systemSettings.loan_types) {
      dbSchema.loan_types = systemSettings.loan_types;
    }
    
    if (systemSettings.notifications) {
      dbSchema.notifications = systemSettings.notifications;
    }
    
    if (systemSettings.security) {
      dbSchema.security = systemSettings.security;
    }
    
    if (systemSettings.reminders) {
      dbSchema.reminder_config = systemSettings.reminders;
    }
    
    return dbSchema;
  }

  // Get default settings in database schema format
  private getDefaultSettingsForDB(): any {
    return {
      general: {
        company_name: 'Caled Finance',
        company_email: 'info@caledfinance.com',
        company_phone: '+265 123 456 789',
        company_address: 'Lilongwe, Malawi',
        currency: 'MWK',
        timezone: 'Africa/Blantyre',
        date_format: 'DD/MM/YYYY',
        time_format: '24h'
      },
      loan_config: {
        min_loan_amount: 100000,
        max_loan_amount: 50000000,
        default_interest_rate: 12.5,
        late_payment_fee: 5,
        processing_fee_percentage: 1,
        loan_term_options: [3, 6, 12, 24, 36, 48, 60],
        max_loan_term_months: 120,
        debt_to_income_ratio_limit: 0.4,
        minimum_monthly_income: 100000
      },
      loan_types: [
        {
          loan_type: 'personal',
          interest_rate: 12.5,
          min_amount: 100000,
          max_amount: 5000000,
          allowed_terms: [3, 6, 12, 24, 36],
          collateral_required: false,
          guarantor_required: false,
          special_requirements: {}
        },
        {
          loan_type: 'business',
          interest_rate: 10.5,
          min_amount: 500000,
          max_amount: 50000000,
          allowed_terms: [6, 12, 24, 36, 48, 60],
          collateral_required: true,
          guarantor_required: true,
          special_requirements: {
            business_registration: true,
            financial_statements: true
          }
        },
        {
          loan_type: 'mortgage',
          interest_rate: 8.5,
          min_amount: 1000000,
          max_amount: 50000000,
          allowed_terms: [60, 120, 180, 240],
          collateral_required: true,
          guarantor_required: false,
          special_requirements: {
            property_valuation: true,
            title_deed: true
          }
        },
        {
          loan_type: 'auto',
          interest_rate: 9.5,
          min_amount: 500000,
          max_amount: 20000000,
          allowed_terms: [12, 24, 36, 48, 60],
          collateral_required: true,
          guarantor_required: false,
          special_requirements: {
            vehicle_registration: true,
            insurance: true
          }
        },
        {
          loan_type: 'education',
          interest_rate: 7.5,
          min_amount: 100000,
          max_amount: 10000000,
          allowed_terms: [12, 24, 36, 48],
          collateral_required: false,
          guarantor_required: true,
          special_requirements: {
            admission_letter: true,
            fee_structure: true
          }
        },
        {
          loan_type: 'group',
          interest_rate: 9.0,
          min_amount: 50000,
          max_amount: 5000000,
          allowed_terms: [3, 6, 12, 24],
          collateral_required: false,
          guarantor_required: true,
          special_requirements: {
            group_constitution: true,
            group_members: true
          }
        }
      ],
      notifications: {
        email_enabled: true,
        sms_enabled: true,
        repayment_reminders: true,
        overdue_alerts: true,
        new_loan_notifications: true
      },
      security: {
        require_2fa: false,
        session_timeout: 30,
        max_login_attempts: 5,
        password_min_length: 8
      },
      reminder_config: {
        days_before_due: 3,
        overdue_interval: 7,
        enable_sms: true,
        enable_email: true,
        cutoff_time: '18:00'
      }
    };
  }

  // Get default settings in SystemSettings format
  private getDefaultSettings(): SystemSettings {
    return this.transformToSystemSettings(this.getDefaultSettingsForDB());
  }
}

export const settingsService = SettingsService.getInstance();