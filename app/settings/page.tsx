// app/settings/page.tsx - FINAL MONGODB VERSION
'use client'

import { useState, useEffect } from 'react'
import { 
  Settings, User, Bell, Shield, CreditCard, Database, Users, Key, 
  Globe, Save, X, Mail, Phone, Lock, FileText, BarChart3, 
  Calendar, DollarSign, Percent, Clock, ShieldCheck, RotateCcw,
  RefreshCw, CheckCircle, AlertCircle, Database as DatabaseIcon,
  Upload, Download, HardDrive, Cpu, Server, Network, Zap,
  AlertTriangle, Eye, EyeOff, ChevronRight, Trash2, Plus,
  Save as SaveIcon, X as XIcon, Check, Filter, Layers,
  TrendingUp, CreditCard as CreditCardIcon, Receipt,
  FileCheck, Calculator, Scale, Target, PieChart,
  Wallet, Banknote, Coins, BarChart, TrendingDown, Building, Home, Car, GraduationCap
} from 'lucide-react'
import { settingsService } from '@/lib/services/settingsService'

interface SettingsState {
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
  loan_settings: {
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
  loan_types: Array<{
    loan_type: string;
    interest_rate: number;
    min_amount: number;
    max_amount: number;
    allowed_terms: number[];
    collateral_required: boolean;
    guarantor_required: boolean;
    special_requirements: Record<string, any>;
  }>;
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
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general')
  const [settings, setSettings] = useState<SettingsState | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [newLoanTerm, setNewLoanTerm] = useState('')
  const [editingLoanType, setEditingLoanType] = useState<string | null>(null)

  const tabs = [
    { id: 'general', label: 'General', icon: <Settings size={18} /> },
    { id: 'loans', label: 'Loan Settings', icon: <CreditCard size={18} /> },
    { id: 'loan_types', label: 'Loan Types', icon: <Layers size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
    { id: 'security', label: 'Security', icon: <Shield size={18} /> },
    { id: 'reminders', label: 'Reminders', icon: <Clock size={18} /> },
    { id: 'database', label: 'Database', icon: <DatabaseIcon size={18} /> },
  ]

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const data = await settingsService.getSettings()
      setSettings(data)
    } catch (error) {
      console.error('Error loading settings:', error)
      setMessage({ type: 'error', text: 'Failed to load settings' })
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async () => {
    if (!settings) return
    
    try {
      setSaving(true)
      await settingsService.updateSettings(settings)
      setMessage({ type: 'success', text: 'Settings saved successfully!' })
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000)
    } catch (error) {
      console.error('Error saving settings:', error)
      setMessage({ type: 'error', text: 'Failed to save settings' })
    } finally {
      setSaving(false)
    }
  }

  const resetSettings = async () => {
    if (confirm('Are you sure you want to reset all settings to defaults?')) {
      try {
        const response = await fetch('/api/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset' })
        })
        
        const data = await response.json()
        
        if (data.success) {
          await loadSettings()
          setMessage({ type: 'success', text: 'Settings reset to defaults!' })
        } else {
          setMessage({ type: 'error', text: 'Failed to reset settings' })
        }
      } catch (error) {
        console.error('Error resetting settings:', error)
        setMessage({ type: 'error', text: 'Error resetting settings' })
      }
    }
  }

  const performDatabaseOperation = async (operation: string) => {
    try {
      const response = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setMessage({ type: 'success', text: data.message || 'Operation completed successfully' })
      } else {
        setMessage({ type: 'error', text: data.error || 'Operation failed' })
      }
    } catch (error: any) {
      console.error('Error performing operation:', error)
      setMessage({ type: 'error', text: error.message || 'Operation failed' })
    }
  }

  const updateSetting = (section: keyof SettingsState, field: string, value: any) => {
    if (!settings) return
    
    setSettings(prev => {
      if (!prev) return prev
      
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }
    })
  }

  const updateLoanTypeSetting = (loanType: string, field: string, value: any) => {
    if (!settings) return
    
    setSettings(prev => {
      if (!prev) return prev
      
      const updatedLoanTypes = prev.loan_types.map(type => {
        if (type.loan_type === loanType) {
          return { ...type, [field]: value }
        }
        return type
      })
      
      return {
        ...prev,
        loan_types: updatedLoanTypes
      }
    })
  }

  const addLoanTermOption = () => {
    if (!settings || !newLoanTerm) return
    
    const term = parseInt(newLoanTerm)
    if (isNaN(term) || term < 1 || term > settings.loan_settings.max_loan_term_months) {
      setMessage({ type: 'error', text: `Term must be between 1 and ${settings.loan_settings.max_loan_term_months} months` })
      return
    }
    
    if (!settings.loan_settings.loan_term_options.includes(term)) {
      const updatedOptions = [...settings.loan_settings.loan_term_options, term].sort((a, b) => a - b)
      updateSetting('loan_settings', 'loan_term_options', updatedOptions)
      setNewLoanTerm('')
    }
  }

  const removeLoanTermOption = (term: number) => {
    if (!settings) return
    
    const updatedOptions = settings.loan_settings.loan_term_options.filter(t => t !== term)
    updateSetting('loan_settings', 'loan_term_options', updatedOptions)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-MW', {
      style: 'currency',
      currency: 'MWK',
      minimumFractionDigits: 0
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <p className="text-gray-600">Failed to load settings</p>
          <button
            onClick={loadSettings}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600">Configure your loan management system</p>
        </div>
        
        <div className="flex flex-wrap gap-3 mt-4 lg:mt-0">
          <button 
            onClick={resetSettings}
            className="px-4 py-2.5 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-all duration-200 flex items-center gap-2"
          >
            <RotateCcw size={18} />
            Reset to Defaults
          </button>
          <button 
            onClick={saveSettings}
            disabled={saving}
            className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <RefreshCw className="animate-spin" size={18} />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save All Settings
              </>
            )}
          </button>
        </div>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
            <span>{message.text}</span>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-6">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between w-full px-4 py-3 rounded-lg transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-500'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className={activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}>
                      {tab.icon}
                    </span>
                    <span className="font-medium">{tab.label}</span>
                  </div>
                  <ChevronRight size={16} className={activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'} />
                </button>
              ))}
            </nav>
          </div>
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
                        value={settings.general.company_name}
                        onChange={(e) => updateSetting('general', 'company_name', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Email
                      </label>
                      <input
                        type="email"
                        value={settings.general.company_email}
                        onChange={(e) => updateSetting('general', 'company_email', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Phone
                      </label>
                      <input
                        type="tel"
                        value={settings.general.company_phone}
                        onChange={(e) => updateSetting('general', 'company_phone', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Address
                      </label>
                      <textarea
                        value={settings.general.company_address}
                        onChange={(e) => updateSetting('general', 'company_address', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={2}
                      />
                    </div>
                  </div>
                </div>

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
                        value={settings.general.currency}
                        onChange={(e) => updateSetting('general', 'currency', e.target.value)}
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
                        value={settings.general.timezone}
                        onChange={(e) => updateSetting('general', 'timezone', e.target.value)}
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
                        value={settings.general.date_format}
                        onChange={(e) => updateSetting('general', 'date_format', e.target.value)}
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
                        value={settings.general.time_format}
                        onChange={(e) => updateSetting('general', 'time_format', e.target.value)}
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
                {/* Loan Amount Limits */}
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
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                          MWK
                        </span>
                        <input
                          type="number"
                          value={settings.loan_settings.min_loan_amount}
                          onChange={(e) => updateSetting('loan_settings', 'min_loan_amount', parseInt(e.target.value))}
                          className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          step="10000"
                        />
                      </div>
                      <p className="mt-1 text-sm text-gray-500">Minimum amount borrowers can apply for</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Maximum Loan Amount
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                          MWK
                        </span>
                        <input
                          type="number"
                          value={settings.loan_settings.max_loan_amount}
                          onChange={(e) => updateSetting('loan_settings', 'max_loan_amount', parseInt(e.target.value))}
                          className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          step="100000"
                        />
                      </div>
                      <p className="mt-1 text-sm text-gray-500">Maximum amount borrowers can apply for</p>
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
                        value={settings.loan_settings.default_interest_rate}
                        onChange={(e) => updateSetting('loan_settings', 'default_interest_rate', parseFloat(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="0"
                        max="100"
                      />
                      <p className="mt-1 text-sm text-gray-500">Annual interest rate for loans</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Late Payment Fee (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={settings.loan_settings.late_payment_fee}
                        onChange={(e) => updateSetting('loan_settings', 'late_payment_fee', parseFloat(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="0"
                        max="50"
                      />
                      <p className="mt-1 text-sm text-gray-500">Monthly fee for late payments</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Processing Fee (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={settings.loan_settings.processing_fee_percentage}
                        onChange={(e) => updateSetting('loan_settings', 'processing_fee_percentage', parseFloat(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="0"
                        max="10"
                      />
                      <p className="mt-1 text-sm text-gray-500">One-time fee charged on loan disbursement</p>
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
                        Maximum Loan Term (months)
                      </label>
                      <input
                        type="number"
                        value={settings.loan_settings.max_loan_term_months}
                        onChange={(e) => updateSetting('loan_settings', 'max_loan_term_months', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                        max="360"
                      />
                      <p className="mt-1 text-sm text-gray-500">Maximum repayment period in months</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Allowed Loan Terms
                      </label>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={newLoanTerm}
                            onChange={(e) => setNewLoanTerm(e.target.value)}
                            placeholder="Add loan term (months)"
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            min="1"
                            max={settings.loan_settings.max_loan_term_months}
                          />
                          <button
                            onClick={addLoanTermOption}
                            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            <Plus size={18} />
                          </button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mt-2">
                          {settings.loan_settings.loan_term_options.map((term) => (
                            <div
                              key={term}
                              className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 rounded-lg"
                            >
                              <span className="text-sm">{term} months</span>
                              <button
                                onClick={() => removeLoanTermOption(term)}
                                className="text-gray-500 hover:text-red-600"
                              >
                                <XIcon size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Eligibility Criteria */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Scale className="mr-2" size={20} />
                    Eligibility Criteria
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minimum Monthly Income
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                          MWK
                        </span>
                        <input
                          type="number"
                          value={settings.loan_settings.minimum_monthly_income}
                          onChange={(e) => updateSetting('loan_settings', 'minimum_monthly_income', parseInt(e.target.value))}
                          className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          step="10000"
                        />
                      </div>
                      <p className="mt-1 text-sm text-gray-500">Minimum income required to qualify for loans</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Maximum Debt-to-Income Ratio
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          value={settings.loan_settings.debt_to_income_ratio_limit}
                          onChange={(e) => updateSetting('loan_settings', 'debt_to_income_ratio_limit', parseFloat(e.target.value))}
                          className="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          max="1"
                        />
                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                          %
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-500">Maximum allowed debt-to-income ratio (0.4 = 40%)</p>
                    </div>
                  </div>
                </div>

                {/* Settings Preview */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Eye className="mr-2" size={20} />
                    Settings Preview
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Wallet size={16} className="text-blue-600" />
                        <p className="font-medium text-gray-900">Loan Amount Range</p>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatCurrency(settings.loan_settings.min_loan_amount)} - {formatCurrency(settings.loan_settings.max_loan_amount)}
                      </p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={16} className="text-green-600" />
                        <p className="font-medium text-gray-900">Interest Rate</p>
                      </div>
                      <p className="text-2xl font-bold text-green-600">
                        {settings.loan_settings.default_interest_rate}%
                      </p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Calculator size={16} className="text-purple-600" />
                        <p className="font-medium text-gray-900">Max Loan Term</p>
                      </div>
                      <p className="text-2xl font-bold text-purple-600">
                        {settings.loan_settings.max_loan_term_months} months
                      </p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Banknote size={16} className="text-amber-600" />
                        <p className="font-medium text-gray-900">Min Monthly Income</p>
                      </div>
                      <p className="text-2xl font-bold text-amber-600">
                        {formatCurrency(settings.loan_settings.minimum_monthly_income)}
                      </p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <PieChart size={16} className="text-red-600" />
                        <p className="font-medium text-gray-900">Max DTI Ratio</p>
                      </div>
                      <p className="text-2xl font-bold text-red-600">
                        {(settings.loan_settings.debt_to_income_ratio_limit * 100).toFixed(1)}%
                      </p>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border">
                      <div className="flex items-center gap-2 mb-2">
                        <Receipt size={16} className="text-emerald-600" />
                        <p className="font-medium text-gray-900">Available Terms</p>
                      </div>
                      <p className="text-lg font-bold text-emerald-600">
                        {settings.loan_settings.loan_term_options.join(', ')} months
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loan Types Settings */}
          {activeTab === 'loan_types' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <Layers className="mr-2" size={24} />
                Loan Types Configuration
              </h2>
              
              <div className="space-y-8">
                {settings.loan_types.map((loanType) => (
                  <div key={loanType.loan_type} className="border border-gray-200 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          {loanType.loan_type === 'personal' && <User size={20} className="text-blue-600" />}
                          {loanType.loan_type === 'business' && <Building size={20} className="text-emerald-600" />}
                          {loanType.loan_type === 'mortgage' && <Home size={20} className="text-purple-600" />}
                          {loanType.loan_type === 'auto' && <Car size={20} className="text-amber-600" />}
                          {loanType.loan_type === 'education' && <GraduationCap size={20} className="text-cyan-600" />}
                          {loanType.loan_type === 'group' && <Users size={20} className="text-rose-600" />}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 capitalize">
                            {loanType.loan_type} Loan
                          </h3>
                          <p className="text-sm text-gray-600">
                            Configure specific settings for {loanType.loan_type} loans
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setEditingLoanType(editingLoanType === loanType.loan_type ? null : loanType.loan_type)}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
                      >
                        {editingLoanType === loanType.loan_type ? 'Done' : 'Edit'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Interest Rate (%)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={loanType.interest_rate}
                          onChange={(e) => updateLoanTypeSetting(loanType.loan_type, 'interest_rate', parseFloat(e.target.value))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          disabled={editingLoanType !== loanType.loan_type}
                          min="0"
                          max="100"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Minimum Amount
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                            MWK
                          </span>
                          <input
                            type="number"
                            value={loanType.min_amount}
                            onChange={(e) => updateLoanTypeSetting(loanType.loan_type, 'min_amount', parseInt(e.target.value))}
                            className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            disabled={editingLoanType !== loanType.loan_type}
                            min="0"
                            step="10000"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maximum Amount
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                            MWK
                          </span>
                          <input
                            type="number"
                            value={loanType.max_amount}
                            onChange={(e) => updateLoanTypeSetting(loanType.loan_type, 'max_amount', parseInt(e.target.value))}
                            className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            disabled={editingLoanType !== loanType.loan_type}
                            min="0"
                            step="100000"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Allowed Terms (months)
                        </label>
                        <input
                          type="text"
                          value={loanType.allowed_terms.join(', ')}
                          onChange={(e) => updateLoanTypeSetting(loanType.loan_type, 'allowed_terms', e.target.value.split(',').map(t => parseInt(t.trim())))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          disabled={editingLoanType !== loanType.loan_type}
                          placeholder="12, 24, 36"
                        />
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">Collateral Required</p>
                          <p className="text-sm text-gray-600">Require collateral for this loan type</p>
                        </div>
                        <button
                          onClick={() => updateLoanTypeSetting(loanType.loan_type, 'collateral_required', !loanType.collateral_required)}
                          disabled={editingLoanType !== loanType.loan_type}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                            loanType.collateral_required ? 'bg-blue-600' : 'bg-gray-300'
                          } ${editingLoanType !== loanType.loan_type ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                              loanType.collateral_required ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">Guarantor Required</p>
                          <p className="text-sm text-gray-600">Require guarantor for this loan type</p>
                        </div>
                        <button
                          onClick={() => updateLoanTypeSetting(loanType.loan_type, 'guarantor_required', !loanType.guarantor_required)}
                          disabled={editingLoanType !== loanType.loan_type}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                            loanType.guarantor_required ? 'bg-blue-600' : 'bg-gray-300'
                          } ${editingLoanType !== loanType.loan_type ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                              loanType.guarantor_required ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {loanType.special_requirements && Object.keys(loanType.special_requirements).length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-md font-semibold text-gray-900 mb-3">Special Requirements</h4>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <ul className="space-y-2">
                            {Object.entries(loanType.special_requirements).map(([key, value]) => (
                              <li key={key} className="flex items-center gap-2 text-sm">
                                <FileCheck size={14} className="text-gray-400" />
                                <span className="text-gray-700 capitalize">{key.replace('_', ' ')}:</span>
                                <span className="font-medium">{value ? 'Required' : 'Not Required'}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Summary Card */}
                    <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
                      <div className="flex items-center gap-3 mb-3">
                        <Target size={20} className="text-blue-600" />
                        <h4 className="font-semibold text-gray-900">Loan Type Summary</h4>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Interest</p>
                          <p className="text-xl font-bold text-blue-600">{loanType.interest_rate}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Min Amount</p>
                          <p className="text-xl font-bold text-emerald-600">{formatCurrency(loanType.min_amount)}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Max Amount</p>
                          <p className="text-xl font-bold text-purple-600">{formatCurrency(loanType.max_amount)}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Terms</p>
                          <p className="text-xl font-bold text-amber-600">{loanType.allowed_terms.length} options</p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-center gap-4">
                        <div className="flex items-center gap-2">
                          <Shield size={14} className={loanType.collateral_required ? 'text-green-600' : 'text-gray-400'} />
                          <span className={`text-sm ${loanType.collateral_required ? 'text-green-700 font-medium' : 'text-gray-500'}`}>
                            {loanType.collateral_required ? 'Collateral Required' : 'No Collateral'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User size={14} className={loanType.guarantor_required ? 'text-green-600' : 'text-gray-400'} />
                          <span className={`text-sm ${loanType.guarantor_required ? 'text-green-700 font-medium' : 'text-gray-500'}`}>
                            {loanType.guarantor_required ? 'Guarantor Required' : 'No Guarantor'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Database Settings */}
          {activeTab === 'database' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                <DatabaseIcon className="mr-2" size={24} />
                Database Operations
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <button
                  onClick={() => performDatabaseOperation('backup-database')}
                  className="p-6 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all flex flex-col items-center text-center gap-4"
                >
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Download size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Backup Database</p>
                    <p className="text-sm text-gray-600 mt-1">Create a full database backup</p>
                  </div>
                </button>
                
                <button
                  onClick={() => performDatabaseOperation('optimize-database')}
                  className="p-6 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all flex flex-col items-center text-center gap-4"
                >
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Cpu size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Optimize Database</p>
                    <p className="text-sm text-gray-600 mt-1">Optimize performance and indexes</p>
                  </div>
                </button>
                
                <button
                  onClick={() => performDatabaseOperation('clear-cache')}
                  className="p-6 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all flex flex-col items-center text-center gap-4"
                >
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Server size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Clear Cache</p>
                    <p className="text-sm text-gray-600 mt-1">Clear application cache</p>
                  </div>
                </button>
                
                <button
                  onClick={() => performDatabaseOperation('test-connection')}
                  className="p-6 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all flex flex-col items-center text-center gap-4"
                >
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Network size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Test Connection</p>
                    <p className="text-sm text-gray-600 mt-1">Test database connection</p>
                  </div>
                </button>
                
                <button
                  onClick={() => alert('Export feature coming soon')}
                  className="p-6 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all flex flex-col items-center text-center gap-4"
                >
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Upload size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Export Data</p>
                    <p className="text-sm text-gray-600 mt-1">Export to CSV/Excel format</p>
                  </div>
                </button>
                
                <button
                  onClick={() => alert('Import feature coming soon')}
                  className="p-6 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all flex flex-col items-center text-center gap-4"
                >
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <HardDrive size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Import Data</p>
                    <p className="text-sm text-gray-600 mt-1">Import from Excel/CSV</p>
                  </div>
                </button>
              </div>
              
              <div className="mt-8 p-6 bg-gray-50 rounded-xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Database Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white rounded-lg border">
                    <p className="text-sm text-gray-600">Database Type</p>
                    <p className="font-medium text-gray-900">MongoDB</p>
                  </div>
                  <div className="p-4 bg-white rounded-lg border">
                    <p className="text-sm text-gray-600">Connection Status</p>
                    <p className="font-medium text-green-600">Connected</p>
                  </div>
                  <div className="p-4 bg-white rounded-lg border">
                    <p className="text-sm text-gray-600">Last Backup</p>
                    <p className="font-medium text-gray-900">Not available</p>
                  </div>
                  <div className="p-4 bg-white rounded-lg border">
                    <p className="text-sm text-gray-600">Storage Used</p>
                    <p className="font-medium text-gray-900">Unknown</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Add other tabs similarly... */}
        </div>
      </div>
    </div>
  )
}