// components/dashboard/UpcomingRepayments.tsx - UPDATED
'use client'

import { Clock, AlertTriangle, CheckCircle, Bell, MoreVertical, Download, RefreshCw, Calendar, DollarSign, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Repayment {
  loanId: string;
  borrowerName: string;
  amount: number;
  dueDate: string;
  status: string;
  isOverdue: boolean;
  isUpcoming: boolean;
  daysUntilDue: number;
  loanType: string;
  monthlyPayment: number;
  totalPaid: number;
  remainingBalance: number;
  repaymentPercentage: number;
}

const UpcomingRepayments = () => {
  const [repayments, setRepayments] = useState<Repayment[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalDue: 0,
    overdueAmount: 0,
    repaymentRate: 0,
    totalUpcoming: 0,
    totalOverdue: 0
  })

  const fetchRepayments = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/repayments')
      
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`)
      }
      
      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch repayments')
      }
      
      // Transform data from API
      const repaymentsData = result.data?.repayments || []
      const safeRepayments = Array.isArray(repaymentsData) ? repaymentsData : []
      
      // Get upcoming repayments (within next 30 days)
      const upcomingRepayments = safeRepayments.filter((r: any) => r.isUpcoming)
      
      // Sort by due date (soonest first) and take top 5
      const sortedRepayments = [...upcomingRepayments].sort((a: any, b: any) => 
        new Date(a.dueDate || a.nextPaymentDate).getTime() - new Date(b.dueDate || b.nextPaymentDate).getTime()
      ).slice(0, 5).map((r: any) => ({
        loanId: r.loanId,
        borrowerName: r.borrowerName,
        amount: r.monthlyPayment || r.amount,
        dueDate: r.dueDate || r.nextPaymentDate,
        status: r.status,
        isOverdue: r.isOverdue,
        isUpcoming: r.isUpcoming,
        daysUntilDue: r.daysUntilDue,
        loanType: r.loanType,
        monthlyPayment: r.monthlyPayment,
        totalPaid: r.totalPaid,
        remainingBalance: r.remainingBalance || r.runningBalance,
        repaymentPercentage: r.repaymentPercentage
      }))
      
      setRepayments(sortedRepayments)
      
      // Get stats from API response
      const statsData = result.data?.statistics || {}
      setStats({
        totalDue: statsData.totalDue || statsData.totalUpcomingAmount || 0,
        overdueAmount: statsData.overdueAmount || statsData.totalOverdueAmount || 0,
        repaymentRate: statsData.repaymentRate || 0,
        totalUpcoming: statsData.totalUpcoming || statsData.upcomingCount || 0,
        totalOverdue: statsData.totalOverdue || statsData.overdueCount || 0
      })
      
    } catch (error: any) {
      console.error('Failed to fetch repayments:', error)
      setRepayments([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRepayments()
  }, [])

  const handleExportRepayments = () => {
    const csvContent = [
      ['Loan ID', 'Borrower', 'Due Date', 'Amount', 'Status', 'Loan Type', 'Repayment %', 'Remaining Balance'],
      ...repayments.map(r => [
        r.loanId,
        r.borrowerName,
        new Date(r.dueDate).toLocaleDateString(),
        r.amount,
        r.isOverdue ? 'Overdue' : r.isUpcoming ? 'Upcoming' : 'On Schedule',
        r.loanType,
        r.repaymentPercentage,
        r.remainingBalance
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `upcoming_repayments_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const formatDueDate = (dateString: string) => {
    if (!dateString) return 'No due date'
    
    const today = new Date()
    const dueDate = new Date(dateString)
    const diffTime = dueDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Tomorrow'
    if (diffDays < 0) return `${Math.abs(diffDays)} days ago`
    if (diffDays <= 7) return `In ${diffDays} days`
    
    return dueDate.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getStatusIcon = (repayment: Repayment) => {
    if (repayment.isOverdue) {
      return <AlertTriangle className="text-red-500" size={20} />
    } else if (repayment.isUpcoming) {
      return <Clock className="text-amber-500" size={20} />
    } else {
      return <CheckCircle className="text-green-500" size={20} />
    }
  }

  const getStatusColor = (repayment: Repayment) => {
    if (repayment.isOverdue) {
      return 'bg-red-50 text-red-700'
    } else if (repayment.isUpcoming) {
      return 'bg-amber-50 text-amber-700'
    } else {
      return 'bg-green-50 text-green-700'
    }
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
          <p className="text-gray-600 mt-1">Payments due in the next 30 days</p>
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
            disabled={repayments.length === 0}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 disabled:opacity-50"
          >
            <Download size={18} className="text-gray-600" />
            <span className="font-medium text-gray-700">Export</span>
          </button>
          <Link
            href="/repayments"
            className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200"
          >
            <Bell size={18} />
            <span className="font-medium">View All</span>
          </Link>
        </div>
      </div>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600">Upcoming</p>
              <p className="text-2xl font-bold text-blue-700">{stats.totalUpcoming}</p>
            </div>
            <Calendar className="text-blue-600" size={24} />
          </div>
          <p className="text-sm text-blue-700 mt-2">{formatCurrency(stats.totalDue)}</p>
        </div>
        
        <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600">Overdue</p>
              <p className="text-2xl font-bold text-red-700">{stats.totalOverdue}</p>
            </div>
            <AlertTriangle className="text-red-600" size={24} />
          </div>
          <p className="text-sm text-red-700 mt-2">{formatCurrency(stats.overdueAmount)}</p>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600">Total Active</p>
              <p className="text-2xl font-bold text-green-700">{stats.totalUpcoming + stats.totalOverdue}</p>
            </div>
            <TrendingUp className="text-green-600" size={24} />
          </div>
          <p className="text-sm text-green-700 mt-2">Loans with payments due</p>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600">Repayment Rate</p>
              <p className="text-2xl font-bold text-purple-700">{stats.repaymentRate.toFixed(1)}%</p>
            </div>
            <DollarSign className="text-purple-600" size={24} />
          </div>
          <p className="text-sm text-purple-700 mt-2">Of loans have paid</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {repayments.length === 0 ? (
          <div className="text-center py-8 border border-gray-200 rounded-lg bg-gray-50">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <Calendar className="text-gray-400" size={24} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Upcoming Repayments</h3>
            <p className="text-gray-600 mb-4">No payments due in the next 30 days</p>
            <Link
              href="/loans"
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <DollarSign size={18} />
              <span>View Loans</span>
            </Link>
          </div>
        ) : (
          repayments.map((repayment) => (
            <div key={repayment.loanId} className="group flex items-center justify-between p-4 hover:bg-blue-50 rounded-lg transition-all duration-200 border border-gray-100">
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-lg ${getStatusColor(repayment)}`}>
                  {getStatusIcon(repayment)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{repayment.borrowerName}</h3>
                  <div className="flex items-center space-x-3 mt-1">
                    <p className="text-sm text-gray-500">{repayment.loanId}</p>
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                      {repayment.loanType}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatCurrency(repayment.monthlyPayment)} monthly
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="text-xs text-gray-500">
                      Paid: {formatCurrency(repayment.totalPaid)}
                    </div>
                    <div className="text-xs text-red-600">
                      Balance: {formatCurrency(repayment.remainingBalance)}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(repayment.amount)}</p>
                  <p className={`text-sm ${repayment.isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                    Due: {formatDueDate(repayment.dueDate)}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">Progress</span>
                    <span className="text-xs font-bold text-blue-600">{repayment.repaymentPercentage}%</span>
                  </div>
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
              <p className="text-xl font-bold text-gray-900">{formatCurrency(stats.totalDue)}</p>
            </div>
            <div className="h-8 w-px bg-gray-200"></div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Overdue Amount</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(stats.overdueAmount)}</p>
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">Repayment Rate</p>
            <p className="text-2xl font-bold text-emerald-600">
              {stats.repaymentRate.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UpcomingRepayments