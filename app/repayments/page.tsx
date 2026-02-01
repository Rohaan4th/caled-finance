// app/repayments/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { DollarSign, Calendar, CheckCircle, AlertCircle, Clock, TrendingUp, RefreshCw, Search, Filter, Phone, Mail, MessageCircle, Eye, FileText, Download, Plus, User, ChevronDown } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, addDays, isBefore, differenceInDays } from 'date-fns'

interface ActiveLoan {
  _id: string;
  loanId: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone: string;
  loanAmount: number;
  loanType: string;
  status: string;
  runningBalance: number;
  totalPaid: number;
  lastPaymentDate?: string;
  nextPaymentDate?: string;
  monthlyPayment: number;
  expectedAmount: number;
  nextInstallment: number;
  isOverdue: boolean;
  daysOverdue: number;
  remainingInstallments: number;
  lastPaymentAmount: number;
  loanTerm: number;
}

interface Statistics {
  totalActiveLoans: number;
  totalExpectedThisMonth: number;
  overdueLoans: number;
  overdueAmount: number;
  totalPaidLast30Days: number;
  paymentCountLast30Days: number;
  repaymentRate: number;
}

interface PaymentHistory {
  _id: string;
  date: string;
  amount: number;
  status: string;
  paymentMethod?: string;
  notes?: string;
}

