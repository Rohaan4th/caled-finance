'use client'

import { Clock, AlertTriangle, CheckCircle, Bell, MoreVertical, Download, RefreshCw } from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import { useState, useEffect } from 'react'

interface Repayment {
  id: string;
  loanId: string;
  borrower: string;
  amount: number;
  dueDate: string;
  status: 'upcoming' | 'due' | 'overdue' | 'paid';
  overdue: boolean;
  installmentNumber: number;
  totalInstallments: number;
  loanType: string;
}

const UpcomingRepayments = () => {
  const [repayments, setRepayments] = useState<Repayment[]>([])
  const [loading, setLoading] = useState(true)
  const [totalDue, setTotalDue] = useState(0)
  const [overdueAmount, setOverdueAmount] = useState(0)
  const [repaymentRate, setRepaymentRate] = useState(0)

  useEffect(() => {
    fetchRepayments()
  }, [])

  const fetchRepayments = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/repayments/upcoming')
      const data = await response.json()
      
      if (data.success) {
        setRepayments(data.data.repayments)
        setTotalDue(data.data.totalDue)
        setOverdueAmount(data.data.overdueAmount)
        setRepaymentRate(data.data.repaymentRate)
      }
    } catch (error) {
      console.error('Failed to fetch repayments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExportRepayments = () => {
    alert('Exporting repayment schedule...')
  }

  const handleSendReminders = async () => {
    try {
      const dueSoon = repayments.filter(r => r.status === 'due' || r.status === 'overdue')
      const response = await fetch('/api/repayments/send-reminders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          repaymentIds: dueSoon.map(r => r.id)
        })
      })
      
      const data = await response.json()
      if (data.success) {
        alert(`Sent reminders to ${dueSoon.length} borrowers`)
      } else {
        alert('Failed to send reminders')
      }
    } catch (error) {
      console.error('Error sending reminders:', error)
      alert('Error sending reminders')
    }
  }

  const formatDueDate = (dateString: string) => {
    const today = new Date()
    const dueDate = new Date(dateString)
    const diffTime = dueDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Tomorrow'
    if (diffDays === -1) return 'Yesterday'
    if (diffDays < 0) return `${Math.abs(diffDays)} days ago`
    if (diffDays <= 7) return `In ${diffDays} days`
    
    return dueDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 w-64 bg-gray-200 rounded mb-8"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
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
            onClick={fetchRepayments}
            className="p-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
            title="Refresh"
          >
            <RefreshCw size={18} className="text-gray-600" />
          </button>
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
        {repayments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No upcoming repayments</p>
          </div>
        ) : (
          repayments.map((repayment) => (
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
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                      {repayment.loanType}
                    </span>
                    <span className="text-xs text-gray-500">
                      Installment {repayment.installmentNumber}/{repayment.totalInstallments}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(repayment.amount)}</p>
                  <p className={`text-sm ${repayment.overdue ? 'text-red-600' : 'text-gray-500'}`}>
                    Due: {formatDueDate(repayment.dueDate)}
                  </p>
                </div>
                
                <button className="opacity-0 group-hover:opacity-100 p-2 hover:bg-gray-100 rounded-lg transition-all">
                  <MoreVertical size={18} className="text-gray-400" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="mt-8 pt-6 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <p className="text-sm text-gray-500">Total Due This Month</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(totalDue)}</p>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Overdue Amount</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(overdueAmount)}</p>
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">Repayment Rate</p>
            <p className="text-2xl font-bold text-emerald-600">
              {repaymentRate.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UpcomingRepayments