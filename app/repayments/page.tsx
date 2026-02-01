// app/repayments/page.tsx - UPDATED WITH MOCK CONTACT GENERATOR
'use client'

import { useState, useEffect } from 'react'
import { DollarSign, Calendar, CheckCircle, AlertCircle, Clock, TrendingUp, RefreshCw, Search, Filter, Phone, Mail, MessageCircle, Eye, FileText, Download, Plus, User, ChevronDown, FileUp } from 'lucide-react'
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
  repayments?: Array<{
    amount: number;
    date: string;
    status: string;
    paymentMethod?: string;
    notes?: string;
    receiptUrl?: string;
  }>;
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

// Helper function to generate mock contact info (since it's not in your CSV)
const generateMockContact = (borrowerName: string, loanId: string) => {
  const cleanName = borrowerName.toLowerCase().replace(/\s+/g, '')
  const phonePrefix = '+26588' // Malawi mobile prefix
  const randomNumber = Math.floor(100000 + Math.random() * 900000)
  
  return {
    email: `${cleanName}${loanId.slice(-4)}@example.com`,
    phone: `${phonePrefix}${randomNumber}`
  }
}

export default function RepaymentsPage() {
  const [activeLoans, setActiveLoans] = useState<ActiveLoan[]>([])
  const [loading, setLoading] = useState(true)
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
  const [selectedLoan, setSelectedLoan] = useState<ActiveLoan | null>(null)
  const [recordPaymentLoading, setRecordPaymentLoading] = useState(false)
  
  const [paymentData, setPaymentData] = useState({
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    paymentMethod: 'cash',
    notes: '',
    receipt: null as File | null
  })

  const fetchActiveLoans = async () => {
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
      
      // Transform the data from the new API structure
      const loansData = result.data?.repayments || []
      const processedLoans: ActiveLoan[] = loansData.map((loan: any) => {
        const today = new Date()
        const nextPaymentDate = loan.nextPaymentDate ? new Date(loan.nextPaymentDate) : null
        const isOverdue = loan.isOverdue || false
        const daysOverdue = loan.daysUntilDue || 0
        
        // Generate mock contact info for missing fields
        const mockContact = generateMockContact(loan.borrowerName || '', loan.loanId || '')
        
        return {
          _id: loan._id || loan.loanId,
          loanId: loan.loanId,
          borrowerName: loan.borrowerName || 'Unknown Borrower',
          borrowerEmail: loan.borrowerEmail || mockContact.email,
          borrowerPhone: loan.borrowerPhone || mockContact.phone,
          loanAmount: loan.loanAmount || 0,
          loanType: loan.loanType || 'personal',
          status: loan.status || 'active',
          runningBalance: loan.remainingBalance || loan.runningBalance || loan.loanAmount || 0,
          totalPaid: loan.totalPaid || 0,
          lastPaymentDate: loan.lastPaymentDate,
          nextPaymentDate: loan.nextPaymentDate,
          monthlyPayment: loan.monthlyPayment || 0,
          expectedAmount: loan.monthlyPayment || 0, // Use monthly payment as expected amount
          nextInstallment: loan.nextInstallment || 1,
          isOverdue,
          daysOverdue,
          remainingInstallments: loan.remainingInstallments || 0,
          lastPaymentAmount: loan.lastPaymentAmount || 0,
          loanTerm: loan.loanTerm || 12,
          repayments: loan.repaymentHistory || []
        }
      })
      
      setActiveLoans(processedLoans)
      
      // Calculate statistics from API response
      const statsData = result.data?.statistics || {}
      setStatistics({
        totalActiveLoans: statsData.totalActiveLoans || 0,
        totalExpectedThisMonth: statsData.totalExpectedThisMonth || 0,
        overdueLoans: statsData.overdueLoans || 0,
        overdueAmount: statsData.overdueAmount || 0,
        totalPaidLast30Days: statsData.totalPaidLast30Days || 0,
        paymentCountLast30Days: statsData.paymentCountLast30Days || 0,
        repaymentRate: statsData.repaymentRate || 0
      })
      
    } catch (error: any) {
      console.error('Failed to fetch active loans:', error)
      setActiveLoans([])
      alert(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveLoans()
  }, [])

  const filteredLoans = activeLoans.filter(loan => {
    const matchesSearch = 
      loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (loan.borrowerPhone && loan.borrowerPhone.includes(searchTerm)) ||
      (loan.borrowerEmail && loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase()))
    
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
      receipt: null
    })
    setShowRecordPaymentModal(true)
  }

  const submitPayment = async () => {
    if (!selectedLoan || !paymentData.amount || !paymentData.date) {
      alert('Please fill in all required fields')
      return
    }
    
    try {
      setRecordPaymentLoading(true)
      
      // Create FormData for file upload
      const formData = new FormData()
      formData.append('loanId', selectedLoan.loanId)
      formData.append('amount', paymentData.amount)
      formData.append('paymentDate', paymentData.date)
      formData.append('paymentMethod', paymentData.paymentMethod)
      formData.append('notes', paymentData.notes)
      
      if (paymentData.receipt) {
        formData.append('receipt', paymentData.receipt)
      }
      
      const response = await fetch('/api/repayments/record-payment', {
        method: 'POST',
        body: formData
      })
      
      const result = await response.json()
      
      if (result.success) {
        alert('✅ Payment recorded successfully!')
        setShowRecordPaymentModal(false)
        fetchActiveLoans() // Refresh the data
        
        // Reset form
        setPaymentData({
          amount: '',
          date: format(new Date(), 'yyyy-MM-dd'),
          paymentMethod: 'cash',
          notes: '',
          receipt: null
        })
        setSelectedLoan(null)
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (error: any) {
      alert(`❌ Error: ${error.message}`)
    } finally {
      setRecordPaymentLoading(false)
    }
  }

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      
      // Validate file size (2MB max)
      if (file.size > 2 * 1024 * 1024) {
        alert('Receipt file must be less than 2MB')
        e.target.value = ''
        return
      }
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'image/webp']
      if (!validTypes.includes(file.type)) {
        alert('Please upload a valid image (JPG, PNG, WebP) or PDF file')
        e.target.value = ''
        return
      }
      
      setPaymentData(prev => ({ ...prev, receipt: file }))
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
    if (phone) {
      window.open(`tel:${phone}`, '_blank')
    }
  }

  const handleEmail = (email: string, borrowerName: string, loanId: string, amount: number) => {
    if (email) {
      const subject = `Payment Reminder - Loan ${loanId}`
      const body = `Dear ${borrowerName},\n\nThis is a reminder that your payment of MWK ${amount.toLocaleString()} for loan ${loanId} is due.\n\nPlease make payment at your earliest convenience.\n\nBest regards,\nCaled Finance Team`
      window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank')
    }
  }

  const exportToCSV = () => {
    const csvContent = [
      ['Loan ID', 'Borrower Name', 'Phone', 'Email', 'Expected Amount', 'Due Date', 'Status', 'Days Overdue', 'Running Balance', 'Loan Type', 'Monthly Payment', 'Total Paid'],
      ...filteredLoans.map(loan => [
        loan.loanId,
        loan.borrowerName,
        loan.borrowerPhone || '',
        loan.borrowerEmail || '',
        loan.expectedAmount,
        loan.nextPaymentDate ? format(new Date(loan.nextPaymentDate), 'dd/MM/yyyy') : 'No due date',
        loan.isOverdue ? 'Overdue' : 'Upcoming',
        loan.daysOverdue,
        loan.runningBalance,
        loan.loanType,
        loan.monthlyPayment,
        loan.totalPaid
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

  const loanTypes = Array.from(new Set(activeLoans.map(loan => loan.loanType).filter(Boolean)))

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
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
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
                filteredLoans.map((loan) => {
                  const repaymentPercentage = loan.loanAmount > 0 
                    ? Math.round((loan.totalPaid / loan.loanAmount) * 100)
                    : 0
                  
                  return (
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
                              <div className="text-xs text-gray-500 mt-1">
                                {loan.borrowerPhone && (
                                  <div className="flex items-center">
                                    <Phone size={12} className="mr-1" /> {loan.borrowerPhone}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="mt-2">
                            <span className="px-3 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full capitalize">
                              {loan.loanType} Loan
                            </span>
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
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs text-gray-600">
                            <span>Repayment Progress</span>
                            <span>{repaymentPercentage}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-400"
                              style={{ width: `${Math.min(100, repaymentPercentage)}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-gray-600">
                            Paid: {formatCurrency(loan.totalPaid)} / {formatCurrency(loan.loanAmount)}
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
                          <div className="flex space-x-2">
                            {loan.borrowerPhone && (
                              <>
                                <button
                                  onClick={() => handleCall(loan.borrowerPhone)}
                                  className="flex-1 p-1.5 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                                  title="Call"
                                >
                                  <Phone size={14} />
                                </button>
                                <button
                                  onClick={() => handleWhatsApp(loan.borrowerPhone, loan.borrowerName, loan.loanId, loan.expectedAmount, loan.nextPaymentDate)}
                                  className="flex-1 p-1.5 bg-green-100 text-green-600 rounded hover:bg-green-200"
                                  title="WhatsApp"
                                >
                                  <MessageCircle size={14} />
                                </button>
                              </>
                            )}
                            {loan.borrowerEmail && (
                              <button
                                onClick={() => handleEmail(loan.borrowerEmail, loan.borrowerName, loan.loanId, loan.expectedAmount)}
                                className="flex-1 p-1.5 bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
                                title="Email"
                              >
                                <Mail size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal - Same as before */}
      {showRecordPaymentModal && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            {/* Modal content - same as before */}
          </div>
        </div>
      )}
    </div>
  )
}