// app/api/settings/route.ts - FIXED VERSION
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Settings from '@/models/Settings';

// Helper function to get default settings
function getDefaultSettings() {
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

export async function GET() {
  try {
    console.log('🔍 GET /api/settings - Loading settings...');
    
    // Connect to database
    await dbConnect();
    console.log('✅ Database connected');
    
    // Try to find existing settings
    let settings = await Settings.findOne({});
    console.log('📊 Found settings:', settings ? 'Yes' : 'No');
    
    if (!settings) {
      console.log('📝 Creating default settings...');
      const defaultSettings = getDefaultSettings();
      settings = await Settings.create(defaultSettings);
      console.log('✅ Default settings created');
    }
    
    return NextResponse.json({
      success: true,
      data: settings,
      message: 'Settings loaded successfully'
    });
    
  } catch (error: any) {
    console.error('❌ Error in GET /api/settings:', error);
    
    // Return default settings if database is unavailable
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to load settings from database',
      data: getDefaultSettings(),
      message: 'Using default settings due to database error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('📝 POST /api/settings - Updating settings...');
    
    // Connect to database
    await dbConnect();
    
    // Parse request body
    const body = await request.json();
    const updates = body.settings || body;
    
    console.log('📦 Updates received:', Object.keys(updates));
    
    if (!updates || typeof updates !== 'object') {
      return NextResponse.json({
        success: false,
        error: 'Invalid settings data',
        data: null
      }, { status: 400 });
    }
    
    // Find existing settings or create new
    let settings = await Settings.findOne({});
    
    if (!settings) {
      console.log('📝 No existing settings found, creating new...');
      const defaultSettings = getDefaultSettings();
      const mergedSettings = { ...defaultSettings, ...updates };
      settings = await Settings.create(mergedSettings);
      console.log('✅ New settings created');
    } else {
      console.log('📝 Updating existing settings...');
      // Deep merge updates
      const settingsObj = settings.toObject();
      
      // Function to deep merge objects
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
      
      const merged = deepMerge(settingsObj, updates);
      Object.assign(settings, merged);
      settings.updated_at = new Date();
      
      await settings.save();
      console.log('✅ Settings updated successfully');
    }
    
    return NextResponse.json({
      success: true,
      data: settings,
      message: 'Settings updated successfully'
    });
    
  } catch (error: any) {
    console.error('❌ Error in POST /api/settings:', error);
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to update settings',
      data: null
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { action } = await request.json();
    
    if (action === 'reset') {
      console.log('🔄 PUT /api/settings - Resetting to defaults...');
      
      await dbConnect();
      
      // Delete all settings and create defaults
      await Settings.deleteMany({});
      const defaultSettings = getDefaultSettings();
      const settings = await Settings.create(defaultSettings);
      
      console.log('✅ Settings reset to defaults');
      
      return NextResponse.json({
        success: true,
        data: settings,
        message: 'Settings reset to defaults'
      });
    }
    
    return NextResponse.json({
      success: false,
      error: 'Invalid action',
      data: null
    }, { status: 400 });
    
  } catch (error: any) {
    console.error('❌ Error in PUT /api/settings:', error);
    
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to reset settings',
      data: null
    }, { status: 500 });
  }
}