export default function RepaymentsPage() {
  const [activeLoans, setActiveLoans] = useState<ActiveLoan[]>([])
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [statistics, setStatistics] = useState<Statistics>({
    totalActiveLoans: 0,
    totalExpectedThisMonth: 0,
    overdueLoans: 0,
    overdueAmount: 0,
    totalPaidLast30Days: 0,
    paymentCountLast30Days: 0,
    repaymentRate: 0
  })
  
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false)
  const [showPaymentHistoryModal, setShowPaymentHistoryModal] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<ActiveLoan | null>(null)
  const [recordPaymentLoading, setRecordPaymentLoading] = useState(false)
  
  const [paymentData, setPaymentData] = useState({
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    paymentMethod: 'cash',
    notes: '',
    receiptNumber: ''
  })

  const fetchActiveLoans = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/loans?status=active,approved')
      const data = await response.json()
      
      if (data.success) {
        const loans = data.data || []
        
        // Process loans to calculate expected repayments
        const processedLoans = loans.map((loan: any) => {
          const today = new Date()
          const nextPaymentDate = loan.nextPaymentDate ? new Date(loan.nextPaymentDate) : null
          const isOverdue = nextPaymentDate ? isBefore(nextPaymentDate, today) : false
          const daysOverdue = nextPaymentDate ? Math.max(0, differenceInDays(today, nextPaymentDate)) : 0
          
          // Calculate monthly payment
          const monthlyPayment = loan.monthlyPayment || 
            Math.ceil(loan.loanAmount / (loan.loanTerm || 12))
          
          // Calculate next installment
          const nextInstallment = (loan.repayments?.length || 0) + 1
          
          // Calculate remaining balance
          const remainingBalance = loan.runningBalance || loan.loanAmount
          
          // Calculate remaining installments
          const remainingInstallments = Math.ceil(remainingBalance / monthlyPayment)
          
          // Calculate expected amount for next payment
          const expectedAmount = Math.min(monthlyPayment, remainingBalance)
          
          // Get last payment amount
          const lastPaymentAmount = loan.repayments?.length > 0 ? 
            loan.repayments[loan.repayments.length - 1]?.amount : 0
          
          return {
            _id: loan._id,
            loanId: loan.loanId,
            borrowerName: loan.borrowerName,
            borrowerEmail: loan.borrowerEmail,
            borrowerPhone: loan.borrowerPhone,
            loanAmount: loan.loanAmount,
            loanType: loan.loanType,
            status: loan.status,
            runningBalance: loan.runningBalance || loan.loanAmount,
            totalPaid: loan.totalPaid || 0,
            lastPaymentDate: loan.lastPaymentDate,
            nextPaymentDate: loan.nextPaymentDate,
            monthlyPayment,
            expectedAmount,
            nextInstallment,
            isOverdue,
            daysOverdue,
            remainingInstallments,
            lastPaymentAmount,
            loanTerm: loan.loanTerm || 12
          }
        })
        
        setActiveLoans(processedLoans)
        
        // Calculate statistics
        const totalActiveLoans = processedLoans.length
        const totalExpectedThisMonth = processedLoans.reduce((sum: number, loan: ActiveLoan) => 
          sum + loan.expectedAmount, 0)
        const overdueLoans = processedLoans.filter((loan: ActiveLoan) => loan.isOverdue).length
        const overdueAmount = processedLoans
          .filter((loan: ActiveLoan) => loan.isOverdue)
          .reduce((sum: number, loan: ActiveLoan) => sum + loan.expectedAmount, 0)
        
        // Calculate repayment rate (percentage of loans with at least one payment in last 30 days)
        const thirtyDaysAgo = addDays(new Date(), -30)
        const loansWithRecentPayments = processedLoans.filter((loan: ActiveLoan) => 
          loan.lastPaymentDate && new Date(loan.lastPaymentDate) > thirtyDaysAgo
        ).length
        
        const repaymentRate = totalActiveLoans > 0 ? 
          (loansWithRecentPayments / totalActiveLoans) * 100 : 0
        
        // Calculate total paid in last 30 days from repayments array
        let totalPaidLast30Days = 0
        let paymentCountLast30Days = 0
        
        loans.forEach((loan: any) => {
          if (loan.repayments) {
            loan.repayments.forEach((repayment: any) => {
              if (repayment.date && new Date(repayment.date) > thirtyDaysAgo) {
                totalPaidLast30Days += repayment.amount || 0
                paymentCountLast30Days++
              }
            })
          }
        })
        
        setStatistics({
          totalActiveLoans,
          totalExpectedThisMonth,
          overdueLoans,
          overdueAmount,
          totalPaidLast30Days,
          paymentCountLast30Days,
          repaymentRate: Math.round(repaymentRate * 10) / 10
        })
      }
    } catch (error) {
      console.error('Failed to fetch active loans:', error)
      setActiveLoans([])
    } finally {
      setLoading(false)
    }
  }

  const fetchPaymentHistory = async (loanId: string) => {
    try {
      setHistoryLoading(true)
      const response = await fetch(`/api/loans/${loanId}/repayments`)
      const data = await response.json()
      
      if (data.success) {
        setPaymentHistory(data.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch payment history:', error)
      setPaymentHistory([])
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveLoans()
  }, [])

  const filteredLoans = activeLoans.filter(loan => {
    const matchesSearch = 
      loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrowerPhone.includes(searchTerm) ||
      loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = 
      filterStatus === 'all' || 
      (filterStatus === 'overdue' && loan.isOverdue) ||
      (filterStatus === 'upcoming' && !loan.isOverdue)
    
    const matchesType = 
      filterType === 'all' || 
      loan.loanType === filterType
    
    return matchesSearch && matchesStatus && matchesType
  })

  const handleRecordPayment = (loan: ActiveLoan) => {
    setSelectedLoan(loan)
    setPaymentData({
      amount: loan.expectedAmount.toString(),
      date: format(new Date(), 'yyyy-MM-dd'),
      paymentMethod: 'cash',
      notes: `Payment for installment #${loan.nextInstallment}`,
      receiptNumber: ''
    })
    setShowRecordPaymentModal(true)
  }

  const handleViewPaymentHistory = (loan: ActiveLoan) => {
    setSelectedLoan(loan)
    fetchPaymentHistory(loan.loanId)
    setShowPaymentHistoryModal(true)
  }

  const submitPayment = async () => {
    if (!selectedLoan) return
    
    try {
      setRecordPaymentLoading(true)
      
      const response = await fetch('/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'record-payment',
          loanId: selectedLoan.loanId,
          amount: parseFloat(paymentData.amount),
          paymentDate: paymentData.date,
          paymentMethod: paymentData.paymentMethod,
          notes: paymentData.notes,
          receiptNumber: paymentData.receiptNumber,
          userId: 'admin'
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        alert('✅ Payment recorded successfully!')
        setShowRecordPaymentModal(false)
        fetchActiveLoans() // Refresh the data
        
        // Reset form
        setPaymentData({
          amount: '',
          date: format(new Date(), 'yyyy-MM-dd'),
          paymentMethod: 'cash',
          notes: '',
          receiptNumber: ''
        })
      } else {
        alert(`❌ Error: ${data.error}`)
      }
    } catch (error: any) {
      alert(`❌ Error: ${error.message}`)
    } finally {
      setRecordPaymentLoading(false)
    }
  }

  const handleWhatsApp = (phone: string, borrowerName: string, loanId: string, amount: number, dueDate?: string) => {
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone) {
      const message = `Dear ${borrowerName},\n\nPayment reminder for loan ${loanId}.\nAmount due: MWK ${amount.toLocaleString()}\n${dueDate ? `Due date: ${format(new Date(dueDate), 'dd/MM/yyyy')}\n` : ''}\nPlease make your payment to avoid late fees.\n\nThank you,\nCaled Finance`
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank')
    }
  }

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_blank')
  }

  const handleEmail = (email: string, borrowerName: string, loanId: string, amount: number) => {
    const subject = `Payment Reminder - Loan ${loanId}`
    const body = `Dear ${borrowerName},\n\nThis is a reminder that your payment of MWK ${amount.toLocaleString()} for loan ${loanId} is due.\n\nPlease make payment at your earliest convenience.\n\nBest regards,\nCaled Finance Team`
    window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank')
  }

  const exportToCSV = () => {
    const csvContent = [
      ['Loan ID', 'Borrower Name', 'Phone', 'Email', 'Expected Amount', 'Due Date', 'Status', 'Days Overdue', 'Running Balance', 'Loan Type', 'Monthly Payment'],
      ...filteredLoans.map(loan => [
        loan.loanId,
        loan.borrowerName,
        loan.borrowerPhone,
        loan.borrowerEmail,
        loan.expectedAmount,
        loan.nextPaymentDate ? format(new Date(loan.nextPaymentDate), 'dd/MM/yyyy') : 'No due date',
        loan.isOverdue ? 'Overdue' : 'Upcoming',
        loan.daysOverdue,
        loan.runningBalance,
        loan.loanType,
        loan.monthlyPayment
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `repayments_${format(new Date(), 'yyyy-MM-dd')}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  const loanTypes = Array.from(new Set(activeLoans.map(loan => loan.loanType)))

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Repayments Management</h1>
          <p className="text-gray-600">Track and record repayments for active loans</p>
        </div>
        
        <div className="flex flex-wrap gap-3 mt-4 lg:mt-0">
          <button
            onClick={fetchActiveLoans}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button
            onClick={exportToCSV}
            disabled={filteredLoans.length === 0}
            className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200 disabled:opacity-50"
          >
            <Download size={18} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Loans</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.totalActiveLoans}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <DollarSign className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Expected This Month</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(statistics.totalExpectedThisMonth)}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Calendar className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overdue Loans</p>
              <p className="text-2xl font-bold text-red-600">{statistics.overdueLoans}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Repayment Rate</p>
              <p className="text-2xl font-bold text-green-600">{statistics.repaymentRate.toFixed(1)}%</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Payments Summary */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Payments Summary</h3>
          <div className="flex flex-col lg:flex-row lg:items-center space-y-2 lg:space-y-0 lg:space-x-4 mt-2 lg:mt-0">
            <div className="text-center">
              <p className="text-sm text-gray-600">Total Paid (Last 30 Days)</p>
              <p className="text-xl font-bold text-green-600">
                {formatCurrency(statistics.totalPaidLast30Days)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Payments Count</p>
              <p className="text-xl font-bold text-blue-600">{statistics.paymentCountLast30Days}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Overdue Amount</p>
              <p className="text-xl font-bold text-red-600">
                {formatCurrency(statistics.overdueAmount)}
              </p>
            </div>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full"
            style={{ width: `${Math.min(100, statistics.repaymentRate)}%` }}
          ></div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by loan ID, borrower name, phone, or email..."
              className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex flex-wrap gap-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[150px]"
            >
              <option value="all">All Status</option>
              <option value="overdue">Overdue Only</option>
              <option value="upcoming">Upcoming Only</option>
            </select>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[150px]"
            >
              <option value="all">All Loan Types</option>
              {loanTypes.map(type => (
                <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loans Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan Details</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Info</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date & Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex justify-center items-center">
                      <RefreshCw className="animate-spin text-blue-600 mr-3" size={24} />
                      <span className="text-gray-600">Loading active loans...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-center py-8">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                        <DollarSign size={24} className="text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {activeLoans.length === 0 ? 'No active loans found' : 'No loans match your filters'}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {activeLoans.length === 0 
                          ? 'There are no active loans requiring repayments' 
                          : 'Try adjusting your search or filter criteria'}
                      </p>
                      {activeLoans.length === 0 && (
                        <button
                          onClick={() => window.location.href = '/loans'}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Go to Loans
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => (
                  <tr key={loan._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                            <DollarSign size={18} className="text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{loan.loanId}</div>
                            <div className="text-sm font-semibold text-gray-900">{loan.borrowerName}</div>
                          </div>
                        </div>
                        <div className="mt-2">
                          <span className="px-3 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full capitalize">
                            {loan.loanType} Loan
                          </span>
                          <div className="text-xs text-gray-500 mt-1">
                            Term: {loan.loanTerm} months
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div>
                          <p className="text-sm text-gray-600">Expected Payment</p>
                          <p className="text-lg font-bold text-gray-900">
                            {formatCurrency(loan.expectedAmount)}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <p className="text-xs text-gray-600">Installment</p>
                            <p className="text-sm font-medium text-gray-900">
                              #{loan.nextInstallment}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Remaining</p>
                            <p className="text-sm font-medium text-gray-900">
                              {loan.remainingInstallments}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Running Balance</p>
                          <p className="text-sm font-medium text-red-600">
                            {formatCurrency(loan.runningBalance)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Total Paid</p>
                          <p className="text-xs font-medium text-green-600">
                            {formatCurrency(loan.totalPaid)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className={`font-bold text-lg ${
                          loan.isOverdue ? 'text-red-600' : 'text-gray-900'
                        }`}>
                          {loan.nextPaymentDate ? 
                            format(new Date(loan.nextPaymentDate), 'dd/MM/yyyy') : 
                            'No due date'
                          }
                        </div>
                        {loan.isOverdue ? (
                          <div className="flex items-center space-x-2 mt-2">
                            <AlertCircle size={16} className="text-red-500" />
                            <span className="text-sm font-medium text-red-600">
                              {loan.daysOverdue} days overdue
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2 mt-2">
                            <Clock size={16} className="text-blue-500" />
                            <span className="text-sm font-medium text-blue-600">
                              Upcoming
                            </span>
                          </div>
                        )}
                        {loan.lastPaymentDate && (
                          <div className="text-xs text-gray-500 mt-3">
                            <div className="font-medium">Last Payment</div>
                            <div>{format(new Date(loan.lastPaymentDate), 'dd/MM/yyyy')}</div>
                            {loan.lastPaymentAmount > 0 && (
                              <div className="text-green-600">
                                {formatCurrency(loan.lastPaymentAmount)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <Phone size={14} className="text-gray-400" />
                          <span className="text-sm text-gray-900">{loan.borrowerPhone}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Mail size={14} className="text-gray-400" />
                          <span className="text-sm text-gray-900 truncate max-w-[150px]">
                            {loan.borrowerEmail}
                          </span>
                        </div>
                        <div className="flex space-x-2 pt-2">
                          <button
                            onClick={() => handleCall(loan.borrowerPhone)}
                            className="p-1.5 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                            title="Call"
                          >
                            <Phone size={14} />
                          </button>
                          <button
                            onClick={() => handleEmail(loan.borrowerEmail, loan.borrowerName, loan.loanId, loan.expectedAmount)}
                            className="p-1.5 bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
                            title="Email"
                          >
                            <Mail size={14} />
                          </button>
                          <button
                            onClick={() => handleWhatsApp(loan.borrowerPhone, loan.borrowerName, loan.loanId, loan.expectedAmount, loan.nextPaymentDate)}
                            className="p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200"
                            title="WhatsApp"
                          >
                            <MessageCircle size={14} />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={() => handleRecordPayment(loan)}
                          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-md transition-all duration-200 text-sm flex items-center justify-center space-x-2"
                        >
                          <CheckCircle size={16} />
                          <span>Record Payment</span>
                        </button>
                        <button
                          onClick={() => handleViewPaymentHistory(loan)}
                          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm flex items-center justify-center space-x-2"
                        >
                          <FileText size={16} />
                          <span>View History</span>
                        </button>
                        <button
                          onClick={() => window.open(`/loans/${loan.loanId}`, '_blank')}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm flex items-center justify-center space-x-2"
                        >
                          <Eye size={16} />
                          <span>View Details</span>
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

      {/* Record Payment Modal */}
      {showRecordPaymentModal && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Record Payment</h3>
                <button
                  onClick={() => setShowRecordPaymentModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6 bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Loan Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Loan ID</p>
                    <p className="font-medium">{selectedLoan.loanId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Borrower</p>
                    <p className="font-medium">{selectedLoan.borrowerName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Expected Amount</p>
                    <p className="font-medium">{formatCurrency(selectedLoan.expectedAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Next Installment</p>
                    <p className="font-medium">#{selectedLoan.nextInstallment}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Running Balance</p>
                    <p className="font-medium text-red-600">{formatCurrency(selectedLoan.runningBalance)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Due Date</p>
                    <p className={`font-medium ${selectedLoan.isOverdue ? 'text-red-600' : ''}`}>
                      {selectedLoan.nextPaymentDate ? 
                        format(new Date(selectedLoan.nextPaymentDate), 'dd/MM/yyyy') : 
                        'No due date'
                      }
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Amount (MWK) *
                  </label>
                  <input
                    type="number"
                    value={paymentData.amount}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter amount"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Expected: {formatCurrency(selectedLoan.expectedAmount)}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    value={paymentData.date}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method
                  </label>
                  <select
                    value={paymentData.paymentMethod}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, paymentMethod: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="cheque">Cheque</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Receipt Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={paymentData.receiptNumber}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, receiptNumber: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter receipt number"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={paymentData.notes}
                    onChange={(e) => setPaymentData(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Add any notes about this payment..."
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowRecordPaymentModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={submitPayment}
                  disabled={recordPaymentLoading || !paymentData.amount || !paymentData.date}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {recordPaymentLoading ? 'Processing...' : 'Record Payment'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment History Modal */}
      {showPaymentHistoryModal && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Payment History</h3>
                  <p className="text-gray-600">Loan: {selectedLoan.loanId} • {selectedLoan.borrowerName}</p>
                </div>
                <button
                  onClick={() => setShowPaymentHistoryModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Paid</p>
                    <p className="text-xl font-bold text-green-600">
                      {formatCurrency(selectedLoan.totalPaid)}
                    </p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Running Balance</p>
                    <p className="text-xl font-bold text-red-600">
                      {formatCurrency(selectedLoan.runningBalance)}
                    </p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Repayments</p>
                    <p className="text-xl font-bold text-blue-600">
                      {selectedLoan.nextInstallment - 1}
                    </p>
                  </div>
                </div>
              </div>
              
              {historyLoading ? (
                <div className="text-center py-8">
                  <RefreshCw className="animate-spin text-blue-600 mx-auto" size={24} />
                  <p className="text-gray-600 mt-2">Loading payment history...</p>
                </div>
              ) : paymentHistory.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="text-gray-400 mx-auto" size={48} />
                  <h4 className="text-lg font-medium text-gray-900 mt-4">No Payment History</h4>
                  <p className="text-gray-600">No payments have been recorded for this loan yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {paymentHistory.map((payment, index) => (
                        <tr key={payment._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            {format(new Date(payment.date), 'dd/MM/yyyy')}
                          </td>
                          <td className="px-4 py-3 font-medium text-green-600">
                            {formatCurrency(payment.amount)}
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                              {payment.paymentMethod || 'Cash'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              payment.status === 'paid' 
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {payment.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {payment.notes || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              
              <div className="flex justify-end pt-6 border-t border-gray-200 mt-6">
                <button
                  onClick={() => setShowPaymentHistoryModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}