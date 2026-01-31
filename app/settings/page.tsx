// app/settings/page.tsx - ENHANCED VERSION
'use client'

import { useState } from 'react'
import { 
  Settings, User, Bell, Shield, CreditCard, Database, Users, Key, 
  Globe, Save, X, Mail, Phone, Lock, FileText, BarChart3, 
  Calendar, DollarSign, Percent, Clock, ShieldCheck
} from 'lucide-react'

interface SettingsState {
  // General Settings
  companyName: string;
  companyLogo: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  currency: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  
  // User Settings
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    repaymentReminders: boolean;
    overdueAlerts: boolean;
    newLoanAlerts: boolean;
    birthdayReminders: boolean;
    documentExpiry: boolean;
  };
  
  // Security Settings
  twoFactorAuth: boolean;
  sessionTimeout: number;
  passwordExpiry: number;
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSpecial: boolean;
  loginAttempts: number;
  ipWhitelist: string[];
  
  // Loan Settings
  maxLoanAmount: number;
  minLoanAmount: number;
  maxLoanTerm: number;
  minLoanTerm: number;
  defaultInterestRate: number;
  latePaymentFee: number;
  defaultPenaltyRate: number;
  autoApprovalLimit: number;
  requireCollateral: boolean;
  collateralMultiplier: number;
  
  // Reminder Settings
  reminderDaysBefore: number;
  overdueReminderInterval: number;
  smsReminderEnabled: boolean;
  emailReminderEnabled: boolean;
  reminderCutoffTime: string;
  
  // Integration Settings
  enableSMS: boolean;
  enableEmail: boolean;
  smsProvider: string;
  emailProvider: string;
  apiKey: string;
  webhookUrl: string;
  
  // Reporting Settings
  autoGenerateReports: boolean;
  reportFrequency: string;
  reportEmailRecipients: string;
  keepReportsFor: number;
  
  // Advanced Settings
  enableAutoDisbursement: boolean;
  enableAutoCollection: boolean;
  taxRate: number;
  vatEnabled: boolean;
  vatRate: number;
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general')
  const [settings, setSettings] = useState<SettingsState>({
    // General Settings
    companyName: 'Caled Finance',
    companyLogo: '',
    companyAddress: 'Lilongwe, Malawi',
    companyPhone: '+265 123 456 789',
    companyEmail: 'info@caledfinance.com',
    currency: 'MWK',
    timezone: 'Africa/Blantyre',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    
    // User Settings
    notifications: {
      email: true,
      sms: true,
      push: true,
      repaymentReminders: true,
      overdueAlerts: true,
      newLoanAlerts: false,
      birthdayReminders: true,
      documentExpiry: true,
    },
    
    // Security Settings
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireNumbers: true,
    passwordRequireSpecial: false,
    loginAttempts: 5,
    ipWhitelist: [],
    
    // Loan Settings
    maxLoanAmount: 50000000,
    minLoanAmount: 100000,
    maxLoanTerm: 120,
    minLoanTerm: 1,
    defaultInterestRate: 12.5,
    latePaymentFee: 5,
    defaultPenaltyRate: 15,
    autoApprovalLimit: 1000000,
    requireCollateral: false,
    collateralMultiplier: 1.5,
    
    // Reminder Settings
    reminderDaysBefore: 3,
    overdueReminderInterval: 7,
    smsReminderEnabled: true,
    emailReminderEnabled: true,
    reminderCutoffTime: '18:00',
    
    // Integration Settings
    enableSMS: true,
    enableEmail: true,
    smsProvider: 'africastalking',
    emailProvider: 'smtp',
    apiKey: '',
    webhookUrl: '',
    
    // Reporting Settings
    autoGenerateReports: true,
    reportFrequency: 'monthly',
    reportEmailRecipients: 'admin@caledfinance.com',
    keepReportsFor: 365,
    
    // Advanced Settings
    enableAutoDisbursement: false,
    enableAutoCollection: false,
    taxRate: 0,
    vatEnabled: true,
    vatRate: 16.5,
  })

  const [editing, setEditing] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  const tabs = [
    { id: 'general', label: 'General', icon: <Settings size={18} /> },
    { id: 'user', label: 'User Settings', icon: <User size={18} /> },
    { id: 'security', label: 'Security', icon: <Shield size={18} /> },
    { id: 'loans', label: 'Loan Settings', icon: <CreditCard size={18} /> },
    { id: 'reminders', label: 'Reminders', icon: <Bell size={18} /> },
    { id: 'integrations', label: 'Integrations', icon: <Database size={18} /> },
    { id: 'reporting', label: 'Reporting', icon: <BarChart3 size={18} /> },
    { id: 'advanced', label: 'Advanced', icon: <ShieldCheck size={18} /> },
    { id: 'team', label: 'Team', icon: <Users size={18} /> },
  ]

  const handleEdit = (field: string, value: any) => {
    setEditing(field)
    setEditValue(value.toString())
  }

  const handleSave = (field: string) => {
    const path = field.split('.')
    
    if (path.length === 1) {
      setSettings(prev => ({ 
        ...prev, 
        [field]: editValue 
      }))
    } else {
      const parentKey = path[0] as keyof SettingsState
      setSettings(prev => {
        const parent = prev[parentKey]
        if (typeof parent === 'object' && parent !== null) {
          return {
            ...prev,
            [parentKey]: {
              ...(parent as any),
              [path[1]]: editValue
            }
          }
        }
        return prev
      })
    }
    setEditing(null)
  }

  const handleToggle = (field: string) => {
    const path = field.split('.')
    
    if (path.length === 1) {
      const key = field as keyof SettingsState
      setSettings(prev => ({ 
        ...prev, 
        [key]: !prev[key] 
      }))
    } else {
      const parentKey = path[0] as keyof SettingsState
      setSettings(prev => {
        const parent = prev[parentKey]
        if (typeof parent === 'object' && parent !== null) {
          const typedParent = parent as any
          return {
            ...prev,
            [parentKey]: {
              ...typedParent,
              [path[1]]: !typedParent[path[1]]
            }
          }
        }
        return prev
      })
    }
  }

  const handleNumberChange = (field: string, value: string) => {
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      const path = field.split('.')
      if (path.length === 1) {
        const key = field as keyof SettingsState
        setSettings(prev => ({ ...prev, [key]: numValue }))
      } else {
        const parentKey = path[0] as keyof SettingsState
        setSettings(prev => {
          const parent = prev[parentKey]
          if (typeof parent === 'object' && parent !== null) {
            const typedParent = parent as any
            return {
              ...prev,
              [parentKey]: {
                ...typedParent,
                [path[1]]: numValue
              }
            }
          }
          return prev
        })
      }
    }
  }

  const saveAllSettings = async () => {
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })
      
      if (response.ok) {
        alert('Settings saved successfully!')
      } else {
        alert('Failed to save settings')
      }
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Error saving settings')
    }
  }

  const resetToDefaults = () => {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
      // Reset to default values
      const defaultSettings: SettingsState = {
        companyName: 'Caled Finance',
        companyLogo: '',
        companyAddress: 'Lilongwe, Malawi',
        companyPhone: '+265 123 456 789',
        companyEmail: 'info@caledfinance.com',
        currency: 'MWK',
        timezone: 'Africa/Blantyre',
        dateFormat: 'DD/MM/YYYY',
        timeFormat: '24h',
        notifications: {
          email: true,
          sms: true,
          push: true,
          repaymentReminders: true,
          overdueAlerts: true,
          newLoanAlerts: false,
          birthdayReminders: true,
          documentExpiry: true,
        },
        twoFactorAuth: false,
        sessionTimeout: 30,
        passwordExpiry: 90,
        passwordMinLength: 8,
        passwordRequireUppercase: true,
        passwordRequireNumbers: true,
        passwordRequireSpecial: false,
        loginAttempts: 5,
        ipWhitelist: [],
        maxLoanAmount: 50000000,
        minLoanAmount: 100000,
        maxLoanTerm: 120,
        minLoanTerm: 1,
        defaultInterestRate: 12.5,
        latePaymentFee: 5,
        defaultPenaltyRate: 15,
        autoApprovalLimit: 1000000,
        requireCollateral: false,
        collateralMultiplier: 1.5,
        reminderDaysBefore: 3,
        overdueReminderInterval: 7,
        smsReminderEnabled: true,
        emailReminderEnabled: true,
        reminderCutoffTime: '18:00',
        enableSMS: true,
        enableEmail: true,
        smsProvider: 'africastalking',
        emailProvider: 'smtp',
        apiKey: '',
        webhookUrl: '',
        autoGenerateReports: true,
        reportFrequency: 'monthly',
        reportEmailRecipients: 'admin@caledfinance.com',
        keepReportsFor: 365,
        enableAutoDisbursement: false,
        enableAutoCollection: false,
        taxRate: 0,
        vatEnabled: true,
        vatRate: 16.5,
      }
      
      setSettings(defaultSettings)
      alert('Settings reset to defaults!')
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600">Configure your loan management system</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button 
            onClick={resetToDefaults}
            className="px-4 py-2.5 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-all duration-200"
          >
            Reset to Defaults
          </button>
          <button 
            onClick={saveAllSettings}
            className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200"
          >
            Save All Settings
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="lg:w-64">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-500'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className={activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}>
                  {tab.icon}
                </span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Settings className="mr-2" size={24} />
                General Settings
              </h2>
              
              <div className="space-y-8">
                {/* Company Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <User className="mr-2" size={20} />
                    Company Information
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={settings.companyName}
                        onChange={(e) => setSettings(prev => ({ ...prev, companyName: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Email
                      </label>
                      <input
                        type="email"
                        value={settings.companyEmail}
                        onChange={(e) => setSettings(prev => ({ ...prev, companyEmail: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Phone
                      </label>
                      <input
                        type="tel"
                        value={settings.companyPhone}
                        onChange={(e) => setSettings(prev => ({ ...prev, companyPhone: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Address
                      </label>
                      <textarea
                        value={settings.companyAddress}
                        onChange={(e) => setSettings(prev => ({ ...prev, companyAddress: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={2}
                      />
                    </div>
                  </div>
                </div>

                {/* System Preferences */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Globe className="mr-2" size={20} />
                    System Preferences
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Currency
                      </label>
                      <select
                        value={settings.currency}
                        onChange={(e) => setSettings(prev => ({ ...prev, currency: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="MWK">Malawian Kwacha (MWK)</option>
                        <option value="USD">US Dollar (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                        <option value="GBP">British Pound (GBP)</option>
                        <option value="ZAR">South African Rand (ZAR)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Timezone
                      </label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => setSettings(prev => ({ ...prev, timezone: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="Africa/Blantyre">Africa/Blantyre (GMT+2)</option>
                        <option value="Africa/Lagos">Africa/Lagos (GMT+1)</option>
                        <option value="Africa/Johannesburg">Africa/Johannesburg (GMT+2)</option>
                        <option value="UTC">UTC</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date Format
                      </label>
                      <select
                        value={settings.dateFormat}
                        onChange={(e) => setSettings(prev => ({ ...prev, dateFormat: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Time Format
                      </label>
                      <select
                        value={settings.timeFormat}
                        onChange={(e) => setSettings(prev => ({ ...prev, timeFormat: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="24h">24-hour format</option>
                        <option value="12h">12-hour format</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loan Settings */}
          {activeTab === 'loans' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <CreditCard className="mr-2" size={24} />
                Loan Settings
              </h2>
              
              <div className="space-y-8">
                {/* Loan Amount Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <DollarSign className="mr-2" size={20} />
                    Loan Amount Limits
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Loan Amount
                      </label>
                      <input
                        type="number"
                        value={settings.minLoanAmount}
                        onChange={(e) => handleNumberChange('minLoanAmount', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Maximum Loan Amount
                      </label>
                      <input
                        type="number"
                        value={settings.maxLoanAmount}
                        onChange={(e) => handleNumberChange('maxLoanAmount', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Loan Term Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Calendar className="mr-2" size={20} />
                    Loan Term Settings
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Loan Term (months)
                      </label>
                      <input
                        type="number"
                        value={settings.minLoanTerm}
                        onChange={(e) => handleNumberChange('minLoanTerm', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Maximum Loan Term (months)
                      </label>
                      <input
                        type="number"
                        value={settings.maxLoanTerm}
                        onChange={(e) => handleNumberChange('maxLoanTerm', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Interest & Fees */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Percent className="mr-2" size={20} />
                    Interest & Fees
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Default Interest Rate (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={settings.defaultInterestRate}
                        onChange={(e) => handleNumberChange('defaultInterestRate', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Late Payment Fee (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={settings.latePaymentFee}
                        onChange={(e) => handleNumberChange('latePaymentFee', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Default Penalty Rate (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={settings.defaultPenaltyRate}
                        onChange={(e) => handleNumberChange('defaultPenaltyRate', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Auto-Approval Limit
                      </label>
                      <input
                        type="number"
                        value={settings.autoApprovalLimit}
                        onChange={(e) => handleNumberChange('autoApprovalLimit', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="text-sm text-gray-600 mt-1">Loans below this amount are auto-approved</p>
                    </div>
                  </div>
                </div>

                {/* Collateral Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Shield className="mr-2" size={20} />
                    Collateral Settings
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Require Collateral</p>
                        <p className="text-sm text-gray-600">
                          Require collateral for all loans above a certain amount
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('requireCollateral')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.requireCollateral ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.requireCollateral ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {settings.requireCollateral && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Collateral Value Multiplier
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={settings.collateralMultiplier}
                          onChange={(e) => handleNumberChange('collateralMultiplier', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <p className="text-sm text-gray-600 mt-1">
                          Collateral must be worth at least (loan amount × multiplier)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Reminder Settings */}
          {activeTab === 'reminders' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Bell className="mr-2" size={24} />
                Reminder Settings
              </h2>
              
              <div className="space-y-8">
                {/* Reminder Timing */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Clock className="mr-2" size={20} />
                    Reminder Timing
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Days Before Due Date
                      </label>
                      <input
                        type="number"
                        value={settings.reminderDaysBefore}
                        onChange={(e) => handleNumberChange('reminderDaysBefore', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="0"
                        max="30"
                      />
                      <p className="text-sm text-gray-600 mt-1">Send reminders X days before payment is due</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Overdue Reminder Interval (days)
                      </label>
                      <input
                        type="number"
                        value={settings.overdueReminderInterval}
                        onChange={(e) => handleNumberChange('overdueReminderInterval', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                        max="30"
                      />
                      <p className="text-sm text-gray-600 mt-1">Send reminders every X days for overdue payments</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Daily Cut-off Time
                      </label>
                      <input
                        type="time"
                        value={settings.reminderCutoffTime}
                        onChange={(e) => setSettings(prev => ({ ...prev, reminderCutoffTime: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="text-sm text-gray-600 mt-1">Don't send reminders after this time</p>
                    </div>
                  </div>
                </div>

                {/* Reminder Channels */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Reminder Channels</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">SMS Reminders</p>
                        <p className="text-sm text-gray-600">
                          Send reminders via SMS
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('smsReminderEnabled')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.smsReminderEnabled ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.smsReminderEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Email Reminders</p>
                        <p className="text-sm text-gray-600">
                          Send reminders via Email
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('emailReminderEnabled')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.emailReminderEnabled ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.emailReminderEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reminder Templates */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <FileText className="mr-2" size={20} />
                    Reminder Templates
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        SMS Template (Upcoming)
                      </label>
                      <textarea
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                        defaultValue="Dear {borrower_name}, your loan payment of {amount} for loan {loan_id} is due on {due_date}. Please make payment on time. Thank you, {company_name}"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        SMS Template (Overdue)
                      </label>
                      <textarea
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={3}
                        defaultValue="URGENT: Your loan payment of {amount} for loan {loan_id} is overdue by {days_overdue} days. Please make immediate payment to avoid penalties. {company_name}"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Template (Upcoming)
                      </label>
                      <textarea
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={4}
                        defaultValue="Dear {borrower_name},\n\nThis is a friendly reminder that your loan payment of {amount} for loan {loan_id} is due on {due_date}.\n\nPlease ensure payment is made on time to avoid any late fees.\n\nBest regards,\n{company_name}\n{company_phone}"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Advanced Settings */}
          {activeTab === 'advanced' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <ShieldCheck className="mr-2" size={24} />
                Advanced Settings
              </h2>
              
              <div className="space-y-8">
                {/* Automation Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Automation</h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Auto-Disbursement</p>
                        <p className="text-sm text-gray-600">
                          Automatically disburse approved loans
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('enableAutoDisbursement')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.enableAutoDisbursement ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.enableAutoDisbursement ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Auto-Collection</p>
                        <p className="text-sm text-gray-600">
                          Automatically initiate collection for defaulted loans
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('enableAutoCollection')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.enableAutoCollection ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.enableAutoCollection ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Tax Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Tax Settings</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        VAT Enabled
                      </label>
                      <select
                        value={settings.vatEnabled ? 'yes' : 'no'}
                        onChange={(e) => setSettings(prev => ({ ...prev, vatEnabled: e.target.value === 'yes' }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                    </div>

                    {settings.vatEnabled && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          VAT Rate (%)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={settings.vatRate}
                          onChange={(e) => handleNumberChange('vatRate', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tax Rate (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={settings.taxRate}
                        onChange={(e) => handleNumberChange('taxRate', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* System Maintenance */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">System Maintenance</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Data Retention Period (days)
                      </label>
                      <input
                        type="number"
                        value={settings.keepReportsFor}
                        onChange={(e) => handleNumberChange('keepReportsFor', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="30"
                        max="3650"
                      />
                      <p className="text-sm text-gray-600 mt-1">How long to keep reports and logs</p>
                    </div>

                    <div className="flex space-x-3">
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        Backup Database
                      </button>
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                        Clear Cache
                      </button>
                      <button className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors">
                        System Diagnostics
                      </button>
                    </div>
                  </div>
                </div>

                {/* API Settings */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">API Settings</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Webhook URL
                      </label>
                      <input
                        type="url"
                        value={settings.webhookUrl}
                        onChange={(e) => setSettings(prev => ({ ...prev, webhookUrl: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="https://example.com/webhook"
                      />
                      <p className="text-sm text-gray-600 mt-1">URL to send webhook notifications</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        API Rate Limit (requests/minute)
                      </label>
                      <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option value="60">60 requests/minute</option>
                        <option value="120">120 requests/minute</option>
                        <option value="300">300 requests/minute</option>
                        <option value="unlimited">Unlimited</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}