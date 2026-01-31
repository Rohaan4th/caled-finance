// app/reminders/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Bell, Calendar, Clock, AlertTriangle, CheckCircle, Phone, Mail, MessageCircle, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, addDays, isAfter } from 'date-fns'

interface Reminder {
  _id: string;
  loanId: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone: string;
  loanAmount: number;
  nextPaymentDate: string;
  lastPaymentDate: string;
  runningBalance: number;
  monthlyPayment: number;
  daysUntilDue: number;
  status: 'active' | 'overdue' | 'upcoming' | 'completed';
  riskLevel: 'low' | 'medium' | 'high';
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedReminders, setSelectedReminders] = useState<string[]>([])

  const fetchReminders = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/reminders')
      const data = await response.json()
      
      if (data.success) {
        setReminders(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch reminders:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReminders()
  }, [])

  const filteredReminders = reminders.filter(reminder => {
    if (filter === 'all') return true
    if (filter === 'overdue') return reminder.status === 'overdue'
    if (filter === 'upcoming') return reminder.status === 'upcoming'
    if (filter === 'high_risk') return reminder.riskLevel === 'high'
    return true
  })

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedReminders(filteredReminders.map(r => r._id))
    } else {
      setSelectedReminders([])
    }
  }

  const handleSelectReminder = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedReminders(prev => [...prev, id])
    } else {
      setSelectedReminders(prev => prev.filter(reminderId => reminderId !== id))
    }
  }

  const handleSendReminders = async () => {
    if (selectedReminders.length === 0) {
      alert('Please select at least one reminder')
      return
    }

    try {
      const selected = filteredReminders.filter(r => selectedReminders.includes(r._id))
      
      // Send WhatsApp messages
      selected.forEach(reminder => {
        const message = `Dear ${reminder.borrowerName},\n\nYour loan payment of ${formatCurrency(reminder.monthlyPayment)} for loan ${reminder.loanId} is due on ${format(new Date(reminder.nextPaymentDate), 'dd/MM/yyyy')}.\n\nPlease make payment to avoid late fees.\n\nBest regards,\nCaled Finance`
        const whatsappUrl = `https://wa.me/${reminder.borrowerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
        window.open(whatsappUrl, '_blank')
      })

      // Mark as sent in database
      await fetch('/api/reminders/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminderIds: selectedReminders })
      })

      alert(`Reminders sent to ${selectedReminders.length} borrower(s)`)
      fetchReminders() // Refresh data
    } catch (error) {
      console.error('Failed to send reminders:', error)
      alert('Failed to send reminders')
    }
  }

  const overdueCount = reminders.filter(r => r.status === 'overdue').length
  const upcomingCount = reminders.filter(r => r.status === 'upcoming').length
  const highRiskCount = reminders.filter(r => r.riskLevel === 'high').length

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment Reminders</h1>
          <p className="text-gray-600">Manage and send payment reminders for active loans</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button
            onClick={fetchReminders}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium">Refresh</span>
          </button>
          {selectedReminders.length > 0 && (
            <button
              onClick={handleSendReminders}
              className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-400 text-white rounded-lg hover:shadow-md transition-all duration-200"
            >
              <Bell size={18} />
              <span className="font-medium">Send Reminders ({selectedReminders.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Loans</p>
              <p className="text-2xl font-bold text-gray-900">{reminders.length}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <Bell className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Upcoming</p>
              <p className="text-2xl font-bold text-yellow-600">{upcomingCount}</p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <Clock className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">High Risk</p>
              <p className="text-2xl font-bold text-orange-600">{highRiskCount}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <AlertTriangle className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedReminders.length === filteredReminders.length && filteredReminders.length > 0}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-sm text-gray-700">Select All</span>
            </label>
            
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="all">All Reminders</option>
              <option value="overdue">Overdue</option>
              <option value="upcoming">Upcoming (Next 7 days)</option>
              <option value="high_risk">High Risk</option>
            </select>
          </div>
          
          <div className="text-sm text-gray-600">
            {filteredReminders.length} reminders found
            {selectedReminders.length > 0 && ` (${selectedReminders.length} selected)`}
          </div>
        </div>
      </div>

      {/* Reminders Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Select
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loan Details
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment Info
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Level
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredReminders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No reminders found
                  </td>
                </tr>
              ) : (
                filteredReminders.map((reminder) => (
                  <tr key={reminder._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedReminders.includes(reminder._id)}
                        onChange={(e) => handleSelectReminder(reminder._id, e.target.checked)}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{reminder.loanId}</div>
                        <div className="text-sm text-gray-900">{reminder.borrowerName}</div>
                        <div className="text-xs text-gray-500 flex items-center space-x-2 mt-1">
                          <Phone size={12} />
                          <span>{reminder.borrowerPhone}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-gray-900">
                          {formatCurrency(reminder.loanAmount)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Monthly: {formatCurrency(reminder.monthlyPayment)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Balance: {formatCurrency(reminder.runningBalance)}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`font-bold ${
                        reminder.status === 'overdue' ? 'text-red-600' :
                        reminder.status === 'upcoming' ? 'text-yellow-600' :
                        'text-gray-900'
                      }`}>
                        {format(new Date(reminder.nextPaymentDate), 'dd/MM/yyyy')}
                      </div>
                      <div className="text-sm text-gray-600">
                        {reminder.daysUntilDue > 0 
                          ? `${reminder.daysUntilDue} days remaining`
                          : `${Math.abs(reminder.daysUntilDue)} days overdue`}
                      </div>
                      {reminder.lastPaymentDate && (
                        <div className="text-xs text-gray-500 mt-1">
                          Last paid: {format(new Date(reminder.lastPaymentDate), 'dd/MM/yyyy')}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        reminder.riskLevel === 'high' 
                          ? 'bg-red-100 text-red-800' 
                          : reminder.riskLevel === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {reminder.riskLevel.charAt(0).toUpperCase() + reminder.riskLevel.slice(1)} Risk
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            const message = `Dear ${reminder.borrowerName},\n\nYour loan payment of ${formatCurrency(reminder.monthlyPayment)} for loan ${reminder.loanId} is due on ${format(new Date(reminder.nextPaymentDate), 'dd/MM/yyyy')}.\n\nPlease make payment to avoid late fees.\n\nBest regards,\nCaled Finance`
                            const whatsappUrl = `https://wa.me/${reminder.borrowerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
                            window.open(whatsappUrl, '_blank')
                          }}
                          className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          title="Send WhatsApp"
                        >
                          <MessageCircle size={18} />
                        </button>
                        <button
                          onClick={() => window.location.href = `mailto:${reminder.borrowerEmail}`}
                          className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          title="Send Email"
                        >
                          <Mail size={18} />
                        </button>
                        <button
                          onClick={() => window.open(`tel:${reminder.borrowerPhone}`)}
                          className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                          title="Call"
                        >
                          <Phone size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedReminders.length > 0 && (
        <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-emerald-800">
                {selectedReminders.length} reminder(s) selected
              </p>
              <p className="text-sm text-emerald-700">
                Send bulk reminders via WhatsApp, Email, or SMS
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleSendReminders}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <MessageCircle size={18} />
                <span>Send WhatsApp</span>
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                <Mail size={18} />
                <span>Send Email</span>
              </button>
              <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center space-x-2">
                <Phone size={18} />
                <span>Send SMS</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}