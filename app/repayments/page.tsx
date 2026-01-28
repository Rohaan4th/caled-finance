// app/repayments/page.tsx
'use client'

import { useState } from 'react'
import { Search, Calendar, CheckCircle, Clock, AlertCircle, DollarSign, TrendingUp, Download, MoreVertical } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, addDays, isAfter } from 'date-fns' 

const repayments = [
  {
    id: 'RPM-2024-001',
    loanId: 'LN-2024-001',
    borrower: 'John Doe',
    amount: 416667,
    dueDate: '2024-02-15',
    status: 'paid',
    paidDate: '2024-02-14',
    method: 'Bank Transfer',
    installment: '1/12',
    penalty: 0,
  },
  {
    id: 'RPM-2024-002',
    loanId: 'LN-2024-001',
    borrower: 'John Doe',
    amount: 416667,
    dueDate: '2024-03-15',
    status: 'upcoming',
    paidDate: null,
    method: null,
    installment: '2/12',
    penalty: 0,
  },
  {
    id: 'RPM-2024-003',
    loanId: 'LN-2024-003',
    borrower: 'Robert Johnson',
    amount: 625000,
    dueDate: '2024-01-01',
    status: 'overdue',
    paidDate: null,
    method: null,
    installment: '2/12',
    penalty: 12500,
  },
  {
    id: 'RPM-2024-004',
    loanId: 'LN-2024-003',
    borrower: 'Robert Johnson',
    amount: 625000,
    dueDate: '2024-02-01',
    status: 'due_today',
    paidDate: null,
    method: null,
    installment: '3/12',
    penalty: 0,
  },
  {
    id: 'RPM-2024-005',
    loanId: 'LN-2024-009',
    borrower: 'Michael Chen',
    amount: 291667,
    dueDate: '2024-02-21',
    status: 'upcoming',
    paidDate: null,
    method: null,
    installment: '1/12',
    penalty: 0,
  },
]

const statusConfig: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  paid: {
    color: 'bg-green-100 text-green-800',
    icon: <CheckCircle size={16} className="text-green-600" />,
    label: 'Paid'
  },
  upcoming: {
    color: 'bg-blue-100 text-blue-800',
    icon: <Clock size={16} className="text-blue-600" />,
    label: 'Upcoming'
  },
  due_today: {
    color: 'bg-yellow-100 text-yellow-800',
    icon: <AlertCircle size={16} className="text-yellow-600" />,
    label: 'Due Today'
  },
  overdue: {
    color: 'bg-red-100 text-red-800',
    icon: <AlertCircle size={16} className="text-red-600" />,
    label: 'Overdue'
  },
}

