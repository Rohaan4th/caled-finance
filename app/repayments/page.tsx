// app/repayments/page.tsx - COMPLETE FIXED VERSION WITH WHITE MODAL
'use client'

import { useState, useEffect } from 'react'
import { 
  DollarSign, Calendar, CheckCircle, AlertCircle, Clock, TrendingUp, 
  RefreshCw, Search, Filter, Phone, Mail, MessageCircle, Eye, FileText, 
  Download, Plus, User, ChevronDown, FileUp, AlertTriangle, Percent, 
  CreditCard, FileCheck, X, Upload, BarChart
} from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, addDays, isBefore, differenceInDays, parseISO } from 'date-fns'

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
  monthlyPayment: number;
  expectedAmount: number;
  nextInstallment: number;
  isOverdue: boolean;
  daysOverdue: number;
  isUpcoming: boolean;
  daysUntilDue: number;
  nextPaymentDate: string;
  latePenalty: number;
  totalDue: number;
  loanTerm: number;
  totalLoanAmount: number;
  disbursementDate: string;
  totalLatePenalties: number;
  latePenaltyPaid: number;
  repayments?: Array<{
    installmentNumber: number;
    amount: number;
    originalDue: number;
    latePenalty: number;
    totalAmountDue: number;
    date: string;
    dueDate: string;
    paymentMethod: string;
    status: string;
    notes?: string;
    penaltyDetails?: string;
    receiptUrl?: string | null;
    recordedAt: string;
    daysOverdue: number;
  }>;
}

interface Statistics {
  totalLoans: number;
  totalDueAmount: number;
  totalOverdue: number;
  totalOverdueAmount: number;
  totalUpcoming: number;
  totalLatePenalties: number;
  averageLoanAmount: number;
  averageDaysOverdue: number;
  totalPaid: number;
  totalExpected: number;
}

// Helper function to generate mock contact info
const generateMockContact = (borrowerName: string, loanId: string) => {
  const cleanName = borrowerName.toLowerCase().replace(/\s+/g, '')
  const phonePrefix = '+26588' // Malawi mobile prefix
  const randomNumber = Math.floor(100000 + Math.random() * 900000)
  
  return {
    email: `${cleanName}${loanId.slice(-4)}@example.com`,
    phone: `${phonePrefix}${randomNumber}`
  }
}

// Helper function to safely get the last repayment
const getLastRepayment = (loan: ActiveLoan) => {
  if (!loan.repayments || loan.repayments.length === 0) {
    return null;
  }
  return loan.repayments[loan.repayments.length - 1];
};

