// app/settings/page.tsx
'use client'

import { useState } from 'react'
import { Settings, User, Bell, Shield, CreditCard, Database, Users, Key, Globe, Save, X } from 'lucide-react'

interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  repaymentReminders: boolean;
  overdueAlerts: boolean;
  newLoanAlerts: boolean;
}

interface SettingsState {
  companyName: string;
  currency: string;
  timezone: string;
  dateFormat: string;
  notifications: NotificationSettings;
  twoFactorAuth: boolean;
  sessionTimeout: number;
  passwordExpiry: number;
  maxLoanAmount: number;
  minLoanAmount: number;
  maxLoanTerm: number;
  minLoanTerm: number;
  defaultInterestRate: number;
  enableSMS: boolean;
  enableEmail: boolean;
  apiKey: string;
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general')
  const [settings, setSettings] = useState<SettingsState>({
    // General Settings
    companyName: 'Caled Finance',
    currency: 'MWK',
    timezone: 'Africa/Blantyre',
    dateFormat: 'DD/MM/YYYY',
    
    // User Settings
    notifications: {
      email: true,
      sms: true,
      push: true,
      repaymentReminders: true,
      overdueAlerts: true,
      newLoanAlerts: false,
    },
    
    // Security
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    
    // Loan Settings
    maxLoanAmount: 50000000,
    minLoanAmount: 100000,
    maxLoanTerm: 120,
    minLoanTerm: 1,
    defaultInterestRate: 12.5,
    
    // Integration Settings
    enableSMS: true,
    enableEmail: true,
    apiKey: '',
  })

  const [editing, setEditing] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  const tabs = [
    { id: 'general', label: 'General', icon: <Settings size={18} /> },
    { id: 'user', label: 'User Settings', icon: <User size={18} /> },
    { id: 'security', label: 'Security', icon: <Shield size={18} /> },
    { id: 'loans', label: 'Loan Settings', icon: <CreditCard size={18} /> },
    { id: 'integrations', label: 'Integrations', icon: <Database size={18} /> },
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
              ...parent,
              [path[1]]: editValue
            }
          }
        }
        return prev
      })
    }
    setEditing(null)
  }

  const handleCancel = () => {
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
          const typedParent = parent as NotificationSettings
          return {
            ...prev,
            [parentKey]: {
              ...typedParent,
              [path[1]]: !typedParent[path[1] as keyof NotificationSettings]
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
            const typedParent = parent as NotificationSettings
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

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Configure your loan management system</p>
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
              <h2 className="text-xl font-bold text-gray-900 mb-6">General Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  {editing === 'companyName' ? (
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <button
                        onClick={() => handleSave('companyName')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <Save size={18} />
                      </button>
                      <button
                        onClick={handleCancel}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-900">{settings.companyName}</span>
                      <button
                        onClick={() => handleEdit('companyName', settings.companyName)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </div>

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
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York (GMT-5)</option>
                      <option value="Europe/London">Europe/London (GMT+0)</option>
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
                </div>
              </div>
            </div>
          )}

          {/* User Settings */}
          {activeTab === 'user' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">User Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Bell className="mr-2" size={20} />
                    Notification Preferences
                  </h3>
                  
                  <div className="space-y-4">
                    {Object.entries(settings.notifications).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                          </p>
                          <p className="text-sm text-gray-600">
                            Receive {key.replace(/([A-Z])/g, ' $1').toLowerCase()} notifications
                          </p>
                        </div>
                        <button
                          onClick={() => handleToggle(`notifications.${key}`)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                            value ? 'bg-blue-600' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                              value ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Security Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Shield className="mr-2" size={20} />
                    Authentication
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Two-Factor Authentication</p>
                        <p className="text-sm text-gray-600">
                          Add an extra layer of security to your account
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('twoFactorAuth')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.twoFactorAuth ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.twoFactorAuth ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Session Timeout (minutes)
                      </label>
                      <input
                        type="number"
                        value={settings.sessionTimeout}
                        onChange={(e) => handleNumberChange('sessionTimeout', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                        max="240"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password Expiry (days)
                      </label>
                      <input
                        type="number"
                        value={settings.passwordExpiry}
                        onChange={(e) => handleNumberChange('passwordExpiry', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        min="1"
                        max="365"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Key className="mr-2" size={20} />
                    API Keys
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        API Key
                      </label>
                      <div className="flex space-x-2">
                        <input
                          type="password"
                          value={settings.apiKey}
                          onChange={(e) => setSettings(prev => ({ ...prev, apiKey: e.target.value }))}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter your API key"
                        />
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          Generate New
                        </button>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        Used for third-party integrations
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Loan Settings */}
          {activeTab === 'loans' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Loan Settings</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    Maximum Loan Term (months)
                  </label>
                  <input
                    type="number"
                    value={settings.maxLoanTerm}
                    onChange={(e) => handleNumberChange('maxLoanTerm', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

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
              </div>
            </div>
          )}

          {/* Integrations */}
          {activeTab === 'integrations' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Integrations</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Globe className="mr-2" size={20} />
                    Communication Services
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">SMS Notifications</p>
                        <p className="text-sm text-gray-600">
                          Enable SMS notifications for repayments and reminders
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('enableSMS')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.enableSMS ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.enableSMS ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">Email Notifications</p>
                        <p className="text-sm text-gray-600">
                          Enable email notifications and marketing
                        </p>
                      </div>
                      <button
                        onClick={() => handleToggle('enableEmail')}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                          settings.enableEmail ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            settings.enableEmail ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Third-Party Services</h3>
                  <div className="space-y-4">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Credit Bureau Integration</p>
                          <p className="text-sm text-gray-600">
                            Connect to credit bureaus for credit checks
                          </p>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          Configure
                        </button>
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">Payment Gateway</p>
                          <p className="text-sm text-gray-600">
                            Configure payment processing services
                          </p>
                        </div>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                          Configure
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Team Settings */}
          {activeTab === 'team' && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Team Management</h2>
              
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Team Members</h3>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Invite Member
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      { name: 'John Doe', role: 'Admin', email: 'john@caled.com', status: 'Active' },
                      { name: 'Jane Smith', role: 'Loan Officer', email: 'jane@caled.com', status: 'Active' },
                      { name: 'Robert Johnson', role: 'Collections', email: 'robert@caled.com', status: 'Pending' },
                    ].map((member, index) => (
                      <div key={index} className="flex items-center justify-between border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{member.name}</p>
                            <p className="text-sm text-gray-600">{member.email}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            member.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {member.status}
                          </span>
                          <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                            {member.role}
                          </span>
                          <button className="text-gray-400 hover:text-gray-600">
                            <Users size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Role Permissions</h3>
                  
                  <div className="space-y-4">
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium text-gray-900">Admin</p>
                          <p className="text-sm text-gray-600">Full system access and management</p>
                        </div>
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                          Edit Permissions
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['All Loans', 'All Reports', 'User Management', 'System Settings'].map((permission) => (
                          <span key={permission} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            {permission}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium text-gray-900">Loan Officer</p>
                          <p className="text-sm text-gray-600">Loan processing and management</p>
                        </div>
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                          Edit Permissions
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['Create Loans', 'View Loans', 'Approve Loans', 'Borrower Management'].map((permission) => (
                          <span key={permission} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            {permission}
                          </span>
                        ))}
                      </div>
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