export default function RepaymentsPage() {
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedPeriod, setSelectedPeriod] = useState('this_month')

  const today = new Date()
  const nextWeek = addDays(today, 7)

  const filteredRepayments = repayments.filter(repayment => {
    const matchesStatus = selectedStatus === 'all' || repayment.status === selectedStatus
    
    if (selectedPeriod === 'today') {
      return matchesStatus && repayment.status === 'due_today'
    } else if (selectedPeriod === 'this_week') {
      const dueDate = new Date(repayment.dueDate)
      return matchesStatus && dueDate <= nextWeek && dueDate >= today
    } else if (selectedPeriod === 'overdue') {
      const dueDate = new Date(repayment.dueDate)
      return matchesStatus && isAfter(today, dueDate) && repayment.status !== 'paid'
    }
    
    return matchesStatus
  })

  const totalDue = filteredRepayments
    .filter(r => r.status !== 'paid')
    .reduce((sum, r) => sum + r.amount, 0)
  
  const totalPaid = repayments
    .filter(r => r.status === 'paid')
    .reduce((sum, r) => sum + r.amount, 0)

  const markAsPaid = (repaymentId: string) => {
    alert(`Marked repayment ${repaymentId} as paid`)
  }

  const sendReminder = (repaymentId: string, borrower: string) => {
    alert(`Reminder sent to ${borrower} for repayment ${repaymentId}`)
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Repayments</h1>
          <p className="text-gray-600">Manage and track loan repayments</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200">
            <DollarSign size={18} />
            <span className="font-medium">Record Payment</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Due</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalDue)}</p>
              <p className="text-sm text-gray-600 mt-1">{filteredRepayments.filter(r => r.status !== 'paid').length} repayments</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <DollarSign className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Paid (Month)</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
              <p className="text-sm text-gray-600 mt-1">5 repayments</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overdue Amount</p>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(repayments.filter(r => r.status === 'overdue').reduce((sum, r) => sum + r.amount + r.penalty, 0))}
              </p>
              <p className="text-sm text-gray-600 mt-1">1 repayment</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Collection Rate</p>
              <p className="text-2xl font-bold text-emerald-600">94%</p>
              <p className="text-sm text-gray-600 mt-1">This month</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <TrendingUp className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="search"
              placeholder="Search repayments by loan ID or borrower..."
              className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="upcoming">Upcoming</option>
              <option value="due_today">Due Today</option>
              <option value="overdue">Overdue</option>
            </select>
            
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Periods</option>
              <option value="today">Due Today</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
              <option value="overdue">Overdue</option>
            </select>
            
            <button className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
              <Download size={18} />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Repayments Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Repayment ID</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan/Borrower</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredRepayments.map((repayment) => (
                <tr key={repayment.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{repayment.id}</div>
                    <div className="text-sm text-gray-500">Installment {repayment.installment}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{repayment.loanId}</div>
                    <div className="text-sm text-gray-500">{repayment.borrower}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{formatCurrency(repayment.amount)}</div>
                    {repayment.penalty > 0 && (
                      <div className="text-sm text-red-600">+{formatCurrency(repayment.penalty)} penalty</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} className="text-gray-400" />
                      <span className="text-gray-900">
                        {format(new Date(repayment.dueDate), 'MMM dd, yyyy')}
                      </span>
                    </div>
                    {repayment.paidDate && (
                      <div className="text-sm text-green-600 mt-1">
                        Paid on {format(new Date(repayment.paidDate), 'MMM dd')}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig[repayment.status].color} inline-flex items-center space-x-1`}>
                      {statusConfig[repayment.status].icon}
                      <span>{statusConfig[repayment.status].label}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {repayment.status !== 'paid' && (
                        <>
                          <button
                            onClick={() => markAsPaid(repayment.id)}
                            className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                          >
                            Mark Paid
                          </button>
                          <button
                            onClick={() => sendReminder(repayment.id, repayment.borrower)}
                            className="px-3 py-1.5 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors text-sm"
                          >
                            Remind
                          </button>
                        </>
                      )}
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreVertical size={18} className="text-gray-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Quick Actions */}
        <div className="border-t border-gray-200 bg-gray-50 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">Due Today</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {formatCurrency(repayments.filter(r => r.status === 'due_today').reduce((sum, r) => sum + r.amount, 0))}
                  </p>
                </div>
                <AlertCircle size={24} className="text-yellow-600" />
              </div>
              <button className="w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm">
                Send Bulk Reminders
              </button>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">Overdue</p>
                  <p className="text-2xl font-bold text-red-600">
                    {formatCurrency(repayments.filter(r => r.status === 'overdue').reduce((sum, r) => sum + r.amount + r.penalty, 0))}
                  </p>
                </div>
                <AlertCircle size={24} className="text-red-600" />
              </div>
              <button className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm">
                Escalate Collections
              </button>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">This Week</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(repayments.filter(r => r.status === 'upcoming').reduce((sum, r) => sum + r.amount, 0))}
                  </p>
                </div>
                <Calendar size={24} className="text-blue-600" />
              </div>
              <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                Schedule Calls
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}