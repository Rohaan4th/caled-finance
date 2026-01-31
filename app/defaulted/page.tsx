// app/defaulted/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Search, AlertCircle, TrendingDown, Phone, Mail, FileText, Bell, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'

interface DefaultedLoan {
  _id: string;
  loanId: string;
  borrowerName: string;
  loanAmount: number;
  defaultedAmount: number;
  lastPaymentDate: string;
  daysOverdue: number;
  borrowerPhone: string;
  borrowerEmail: string;
  riskLevel: 'medium' | 'high' | 'critical';
  lastContactDate: string;
  principalBalance: number;
  interestAccrued: number;
}

const riskColors: Record<string, string> = {
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
}

export default function DefaultedLoansPage() {
  const [defaultedLoans, setDefaultedLoans] = useState<DefaultedLoan[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalDefaulted: 0,
    totalAmountDefaulted: 0,
    avgDaysOverdue: 0,
    criticalCases: 0
  })
  const [selectedAction, setSelectedAction] = useState<string | null>(null)
  const [contactNote, setContactNote] = useState('')

  const fetchDefaultedLoans = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/loans/defaulted')
      const data = await response.json()
      
      if (data.success) {
        setDefaultedLoans(data.data.loans)
        setStats(data.data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch defaulted loans:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDefaultedLoans()
  }, [])

  const handleContact = async (type: string, loanId: string, borrower: string, phone?: string, email?: string) => {
    try {
      const response = await fetch('/api/loans/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          loanId,
          contactType: type,
          borrowerPhone: phone,
          borrowerEmail: email
        })
      })
      
      const data = await response.json()
      if (data.success) {
        alert(`Successfully initiated ${type} contact with ${borrower}`)
        // Update last contact date
        fetchDefaultedLoans()
      } else {
        alert(`Failed to contact ${borrower}`)
      }
    } catch (error) {
      alert(`Error: ${error}`)
    }
  }

  const sendReminder = async (loanId: string) => {
    try {
      const response = await fetch('/api/loans/send-reminder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ loanId })
      })
      
      const data = await response.json()
      if (data.success) {
        alert(`Reminder sent for loan ${loanId}`)
      } else {
        alert('Failed to send reminder')
      }
    } catch (error) {
      console.error('Error sending reminder:', error)
      alert('Error sending reminder')
    }
  }

  const escalateCase = async (loanId: string) => {
    try {
      const response = await fetch('/api/loans/escalate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ loanId })
      })
      
      const data = await response.json()
      if (data.success) {
        alert(`Case ${loanId} escalated to collections department`)
      } else {
        alert('Failed to escalate case')
      }
    } catch (error) {
      console.error('Error escalating case:', error)
      alert('Error escalating case')
    }
  }

  const saveContactNote = async (loanId: string) => {
    if (!contactNote.trim()) return
    
    try {
      const response = await fetch('/api/loans/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          loanId, 
          note: contactNote,
          noteType: 'contact_attempt' 
        })
      })
      
      const data = await response.json()
      if (data.success) {
        alert('Note saved successfully')
        setContactNote('')
      }
    } catch (error) {
      console.error('Error saving note:', error)
      alert('Error saving note')
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Defaulted Loans</h1>
          <p className="text-gray-600">Manage and recover overdue loan payments</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <button
            onClick={fetchDefaultedLoans}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium">Refresh</span>
          </button>
          <div className="px-4 py-2 bg-red-50 border border-red-100 rounded-lg">
            <div className="text-sm text-red-600 font-medium">Total Defaulted: {formatCurrency(stats.totalAmountDefaulted)}</div>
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
              <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.totalAmountDefaulted)}</p>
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
                {Math.round(stats.avgDaysOverdue)}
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
              <p className="text-2xl font-bold text-red-600">{stats.criticalCases}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <Bell className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <RefreshCw className="animate-spin text-red-600" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading defaulted loans...</h3>
        </div>
      ) : (
        <>
          {/* Defaulted Loans List */}
          <div className="space-y-4">
            {defaultedLoans.map((loan) => (
              <div key={loan._id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-semibold text-gray-900">{loan.loanId}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${riskColors[loan.riskLevel]}`}>
                              {loan.riskLevel.charAt(0).toUpperCase() + loan.riskLevel.slice(1)} Risk
                            </span>
                          </div>
                          <p className="text-gray-600 mt-1">{loan.borrowerName}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-red-600">{formatCurrency(loan.defaultedAmount)}</div>
                          <div className="text-sm text-gray-600">Overdue</div>
                        </div>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Original Loan</p>
                          <p className="text-lg font-medium text-gray-900">{formatCurrency(loan.loanAmount)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Days Overdue</p>
                          <p className="text-lg font-medium text-orange-600">{loan.daysOverdue} days</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Last Payment</p>
                          <p className="text-lg font-medium text-gray-900">
                            {format(new Date(loan.lastPaymentDate), 'MMM dd, yyyy')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Last Contact</p>
                          <p className="text-lg font-medium text-gray-900">
                            {format(new Date(loan.lastContactDate), 'MMM dd')}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 mb-2">Contact Information</p>
                        <div className="flex flex-wrap gap-3">
                          <div className="flex items-center space-x-2">
                            <Phone size={16} className="text-gray-400" />
                            <span className="text-gray-900">{loan.borrowerPhone}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Mail size={16} className="text-gray-400" />
                            <span className="text-gray-900">{loan.borrowerEmail}</span>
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
                            onClick={() => handleContact('call', loan._id, loan.borrowerName, loan.borrowerPhone)}
                            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex-1"
                          >
                            <Phone size={18} />
                            <span>Call Borrower</span>
                          </button>
                          <button
                            onClick={() => handleContact('email', loan._id, loan.borrowerName, undefined, loan.borrowerEmail)}
                            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex-1"
                          >
                            <Mail size={18} />
                            <span>Send Email</span>
                          </button>
                          <button
                            onClick={() => sendReminder(loan._id)}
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
                          <div className="mt-2 flex justify-end">
                            <button
                              onClick={() => saveContactNote(loan._id)}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                            >
                              Save Note
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <div className="space-y-2">
                          <button
                            onClick={() => escalateCase(loan._id)}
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
          {defaultedLoans.length > 0 && (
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
          )}
        </>
      )}
    </div>
  )
}