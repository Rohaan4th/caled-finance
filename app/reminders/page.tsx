// app/reminders/page.tsx
'use client'

import { useState } from 'react'
import { Bell, Clock, Calendar, CheckCircle, AlertCircle, Plus, Filter, MoreVertical, Mail, Phone } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, addDays} from 'date-fns' 

const reminders = [
  {
    id: 'REM-001',
    type: 'repayment_due',
    title: 'Repayment Due Tomorrow',
    description: 'John Doe - Loan LN-2024-001',
    amount: 416667,
    dueDate: addDays(new Date(), 1),
    priority: 'high',
    status: 'pending',
    borrowerPhone: '+265 123 456 789',
    borrowerEmail: 'john@example.com',
  },
  {
    id: 'REM-002',
    type: 'document_expiry',
    title: 'Insurance Expiring',
    description: 'Robert Johnson - Loan LN-2024-003',
    dueDate: addDays(new Date(), 7),
    priority: 'medium',
    status: 'pending',
    documentType: 'Insurance Certificate',
  },
  {
    id: 'REM-003',
    type: 'follow_up',
    title: 'Follow-up Call',
    description: 'Sarah Williams - Overdue repayment',
    dueDate: new Date(),
    priority: 'high',
    status: 'pending',
    borrowerPhone: '+265 789 012 345',
  },
  {
    id: 'REM-004',
    type: 'review',
    title: 'Loan Review Meeting',
    description: 'Monthly portfolio review with team',
    dueDate: addDays(new Date(), 3),
    priority: 'medium',
    status: 'pending',
  },
  {
    id: 'REM-005',
    type: 'birthday',
    title: 'Borrower Birthday',
    description: 'Jane Smith - Send birthday wishes',
    dueDate: addDays(new Date(), 2),
    priority: 'low',
    status: 'pending',
    borrowerEmail: 'jane@example.com',
  },
]

const priorityColors: Record<string, string> = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-blue-100 text-blue-800',
}

const typeColors: Record<string, string> = {
  repayment_due: 'bg-purple-100 text-purple-800',
  document_expiry: 'bg-amber-100 text-amber-800',
  follow_up: 'bg-cyan-100 text-cyan-800',
  review: 'bg-indigo-100 text-indigo-800',
  birthday: 'bg-pink-100 text-pink-800',
}

export default function RemindersPage() {
  const [selectedPriority, setSelectedPriority] = useState('all')
  const [selectedType, setSelectedType] = useState('all')

  const filteredReminders = reminders.filter(reminder => {
    const matchesPriority = selectedPriority === 'all' || reminder.priority === selectedPriority
    const matchesType = selectedType === 'all' || reminder.type === selectedType
    return matchesPriority && matchesType
  })

  const markAsComplete = (reminderId: string) => {
    alert(`Marked reminder ${reminderId} as complete`)
  }

  const snoozeReminder = (reminderId: string, days: number) => {
    alert(`Snoozed reminder ${reminderId} for ${days} days`)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sendNotification = (reminder: any) => {
    if (reminder.borrowerPhone) {
      alert(`Sending SMS to ${reminder.borrowerPhone}`)
    } else if (reminder.borrowerEmail) {
      alert(`Sending email to ${reminder.borrowerEmail}`)
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reminders</h1>
          <p className="text-gray-600">Stay on top of important tasks and deadlines</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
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
              <p className="text-2xl font-bold text-gray-900">{reminders.length}</p>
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
              <p className="text-2xl font-bold text-red-600">
                {reminders.filter(r => r.priority === 'high').length}
              </p>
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
              <p className="text-2xl font-bold text-yellow-600">
                {reminders.filter(r => format(r.dueDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')).length}
              </p>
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
              <p className="text-2xl font-bold text-green-600">
                {reminders.filter(r => r.status === 'completed').length}
              </p>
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
              <option value="repayment_due">Repayment Due</option>
              <option value="document_expiry">Document Expiry</option>
              <option value="follow_up">Follow-up</option>
              <option value="review">Review</option>
              <option value="birthday">Birthday</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
              Clear All Filters
            </button>
          </div>
        </div>
      </div>

      {/* Reminders List */}
      <div className="space-y-4">
        {filteredReminders.map((reminder) => (
          <div key={reminder.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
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
                          {formatCurrency(reminder.amount)}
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
                        Due: {format(reminder.dueDate, 'MMM dd, yyyy')}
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
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col space-y-2 sm:space-y-0 sm:space-x-2 lg:space-x-0 lg:space-y-2">
                  <button
                    onClick={() => markAsComplete(reminder.id)}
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
                      onClick={() => snoozeReminder(reminder.id, 1)}
                      className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                    >
                      Snooze 1 day
                    </button>
                    <button
                      onClick={() => snoozeReminder(reminder.id, 7)}
                      className="px-3 py-1.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                    >
                      Snooze 1 week
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upcoming Calendar */}
      <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Calendar</h2>
        <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
          {Array.from({ length: 7 }).map((_, index) => {
            const date = addDays(new Date(), index)
            const dayReminders = reminders.filter(r => 
              format(r.dueDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
            )
            
            return (
              <div key={index} className={`border rounded-lg p-3 ${
                index === 0 ? 'border-blue-300 bg-blue-50' : 'border-gray-200'
              }`}>
                <div className="text-center">
                  <div className="text-sm text-gray-600">{format(date, 'EEE')}</div>
                  <div className={`text-lg font-bold ${
                    index === 0 ? 'text-blue-600' : 'text-gray-900'
                  }`}>
                    {format(date, 'd')}
                  </div>
                  {dayReminders.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {dayReminders.slice(0, 2).map((reminder, i) => (
                        <div 
                          key={i} 
                          className={`text-xs px-2 py-1 rounded truncate ${
                            reminder.priority === 'high' ? 'bg-red-100 text-red-800' :
                            reminder.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}
                          title={reminder.title}
                        >
                          {reminder.type === 'repayment_due' ? '💰' : '📅'} {reminder.title.split(' ')[0]}
                        </div>
                      ))}
                      {dayReminders.length > 2 && (
                        <div className="text-xs text-gray-500 text-center">
                          +{dayReminders.length - 2} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}