// app/reminders/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Bell, Clock, Calendar, CheckCircle, AlertCircle, Plus, Filter, MoreVertical, Mail, Phone, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, addDays } from 'date-fns'

interface Reminder {
  _id: string;
  loanId: string;
  type: 'maturity' | 'payment_due' | 'document_expiry' | 'follow_up' | 'review' | 'birthday';
  title: string;
  description: string;
  amount?: number;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'completed';
  borrowerPhone?: string;
  borrowerEmail?: string;
  borrowerName: string;
  remainingMonths: number;
  principalBalance: number;
  documentType?: string;
  note?: string;
}

const priorityColors: Record<string, string> = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-blue-100 text-blue-800',
}

const typeColors: Record<string, string> = {
  maturity: 'bg-purple-100 text-purple-800',
  payment_due: 'bg-amber-100 text-amber-800',
  document_expiry: 'bg-cyan-100 text-cyan-800',
  follow_up: 'bg-indigo-100 text-indigo-800',
  review: 'bg-gray-100 text-gray-800',
  birthday: 'bg-pink-100 text-pink-800',
}

export default function RemindersPage() {
  const [selectedPriority, setSelectedPriority] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalReminders: 0,
    highPriority: 0,
    dueToday: 0,
    completed: 0
  })

  const fetchReminders = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/reminders/loans')
      const data = await response.json()
      
      if (data.success) {
        // Transform API data to match our interface
        const transformedReminders = data.data.reminders.map((reminder: any) => ({
          _id: reminder.id,
          loanId: reminder.loanId,
          type: 'maturity' as const,
          title: `Loan Maturity in ${reminder.remainingMonths} months`,
          description: `${reminder.borrowerName} - ${reminder.loanId}`,
          amount: reminder.principalBalance,
          dueDate: reminder.maturityDate,
          priority: reminder.riskLevel === 'high' ? 'high' : reminder.riskLevel === 'medium' ? 'medium' : 'low',
          status: 'pending' as const,
          borrowerPhone: reminder.borrowerPhone,
          borrowerEmail: reminder.borrowerEmail,
          borrowerName: reminder.borrowerName,
          remainingMonths: reminder.remainingMonths,
          principalBalance: reminder.principalBalance
        }))
        
        setReminders(transformedReminders)
        setStats({
          totalReminders: data.data.totalCount,
          highPriority: data.data.criticalCount,
          dueToday: transformedReminders.filter((r: Reminder) => 
            format(new Date(r.dueDate), 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')
          ).length,
          completed: 0
        })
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
    const matchesPriority = selectedPriority === 'all' || reminder.priority === selectedPriority
    const matchesType = selectedType === 'all' || reminder.type === selectedType
    return matchesPriority && matchesType
  })

  const markAsComplete = async (reminderId: string) => {
    try {
      const response = await fetch('/api/reminders/mark-complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reminderId })
      })
      
      const data = await response.json()
      if (data.success) {
        alert(`Marked reminder as complete`)
        fetchReminders() // Refresh the list
      }
    } catch (error) {
      alert('Failed to mark as complete')
    }
  }

  const snoozeReminder = (reminderId: string, days: number) => {
    alert(`Snoozed reminder for ${days} days`)
    // You would update the dueDate in your database here
  }

  const sendNotification = async (reminder: Reminder) => {
    try {
      const response = await fetch('/api/reminders/notify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reminderId: reminder._id,
          contactType: reminder.borrowerPhone ? 'sms' : 'email',
          borrowerPhone: reminder.borrowerPhone,
          borrowerEmail: reminder.borrowerEmail,
          message: `Reminder: Your loan ${reminder.loanId} will mature in ${reminder.remainingMonths} months. Please plan accordingly.`
        })
      })
      
      const data = await response.json()
      if (data.success) {
        alert(`Notification sent to ${reminder.borrowerName}`)
      } else {
        alert('Failed to send notification')
      }
    } catch (error) {
      alert('Error sending notification')
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reminders</h1>
          <p className="text-gray-600">Loans maturing in 3-9 months</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button
            onClick={fetchReminders}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium">Refresh</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200">
            <Plus size={18} />
            <span className="font-medium">New Reminder</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Reminders</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalReminders}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Bell className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">High Priority</p>
              <p className="text-2xl font-bold text-red-600">{stats.highPriority}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Due Today</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.dueToday}</p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <Clock className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="text-green-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter size={18} className="text-gray-400" />
              <span className="text-sm text-gray-600">Filter by:</span>
            </div>
            
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Types</option>
              <option value="maturity">Loan Maturity</option>
              <option value="payment_due">Payment Due</option>
              <option value="document_expiry">Document Expiry</option>
              <option value="follow_up">Follow-up</option>
              <option value="review">Review</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => {
                setSelectedPriority('all')
                setSelectedType('all')
              }}
              className="px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200"
            >
              Clear All Filters
            </button>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
            <RefreshCw className="animate-spin text-blue-600" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading reminders...</h3>
        </div>
      ) : (
        <>
          {/* Reminders List */}
          <div className="space-y-4">
            {filteredReminders.map((reminder) => (
              <div key={reminder._id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between space-y-4 lg:space-y-0">
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{reminder.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[reminder.priority]}`}>
                              {reminder.priority.charAt(0).toUpperCase() + reminder.priority.slice(1)}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[reminder.type]}`}>
                              {reminder.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </span>
                          </div>
                          <p className="text-gray-600">{reminder.description}</p>
                          {reminder.amount && (
                            <p className="text-lg font-bold text-gray-900 mt-2">
                              Balance: {formatCurrency(reminder.amount)}
                            </p>
                          )}
                        </div>
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <MoreVertical size={20} className="text-gray-600" />
                        </button>
                      </div>
                      
                      <div className="mt-4 flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                          <Calendar size={16} className="text-gray-400" />
                          <span className="text-gray-900">
                            Matures: {format(new Date(reminder.dueDate), 'MMM dd, yyyy')}
                          </span>
                        </div>
                        
                        {reminder.borrowerPhone && (
                          <div className="flex items-center space-x-2">
                            <Phone size={16} className="text-gray-400" />
                            <span className="text-gray-600">{reminder.borrowerPhone}</span>
                          </div>
                        )}
                        
                        {reminder.borrowerEmail && (
                          <div className="flex items-center space-x-2">
                            <Mail size={16} className="text-gray-400" />
                            <span className="text-gray-600">{reminder.borrowerEmail}</span>
                          </div>
                        )}
                        
                        <div className="text-sm text-gray-500">
                          {reminder.remainingMonths} months remaining
                        </div>
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row lg:flex-col space-y-2 sm:space-y-0 sm:space-x-2 lg:space-x-0 lg:space-y-2">
                      <button
                        onClick={() => markAsComplete(reminder._id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Mark Complete
                      </button>
                      <button
                        onClick={() => sendNotification(reminder)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Send Notification
                      </button>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => snoozeReminder(reminder._id, 30)}
                          className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                        >
                          Snooze 30 days
                        </button>
                        <button
                          onClick={() => snoozeReminder(reminder._id, 90)}
                          className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                        >
                          Snooze 3 months
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Empty State */}
          {filteredReminders.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
                <Bell size={24} className="text-blue-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming reminders</h3>
              <p className="text-gray-600">No loans are maturing in the next 3-9 months</p>
            </div>
          )}
        </>
      )}

      {/* Upcoming Calendar */}
      {filteredReminders.length > 0 && (
        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Maturity Timeline</h2>
          <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
            {Array.from({ length: 9 }).map((_, index) => {
              const monthsFromNow = index + 1;
              const monthReminders = reminders.filter(r => 
                r.remainingMonths === monthsFromNow
              )
              
              return (
                <div key={index} className={`border rounded-lg p-3 ${
                  monthsFromNow <= 3 ? 'border-red-300 bg-red-50' : 
                  monthsFromNow <= 6 ? 'border-yellow-300 bg-yellow-50' : 
                  'border-green-300 bg-green-50'
                }`}>
                  <div className="text-center">
                    <div className="text-sm text-gray-600">Month</div>
                    <div className={`text-lg font-bold ${
                      monthsFromNow <= 3 ? 'text-red-600' : 
                      monthsFromNow <= 6 ? 'text-yellow-600' : 
                      'text-green-600'
                    }`}>
                      +{monthsFromNow}
                    </div>
                    {monthReminders.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {monthReminders.slice(0, 2).map((reminder, i) => (
                          <div 
                            key={i} 
                            className={`text-xs px-2 py-1 rounded truncate ${
                              reminder.priority === 'high' ? 'bg-red-100 text-red-800' :
                              reminder.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}
                            title={reminder.borrowerName}
                          >
                            💰 {reminder.borrowerName.split(' ')[0]}
                          </div>
                        ))}
                        {monthReminders.length > 2 && (
                          <div className="text-xs text-gray-500 text-center">
                            +{monthReminders.length - 2} more
                          </div>
                        )}
                      </div>
                    )}
                    <div className="text-xs text-gray-500 mt-2">
                      {monthReminders.length} loan{monthReminders.length !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}