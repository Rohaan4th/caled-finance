// app/defaulted/page.tsx
'use client'

import { useState } from 'react'
import { Search, AlertCircle, TrendingDown, Phone, Mail, FileText, Bell } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'

const defaultedLoans = [
  {
    id: 'LN-2024-004',
    borrower: 'Sarah Williams',
    amount: 3000000,
    defaultedAmount: 500000,
    lastPayment: '2023-12-15',
    daysOverdue: 45,
    phone: '+265 123 456 789',
    email: 'sarah@example.com',
    riskLevel: 'high',
    previousContact: '2024-01-05',
  },
  {
    id: 'LN-2023-042',
    borrower: 'James Miller',
    amount: 4500000,
    defaultedAmount: 750000,
    lastPayment: '2023-11-30',
    daysOverdue: 62,
    phone: '+265 987 654 321',
    email: 'james@example.com',
    riskLevel: 'critical',
    previousContact: '2024-01-10',
  },
  {
    id: 'LN-2023-038',
    borrower: 'Maria Garcia',
    amount: 2000000,
    defaultedAmount: 300000,
    lastPayment: '2023-12-28',
    daysOverdue: 33,
    phone: '+265 456 789 012',
    email: 'maria@example.com',
    riskLevel: 'medium',
    previousContact: '2024-01-15',
  },
]

const riskColors: Record<string, string> = {
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
}

export default function DefaultedLoansPage() {
  const [selectedAction, setSelectedAction] = useState<string | null>(null)
  const [contactNote, setContactNote] = useState('')

  const totalDefaulted = defaultedLoans.reduce((sum, loan) => sum + loan.defaultedAmount, 0)

  const handleContact = (type: string, loanId: string, borrower: string) => {
    alert(`Initiating ${type} contact with ${borrower} for loan ${loanId}`)
  }

  const sendReminder = (loanId: string) => {
    alert(`Reminder sent for loan ${loanId}`)
  }

  const escalateCase = (loanId: string) => {
    alert(`Case ${loanId} escalated to collections department`)
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Defaulted Loans</h1>
          <p className="text-gray-600">Manage and recover overdue loan payments</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <div className="px-4 py-2 bg-red-50 border border-red-100 rounded-lg">
            <div className="text-sm text-red-600 font-medium">Total Defaulted: {formatCurrency(totalDefaulted)}</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Defaulted Loans</p>
              <p className="text-2xl font-bold text-gray-900">{defaultedLoans.length}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Amount Defaulted</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(totalDefaulted)}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <TrendingDown className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg. Days Overdue</p>
              <p className="text-2xl font-bold text-orange-600">
                {Math.round(defaultedLoans.reduce((sum, loan) => sum + loan.daysOverdue, 0) / defaultedLoans.length)}
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <AlertCircle className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Critical Cases</p>
              <p className="text-2xl font-bold text-red-600">
                {defaultedLoans.filter(l => l.riskLevel === 'critical').length}
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <Bell className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Defaulted Loans List */}
      <div className="space-y-4">
        {defaultedLoans.map((loan) => (
          <div key={loan.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-gray-900">{loan.id}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${riskColors[loan.riskLevel]}`}>
                          {loan.riskLevel.charAt(0).toUpperCase() + loan.riskLevel.slice(1)} Risk
                        </span>
                      </div>
                      <p className="text-gray-600 mt-1">{loan.borrower}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-red-600">{formatCurrency(loan.defaultedAmount)}</div>
                      <div className="text-sm text-gray-600">Overdue</div>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Original Loan</p>
                      <p className="text-lg font-medium text-gray-900">{formatCurrency(loan.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Days Overdue</p>
                      <p className="text-lg font-medium text-orange-600">{loan.daysOverdue} days</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Last Payment</p>
                      <p className="text-lg font-medium text-gray-900">
                        {format(new Date(loan.lastPayment), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Last Contact</p>
                      <p className="text-lg font-medium text-gray-900">
                        {format(new Date(loan.previousContact), 'MMM dd')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Contact Information</p>
                    <div className="flex flex-wrap gap-3">
                      <div className="flex items-center space-x-2">
                        <Phone size={16} className="text-gray-400" />
                        <span className="text-gray-900">{loan.phone}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Mail size={16} className="text-gray-400" />
                        <span className="text-gray-900">{loan.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                      <button
                        onClick={() => handleContact('call', loan.id, loan.borrower)}
                        className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex-1"
                      >
                        <Phone size={18} />
                        <span>Call Borrower</span>
                      </button>
                      <button
                        onClick={() => handleContact('email', loan.id, loan.borrower)}
                        className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex-1"
                      >
                        <Mail size={18} />
                        <span>Send Email</span>
                      </button>
                      <button
                        onClick={() => sendReminder(loan.id)}
                        className="flex items-center justify-center space-x-2 px-4 py-2.5 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors flex-1"
                      >
                        <Bell size={18} />
                        <span>Send Reminder</span>
                      </button>
                    </div>
                    
                    <div className="mt-4">
                      <textarea
                        value={contactNote}
                        onChange={(e) => setContactNote(e.target.value)}
                        placeholder="Add notes about contact attempt..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={2}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="space-y-2">
                      <button
                        onClick={() => escalateCase(loan.id)}
                        className="w-full px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-center"
                      >
                        Escalate to Collections
                      </button>
                      <button className="w-full px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center">
                        View Payment History
                      </button>
                      <button className="w-full px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center">
                        <FileText size={16} className="inline mr-2" />
                        Generate Notice
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recovery Statistics */}
      <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recovery Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-gray-600 mb-2">Recovery Rate</div>
            <div className="text-3xl font-bold text-green-600">68%</div>
            <div className="text-sm text-gray-600">Average recovery on defaulted loans</div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-2">Average Resolution Time</div>
            <div className="text-3xl font-bold text-blue-600">28 days</div>
            <div className="text-sm text-gray-600">From default to resolution</div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-2">Escalation Rate</div>
            <div className="text-3xl font-bold text-red-600">12%</div>
            <div className="text-sm text-gray-600">Cases escalated to legal</div>
          </div>
        </div>
      </div>
    </div>
  )
}