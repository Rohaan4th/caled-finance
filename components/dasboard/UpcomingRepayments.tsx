'use client'

import { Clock, AlertTriangle, CheckCircle, Bell, MoreVertical, Download } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'

const UpcomingRepayments = () => {
  const repayments = [
    { 
      id: 'RP-001', 
      borrower: 'John Smith', 
      loanId: 'LN-2024-0012', 
      amount: 125000,
      dueDate: 'Tomorrow', 
      status: 'upcoming',
      overdue: false
    },
    { 
      id: 'RP-002', 
      borrower: 'Tech Solutions Inc.', 
      loanId: 'LN-2024-0011', 
      amount: 520000,
      dueDate: 'Jun 5, 2024', 
      status: 'upcoming',
      overdue: false
    },
    { 
      id: 'RP-003', 
      borrower: 'Sarah Johnson', 
      loanId: 'LN-2024-0010', 
      amount: 185000,
      dueDate: 'Today', 
      status: 'due',
      overdue: false
    },
    { 
      id: 'RP-004', 
      borrower: 'Michael Brown', 
      loanId: 'LN-2024-0005', 
      amount: 75000,
      dueDate: 'May 20, 2024', 
      status: 'overdue',
      overdue: true
    },
    { 
      id: 'RP-005', 
      borrower: 'Emma Wilson', 
      loanId: 'LN-2024-0008', 
      amount: 95000,
      dueDate: 'Jun 10, 2024', 
      status: 'upcoming',
      overdue: false
    },
  ]

  const handleExportRepayments = () => {
    alert('Exporting repayment schedule...')
  }

  const handleSendReminders = () => {
    const dueSoon = repayments.filter(r => r.status === 'due' || r.status === 'overdue')
    alert(`Sending reminders to ${dueSoon.length} borrowers...`)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Upcoming Repayments</h2>
          <p className="text-gray-600 mt-1">Track repayments and send reminders</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleExportRepayments}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <Download size={18} className="text-gray-600" />
            <span className="font-medium text-gray-700">Export</span>
          </button>
          <button 
            onClick={handleSendReminders}
            className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200"
          >
            <Bell size={18} />
            <span className="font-medium">Send Reminders</span>
          </button>
        </div>
      </div>
      
      <div className="space-y-4">
        {repayments.map((repayment) => (
          <div key={repayment.id} className="group flex items-center justify-between p-4 hover:bg-blue-50 rounded-lg transition-all duration-200">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-lg ${
                repayment.status === 'overdue' ? 'bg-red-50' :
                repayment.status === 'due' ? 'bg-amber-50' :
                'bg-blue-50'
              }`}>
                {repayment.status === 'overdue' ? <AlertTriangle className="text-red-500" size={20} /> :
                 repayment.status === 'due' ? <Clock className="text-amber-500" size={20} /> :
                 <CheckCircle className="text-blue-500" size={20} />}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{repayment.borrower}</h3>
                <div className="flex items-center space-x-3 mt-1">
                  <p className="text-sm text-gray-500">{repayment.loanId}</p>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    repayment.status === 'overdue' ? 'bg-red-100 text-red-700' :
                    repayment.status === 'due' ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {repayment.status.charAt(0).toUpperCase() + repayment.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900">{formatCurrency(repayment.amount)}</p>
                <p className={`text-sm ${repayment.overdue ? 'text-red-600' : 'text-gray-500'}`}>
                  Due: {repayment.dueDate}
                </p>
              </div>
              
              <button className="opacity-0 group-hover:opacity-100 p-2 hover:bg-gray-100 rounded-lg transition-all">
                <MoreVertical size={18} className="text-gray-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Summary Footer */}
      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <p className="text-sm text-gray-500">Total Due This Month</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(42850000)}</p>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Overdue Amount</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(3250000)}</p>
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">Repayment Rate</p>
            <p className="text-2xl font-bold text-emerald-600">
              98.2%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UpcomingRepayments