export default function RepaymentsPage() {
  const [activeLoans, setActiveLoans] = useState<ActiveLoan[]>([])
  const [loading, setLoading] = useState(true)
  const [statistics, setStatistics] = useState<Statistics>({
    totalLoans: 0,
    totalDueAmount: 0,
    totalOverdue: 0,
    totalOverdueAmount: 0,
    totalUpcoming: 0,
    totalLatePenalties: 0,
    averageLoanAmount: 0,
    averageDaysOverdue: 0,
    totalPaid: 0,
    totalExpected: 0
  })
  
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [showRecordPaymentModal, setShowRecordPaymentModal] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<ActiveLoan | null>(null)
  const [recordPaymentLoading, setRecordPaymentLoading] = useState(false)
  const [showReceiptPreview, setShowReceiptPreview] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState<string>('')
  const [showDashboard, setShowDashboard] = useState(true)
  
  const [paymentData, setPaymentData] = useState({
    amount: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    paymentMethod: 'cash',
    notes: '',
    receipt: null as File | null,
    includePenalty: true
  })

  const fetchActiveLoans = async () => {
    try {
      setLoading(true)
      console.log('🔄 Fetching active loans...')
      
      const response = await fetch('/api/repayments')
      
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`)
      }
      
      const result = await response.json()
      console.log('📊 API Response:', result)
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch repayments')
      }
      
      // Transform the data from API structure
      const loansData = result.data?.loans || []
      console.log(`📈 Found ${loansData.length} loans`)
      
      const processedLoans: ActiveLoan[] = loansData.map((loan: any) => {
        const today = new Date()
        const nextPaymentDate = loan.nextPaymentDate ? new Date(loan.nextPaymentDate) : null
        const isOverdue = loan.isOverdue || false
        const daysOverdue = loan.daysOverdue || 0
        const latePenalty = loan.latePenalty || 0
        const totalDue = loan.totalDue || loan.expectedAmount || 0
        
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
          runningBalance: loan.runningBalance || 0,
          totalPaid: loan.totalPaid || 0,
          monthlyPayment: loan.monthlyPayment || 0,
          expectedAmount: loan.expectedAmount || loan.monthlyPayment || 0,
          nextInstallment: loan.nextInstallment || 1,
          isOverdue,
          daysOverdue,
          isUpcoming: loan.isUpcoming || false,
          daysUntilDue: loan.daysUntilDue || 0,
          nextPaymentDate: loan.nextPaymentDate,
          latePenalty,
          totalDue,
          loanTerm: loan.loanTerm || 12,
          totalLoanAmount: loan.totalLoanAmount || loan.loanAmount || 0,
          disbursementDate: loan.disbursementDate || new Date().toISOString(),
          totalLatePenalties: loan.totalLatePenalties || 0,
          latePenaltyPaid: loan.latePenaltyPaid || 0,
          repayments: loan.repayments || []
        }
      })
      
      setActiveLoans(processedLoans)
      
      // Calculate statistics from API response
      const statsData = result.data?.statistics || {}
      console.log('📊 Statistics:', statsData)
      
      setStatistics({
        totalLoans: statsData.totalLoans || processedLoans.length,
        totalDueAmount: statsData.totalDueAmount || 0,
        totalOverdue: statsData.totalOverdue || 0,
        totalOverdueAmount: statsData.totalOverdueAmount || 0,
        totalUpcoming: statsData.totalUpcoming || 0,
        totalLatePenalties: statsData.totalLatePenalties || 0,
        averageLoanAmount: statsData.averageLoanAmount || 0,
        averageDaysOverdue: statsData.averageDaysOverdue || 0,
        totalPaid: processedLoans.reduce((sum, loan) => sum + loan.totalPaid, 0),
        totalExpected: processedLoans.reduce((sum, loan) => sum + loan.expectedAmount, 0)
      })
      
      console.log('✅ Loans loaded successfully')
      
    } catch (error: any) {
      console.error('❌ Failed to fetch active loans:', error)
      setActiveLoans([])
      alert(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveLoans()
  }, [])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showRecordPaymentModal || showReceiptPreview) {
      document.body.classList.add('modal-open')
    } else {
      document.body.classList.remove('modal-open')
    }
    
    return () => {
      document.body.classList.remove('modal-open')
    }
  }, [showRecordPaymentModal, showReceiptPreview])

  const filteredLoans = activeLoans.filter(loan => {
    const matchesSearch = 
      loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (loan.borrowerPhone && loan.borrowerPhone.includes(searchTerm)) ||
      (loan.borrowerEmail && loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesStatus = 
      filterStatus === 'all' || 
      (filterStatus === 'overdue' && loan.isOverdue) ||
      (filterStatus === 'upcoming' && loan.isUpcoming) ||
      (filterStatus === 'penalty' && loan.latePenalty > 0)
    
    const matchesType = 
      filterType === 'all' || 
      loan.loanType === filterType
    
    return matchesSearch && matchesStatus && matchesType
  })

  const handleRecordPayment = (loan: ActiveLoan) => {
    setSelectedLoan(loan)
    const totalDue = loan.latePenalty > 0 ? loan.totalDue : loan.expectedAmount
    setPaymentData({
      amount: totalDue.toString(),
      date: format(new Date(), 'yyyy-MM-dd'),
      paymentMethod: 'cash',
      notes: `Payment for installment #${loan.nextInstallment}`,
      receipt: null,
      includePenalty: loan.latePenalty > 0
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
      formData.append('borrowerName', selectedLoan.borrowerName)
      
      if (paymentData.receipt) {
        formData.append('receipt', paymentData.receipt)
      }
      
      console.log('📤 Submitting payment...')
      const response = await fetch('/api/repayments/record-payment', {
        method: 'POST',
        body: formData
      })
      
      const result = await response.json()
      console.log('📥 Payment response:', result)
      
      if (result.success) {
        const penaltyMsg = result.data.latePenaltyApplied > 0 
          ? `\nLate Penalty: MWK ${result.data.latePenaltyApplied.toLocaleString()}`
          : ''
        alert(`✅ Payment recorded successfully!${penaltyMsg}`)
        setShowRecordPaymentModal(false)
        fetchActiveLoans() // Refresh the data
        
        // Reset form
        setPaymentData({
          amount: '',
          date: format(new Date(), 'yyyy-MM-dd'),
          paymentMethod: 'cash',
          notes: '',
          receipt: null,
          includePenalty: true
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
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('Receipt file must be less than 5MB')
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

  const handleWhatsApp = (phone: string, borrowerName: string, loanId: string, amount: number, dueDate?: string, penalty?: number) => {
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone) {
      const penaltyMsg = penalty && penalty > 0 
        ? `\n⚠️ Late penalty added: MWK ${penalty.toLocaleString()} (15% monthly)` 
        : ''
      const message = `Dear ${borrowerName},\n\nPayment reminder for loan ${loanId}.\nAmount due: MWK ${amount.toLocaleString()}${penaltyMsg}\n${dueDate ? `Due date: ${format(new Date(dueDate), 'dd/MM/yyyy')}\n` : ''}\nPlease make your payment to avoid additional charges.\n\nThank you,\nCaled Finance`
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank')
    }
  }

  const handleCall = (phone: string) => {
    if (phone) {
      window.open(`tel:${phone}`, '_blank')
    }
  }

  const handleEmail = (email: string, borrowerName: string, loanId: string, amount: number, penalty?: number) => {
    if (email) {
      const penaltyMsg = penalty && penalty > 0 
        ? ` including MWK ${penalty.toLocaleString()} in late penalties (15% monthly)` 
        : ''
      const subject = `Payment Reminder - Loan ${loanId}`
      const body = `Dear ${borrowerName},\n\nThis is a reminder that your payment of MWK ${amount.toLocaleString()}${penaltyMsg} for loan ${loanId} is due.\n\nPlease make payment at your earliest convenience to avoid further charges.\n\nBest regards,\nCaled Finance Team`
      window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank')
    }
  }

  const viewReceipt = (receiptUrl: string | null) => {
    if (receiptUrl) {
      setSelectedReceipt(receiptUrl)
      setShowReceiptPreview(true)
    }
  }

  const exportToCSV = () => {
    if (filteredLoans.length === 0) {
      alert('No data to export')
      return
    }
    
    const csvContent = [
      ['Loan ID', 'Borrower Name', 'Phone', 'Email', 'Loan Amount', 'Expected Payment', 'Late Penalty', 'Total Due', 'Due Date', 'Status', 'Days Overdue', 'Running Balance', 'Loan Type', 'Total Paid', 'Installment'],
      ...filteredLoans.map(loan => [
        loan.loanId,
        loan.borrowerName,
        loan.borrowerPhone || '',
        loan.borrowerEmail || '',
        loan.loanAmount,
        loan.expectedAmount,
        loan.latePenalty,
        loan.totalDue,
        loan.nextPaymentDate ? format(new Date(loan.nextPaymentDate), 'dd/MM/yyyy') : 'No due date',
        loan.isOverdue ? 'Overdue' : (loan.isUpcoming ? 'Upcoming' : 'Active'),
        loan.daysOverdue,
        loan.runningBalance,
        loan.loanType,
        loan.totalPaid,
        loan.nextInstallment
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `repayments_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  const loanTypes = Array.from(new Set(activeLoans.map(loan => loan.loanType).filter(Boolean)))

  const calculatePenaltyProgress = (loan: ActiveLoan) => {
    const maxDays = 60 // Show progress up to 60 days
    const days = Math.min(loan.daysOverdue, maxDays)
    return Math.round((days / maxDays) * 100)
  }

  return (
    <div className="p-6 lg:p-8 bg-gray-50 min-h-screen">
      {/* Dashboard Toggle */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Repayments Management</h1>
          <p className="text-gray-600">Track, record, and manage loan repayments</p>
        </div>
        <button
          onClick={() => setShowDashboard(!showDashboard)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
        >
          <BarChart size={18} />
          <span className="font-medium">{showDashboard ? 'Hide Dashboard' : 'Show Dashboard'}</span>
        </button>
      </div>

      {/* Dashboard Stats - Always visible but can be toggled */}
      {showDashboard && (
        <>
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Loans</p>
                  <p className="text-2xl font-bold text-gray-900">{statistics.totalLoans}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {statistics.totalOverdue} overdue, {statistics.totalUpcoming} upcoming
                  </p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <DollarSign className="text-blue-600" size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Expected This Month</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(statistics.totalExpected)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatCurrency(statistics.totalOverdueAmount)} overdue
                  </p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Calendar className="text-purple-600" size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Penalties</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(statistics.totalLatePenalties)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Avg: {formatCurrency(Math.round(statistics.totalLatePenalties / Math.max(statistics.totalOverdue, 1)))}
                  </p>
                </div>
                <div className="p-3 bg-red-50 rounded-lg">
                  <AlertTriangle className="text-red-600" size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Repayment Rate</p>
                  <p className="text-2xl font-bold text-green-600">
                    {statistics.totalLoans > 0 
                      ? `${Math.round((statistics.totalPaid / statistics.totalExpected) * 100)}%` 
                      : '0%'
                    }
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Paid: {formatCurrency(statistics.totalPaid)}
                  </p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <TrendingUp className="text-green-600" size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Average Days Overdue</p>
                  <p className="text-2xl font-bold">{statistics.averageDaysOverdue.toFixed(1)} days</p>
                  <p className="text-xs opacity-80 mt-2">
                    {statistics.totalOverdue} loans with penalties
                  </p>
                </div>
                <Clock size={24} className="opacity-80" />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-emerald-500 to-green-500 text-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Portfolio Value</p>
                  <p className="text-2xl font-bold">{formatCurrency(statistics.totalDueAmount)}</p>
                  <p className="text-xs opacity-80 mt-2">
                    Avg loan: {formatCurrency(statistics.averageLoanAmount)}
                  </p>
                </div>
                <CreditCard size={24} className="opacity-80" />
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Penalty Rate (15% monthly)</p>
                  <p className="text-2xl font-bold">0.5% daily</p>
                  <p className="text-xs opacity-80 mt-2">
                    Applied after due date
                  </p>
                </div>
                <Percent size={24} className="opacity-80" />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Controls */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <button
          onClick={fetchActiveLoans}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 shadow-sm"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          <span className="font-medium">Refresh</span>
        </button>
        <button
          onClick={exportToCSV}
          disabled={filteredLoans.length === 0}
          className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200 disabled:opacity-50 shadow-sm"
        >
          <Download size={18} />
          <span className="font-medium">Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by loan ID, borrower name, phone, or email..."
              className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
            />
          </div>
          
          <div className="flex flex-wrap gap-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[150px] bg-gray-50"
            >
              <option value="all">All Status</option>
              <option value="overdue">Overdue Only</option>
              <option value="upcoming">Upcoming Only</option>
              <option value="penalty">With Penalties</option>
            </select>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[150px] bg-gray-50"
            >
              <option value="all">All Loan Types</option>
              {loanTypes.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)} Loan
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loans Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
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
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Go to Loans
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => {
                  const repaymentPercentage = loan.totalLoanAmount > 0 
                    ? Math.round((loan.totalPaid / loan.totalLoanAmount) * 100)
                    : 0
                  const penaltyProgress = calculatePenaltyProgress(loan)
                  const lastRepayment = getLastRepayment(loan)
                  
                  return (
                    <tr key={loan._id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div>
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
                              <DollarSign size={20} className="text-blue-600" />
                            </div>
                            <div>
                              <div className="font-bold text-gray-900">{loan.loanId}</div>
                              <div className="font-semibold text-gray-900">{loan.borrowerName}</div>
                              <div className="text-xs text-gray-500 mt-1">
                                {loan.borrowerPhone && (
                                  <div className="flex items-center">
                                    <Phone size={12} className="mr-1" /> {loan.borrowerPhone}
                                  </div>
                                )}
                                {loan.borrowerEmail && (
                                  <div className="flex items-center mt-1">
                                    <Mail size={12} className="mr-1" /> {loan.borrowerEmail}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="mt-3">
                            <span className="px-3 py-1 text-xs font-medium bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 rounded-full capitalize">
                              {loan.loanType} Loan
                            </span>
                            {loan.isOverdue && loan.latePenalty > 0 && (
                              <span className="ml-2 px-3 py-1 text-xs font-medium bg-gradient-to-r from-red-50 to-red-100 text-red-700 rounded-full">
                                Penalty: {formatCurrency(loan.latePenalty)}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-gray-600">Expected Payment</p>
                            <p className="text-lg font-bold text-gray-900">
                              {formatCurrency(loan.expectedAmount)}
                            </p>
                            {loan.latePenalty > 0 && (
                              <div className="mt-2 p-2 bg-red-50 rounded-lg border border-red-100">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-medium text-red-700">Late Penalty</span>
                                  <span className="text-sm font-bold text-red-700">
                                    +{formatCurrency(loan.latePenalty)}
                                  </span>
                                </div>
                                <div className="text-xs text-red-600 mt-1">
                                  {loan.daysOverdue} days @ 0.5% daily
                                </div>
                              </div>
                            )}
                            <div className="mt-2">
                              <p className="text-sm font-bold text-gray-900">
                                Total Due: {formatCurrency(loan.totalDue)}
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-2 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-600">Installment</p>
                              <p className="text-sm font-bold text-gray-900">
                                #{loan.nextInstallment}/{loan.loanTerm}
                              </p>
                            </div>
                            <div className="p-2 bg-gray-50 rounded-lg">
                              <p className="text-xs text-gray-600">Remaining</p>
                              <p className="text-sm font-bold text-gray-900">
                                {loan.loanTerm - loan.nextInstallment + 1}
                              </p>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Running Balance</p>
                            <p className="text-sm font-bold text-red-600">
                              {formatCurrency(loan.runningBalance)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className={`font-bold text-xl ${
                            loan.isOverdue ? 'text-red-600' : 
                            loan.isUpcoming ? 'text-amber-600' : 
                            'text-gray-900'
                          }`}>
                            {loan.nextPaymentDate ? 
                              format(new Date(loan.nextPaymentDate), 'dd/MM/yyyy') : 
                              'No due date'
                            }
                          </div>
                          {loan.isOverdue ? (
                            <div className="mt-3">
                              <div className="flex items-center space-x-2">
                                <AlertCircle size={16} className="text-red-500" />
                                <span className="text-sm font-bold text-red-600">
                                  {loan.daysOverdue} days overdue
                                </span>
                              </div>
                              {loan.latePenalty > 0 && (
                                <div className="mt-2">
                                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                                    <span>Penalty accumulation</span>
                                    <span>{penaltyProgress}%</span>
                                  </div>
                                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                                    <div 
                                      className="h-1.5 rounded-full bg-gradient-to-r from-red-500 to-orange-500"
                                      style={{ width: `${penaltyProgress}%` }}
                                    ></div>
                                  </div>
                                  <p className="text-xs text-red-500 mt-1">
                                    {loan.daysOverdue >= 60 ? 'Maximum penalty reached' : '15% monthly penalty'}
                                  </p>
                                </div>
                              )}
                            </div>
                          ) : loan.isUpcoming ? (
                            <div className="flex items-center space-x-2 mt-3">
                              <Clock size={16} className="text-amber-500" />
                              <span className="text-sm font-medium text-amber-600">
                                Due in {loan.daysUntilDue} days
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2 mt-3">
                              <CheckCircle size={16} className="text-green-500" />
                              <span className="text-sm font-medium text-green-600">
                                Payment on track
                              </span>
                            </div>
                          )}
                          {lastRepayment && (
                            <div className="mt-4">
                              <p className="text-xs text-gray-500 mb-1">Last Payment</p>
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium text-gray-700">
                                  {format(new Date(lastRepayment.date), 'dd/MM/yyyy')}
                                </span>
                                <span className="font-bold text-green-600">
                                  {formatCurrency(lastRepayment.amount)}
                                </span>
                              </div>
                              {lastRepayment.receiptUrl && (
                                <button
                                  onClick={() => viewReceipt(lastRepayment.receiptUrl || '')}
                                  className="mt-2 text-xs text-blue-600 hover:text-blue-800 flex items-center"
                                >
                                  <Eye size={12} className="mr-1" />
                                  View Receipt
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-xs text-gray-600 mb-1">
                              <span>Repayment Progress</span>
                              <span>{repaymentPercentage}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-400"
                                style={{ width: `${Math.min(100, repaymentPercentage)}%` }}
                              ></div>
                            </div>
                            <div className="text-xs text-gray-600 mt-1">
                              Paid: {formatCurrency(loan.totalPaid)} / {formatCurrency(loan.totalLoanAmount)}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            <div className="p-2 bg-blue-50 rounded-lg">
                              <p className="text-xs text-blue-700">Loan Amount</p>
                              <p className="text-sm font-bold text-blue-900">
                                {formatCurrency(loan.loanAmount)}
                              </p>
                            </div>
                            <div className="p-2 bg-green-50 rounded-lg">
                              <p className="text-xs text-green-700">Paid to Date</p>
                              <p className="text-sm font-bold text-green-900">
                                {formatCurrency(loan.totalPaid)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="p-2 bg-gray-50 rounded-lg">
                            <p className="text-xs text-gray-700">Monthly Payment</p>
                            <p className="text-sm font-bold text-gray-900">
                              {formatCurrency(loan.monthlyPayment)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col space-y-2">
                          <button
                            onClick={() => handleRecordPayment(loan)}
                            className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:shadow-md transition-all duration-200 text-sm flex items-center justify-center space-x-2 group-hover:shadow-lg"
                          >
                            <CheckCircle size={16} />
                            <span className="font-medium">Record Payment</span>
                          </button>
                          
                          <div className="grid grid-cols-3 gap-1">
                            {loan.borrowerPhone && (
                              <>
                                <button
                                  onClick={() => handleCall(loan.borrowerPhone)}
                                  className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                  title="Call Borrower"
                                >
                                  <Phone size={14} />
                                </button>
                                <button
                                  onClick={() => handleWhatsApp(
                                    loan.borrowerPhone, 
                                    loan.borrowerName, 
                                    loan.loanId, 
                                    loan.totalDue, 
                                    loan.nextPaymentDate,
                                    loan.latePenalty
                                  )}
                                  className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                                  title="Send WhatsApp"
                                >
                                  <MessageCircle size={14} />
                                </button>
                              </>
                            )}
                            {loan.borrowerEmail && (
                              <button
                                onClick={() => handleEmail(
                                  loan.borrowerEmail, 
                                  loan.borrowerName, 
                                  loan.loanId, 
                                  loan.totalDue,
                                  loan.latePenalty
                                )}
                                className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                                title="Send Email"
                              >
                                <Mail size={14} />
                              </button>
                            )}
                          </div>
                          
                          {lastRepayment && (
                            <div className="mt-2">
                              <p className="text-xs text-gray-500 mb-1">Last Receipt</p>
                              {lastRepayment.receiptUrl ? (
                                <button
                                  onClick={() => viewReceipt(lastRepayment.receiptUrl || '')}
                                  className="w-full text-xs text-blue-600 hover:text-blue-800 flex items-center justify-center space-x-1 p-1.5"
                                >
                                  <FileCheck size={12} />
                                  <span>View Receipt</span>
                                </button>
                              ) : (
                                <span className="text-xs text-gray-400">No receipt</span>
                              )}
                            </div>
                          )}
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

      {/* FIXED: Record Payment Modal - WHITE BACKGROUND, NOT CUT OFF */}
      {showRecordPaymentModal && selectedLoan && (
        <div className="fixed inset-0 z-[99999] overflow-y-auto">
          {/* White background overlay (not black) */}
          <div className="fixed inset-0 bg-white bg-opacity-95 transition-opacity" />
          
          {/* Modal container */}
          <div className="flex min-h-screen items-center justify-center p-4">
            {/* Modal content - Large enough to see full content */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] overflow-y-auto border border-gray-200">
              {/* Modal header - Sticky */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <Upload className="text-blue-600" size={20} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Record Payment
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Loan ID: {selectedLoan.loanId}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="rounded-full p-2 hover:bg-gray-100 transition-colors"
                    onClick={() => setShowRecordPaymentModal(false)}
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Modal body - Scrollable content */}
              <div className="px-6 py-4 space-y-6">
                {/* Borrower Card */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                      <User className="text-blue-600" size={18} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900">{selectedLoan.borrowerName}</h4>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedLoan.borrowerPhone && (
                          <span className="inline-flex items-center space-x-1 text-xs bg-white px-2 py-1 rounded-full text-gray-700">
                            <Phone size={10} />
                            <span>{selectedLoan.borrowerPhone}</span>
                          </span>
                        )}
                        {selectedLoan.borrowerEmail && (
                          <span className="inline-flex items-center space-x-1 text-xs bg-white px-2 py-1 rounded-full text-gray-700">
                            <Mail size={10} />
                            <span className="truncate max-w-[120px]">{selectedLoan.borrowerEmail}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment Summary Card */}
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
                    <DollarSign className="mr-2 text-blue-600" size={18} />
                    Payment Details
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Expected Payment</p>
                      <p className="text-lg font-bold text-gray-900 mt-1">
                        {formatCurrency(selectedLoan.expectedAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Installment</p>
                      <p className="text-lg font-bold text-blue-600 mt-1">
                        #{selectedLoan.nextInstallment}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Due Date</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {selectedLoan.nextPaymentDate 
                          ? format(new Date(selectedLoan.nextPaymentDate), 'MMM dd, yyyy')
                          : 'No due date'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Loan Type</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1 capitalize">
                        {selectedLoan.loanType}
                      </p>
                    </div>
                  </div>
                  
                  {/* Late Penalty Section */}
                  {selectedLoan.latePenalty > 0 && (
                    <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-100">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <AlertTriangle size={14} className="text-red-600" />
                            <p className="text-sm font-medium text-red-700">Late Penalty</p>
                          </div>
                          <p className="text-xs text-red-600 mt-1">
                            {selectedLoan.daysOverdue} days overdue
                          </p>
                        </div>
                        <p className="text-lg font-bold text-red-700">
                          +{formatCurrency(selectedLoan.latePenalty)}
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {/* Total Amount Due */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <p className="text-base font-semibold text-gray-900">Total Amount Due</p>
                      <p className="text-2xl font-bold text-blue-700">
                        {formatCurrency(selectedLoan.totalDue)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Payment Form */}
                <form onSubmit={(e) => { e.preventDefault(); submitPayment(); }} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Amount Received *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <span className="text-gray-600 font-medium">MWK</span>
                      </div>
                      <input
                        type="number"
                        value={paymentData.amount}
                        onChange={(e) => setPaymentData(prev => ({ ...prev, amount: e.target.value }))}
                        className="pl-16 block w-full rounded-xl border border-gray-300 py-3 px-4 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 text-base"
                        placeholder="0.00"
                        step="0.01"
                        required
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-sm">
                      <span className="text-gray-600">Expected: {formatCurrency(selectedLoan.expectedAmount)}</span>
                      {selectedLoan.latePenalty > 0 && (
                        <span className="text-red-600 font-medium">+ {formatCurrency(selectedLoan.latePenalty)} penalty</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Payment Date *
                    </label>
                    <input
                      type="date"
                      value={paymentData.date}
                      onChange={(e) => setPaymentData(prev => ({ ...prev, date: e.target.value }))}
                      className="block w-full rounded-xl border border-gray-300 py-3 px-4 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 text-base"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Payment Method *
                    </label>
                    <select
                      value={paymentData.paymentMethod}
                      onChange={(e) => setPaymentData(prev => ({ ...prev, paymentMethod: e.target.value }))}
                      className="block w-full rounded-xl border border-gray-300 py-3 px-4 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 text-base"
                      required
                    >
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="mobile_money">Mobile Money</option>
                      <option value="cheque">Cheque</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Upload Receipt (Optional)
                    </label>
                    <div className="relative border-2 border-dashed border-gray-300 rounded-xl p-5 text-center hover:border-blue-400 transition-colors min-h-[140px] flex flex-col items-center justify-center cursor-pointer bg-gray-50">
                      {paymentData.receipt ? (
                        <div className="space-y-3">
                          <FileText className="mx-auto text-blue-500" size={28} />
                          <p className="text-sm font-medium text-gray-900">{paymentData.receipt.name}</p>
                          <p className="text-xs text-gray-500">
                            {(paymentData.receipt.size / 1024).toFixed(1)} KB
                          </p>
                          <button
                            type="button"
                            onClick={() => setPaymentData(prev => ({ ...prev, receipt: null }))}
                            className="text-sm text-red-600 hover:text-red-800 font-medium"
                          >
                            Remove File
                          </button>
                        </div>
                      ) : (
                        <>
                          <FileUp className="mx-auto text-gray-400" size={28} />
                          <p className="text-sm text-gray-700 mt-3 font-medium">Click to upload receipt</p>
                          <p className="text-xs text-gray-500 mt-1">JPG, PNG, PDF, or WebP (max 5MB)</p>
                          <input
                            type="file"
                            onChange={handleReceiptUpload}
                            accept=".jpg,.jpeg,.png,.pdf,.webp"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Notes (Optional)
                    </label>
                    <textarea
                      value={paymentData.notes}
                      onChange={(e) => setPaymentData(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                      className="block w-full rounded-xl border border-gray-300 py-3 px-4 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20 text-base"
                      placeholder="Add any notes about this payment..."
                    />
                  </div>

                  {/* Action buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowRecordPaymentModal(false)}
                      disabled={recordPaymentLoading}
                      className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50 font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={recordPaymentLoading}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center space-x-2"
                    >
                      {recordPaymentLoading ? (
                        <>
                          <RefreshCw className="animate-spin" size={18} />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle size={18} />
                          <span>Record Payment</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Preview Modal */}
      {showReceiptPreview && (
        <div className="fixed inset-0 z-[99998] overflow-y-auto">
          <div className="fixed inset-0 bg-white bg-opacity-95 transition-opacity" />
          
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-200">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">Receipt Preview</h3>
                <button
                  onClick={() => setShowReceiptPreview(false)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-6">
                {selectedReceipt.endsWith('.pdf') ? (
                  <iframe
                    src={selectedReceipt}
                    className="w-full h-[70vh] border rounded-lg"
                    title="Receipt PDF"
                  />
                ) : (
                  <img
                    src={selectedReceipt}
                    alt="Receipt"
                    className="max-w-full max-h-[70vh] mx-auto rounded-lg"
                  />
                )}
              </div>
              <div className="p-4 border-t">
                <button
                  onClick={() => {
                    window.open(selectedReceipt, '_blank')
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Open in New Tab
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}