'use client'

// IMPORTANT: This tells Next.js this page should NOT use the default layout
export const dynamic = 'force-dynamic'
export const revalidate = 0

import { useState, useEffect } from 'react'
import { 
  DollarSign, Calendar, CheckCircle, AlertCircle, Clock, TrendingUp, 
  RefreshCw, Search, Phone, Mail, MessageCircle, Eye, FileText, 
  Download, User, FileUp, AlertTriangle, 
  CreditCard, FileCheck, X, Upload, Receipt, ArrowLeft, Home, Menu
} from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, addDays, differenceInDays } from 'date-fns'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Repayment {
  _id?: string
  installmentNumber: number
  amount: number
  date: string
  dueDate: string
  paymentMethod: string
  status: string
  notes?: string
  receiptUrl?: string | null
  recordedAt: string
  daysOverdue?: number
  penaltyAmount?: number
}

interface ActiveLoan {
  _id: string
  loanId: string
  borrowerName: string
  borrowerEmail: string
  borrowerPhone: string
  loanAmount: number
  loanType: string
  status: string
  runningBalance: number
  totalPaid: number
  monthlyPayment: number
  expectedAmount: number
  nextInstallment: number
  isOverdue: boolean
  daysOverdue: number
  isUpcoming: boolean
  daysUntilDue: number
  nextPaymentDate: string
  latePenalty: number
  totalDue: number
  loanTerm: number
  totalLoanAmount: number
  disbursementDate: string
  repayments: Repayment[]
}

export default function RepaymentsPage() {
  const router = useRouter()
  const [activeLoans, setActiveLoans] = useState<ActiveLoan[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  // Record Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedLoan, setSelectedLoan] = useState<ActiveLoan | null>(null)
  const [submitting, setSubmitting] = useState(false)
  
  // Receipt Preview Modal
  const [showReceiptModal, setShowReceiptModal] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState<string>('')
  
  // Payment Form State
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentDate: format(new Date(), 'yyyy-MM-dd'),
    paymentMethod: 'cash',
    notes: '',
    receiptFile: null as File | null
  })

  // Fetch active loans
  const fetchActiveLoans = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/repayments')
      const result = await response.json()
      
      if (result.success) {
        setActiveLoans(result.data.loans || [])
      }
    } catch (error) {
      console.error('Failed to fetch loans:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveLoans()
  }, [])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showPaymentModal || showReceiptModal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [showPaymentModal, showReceiptModal])

  // Filter loans
  const filteredLoans = activeLoans.filter(loan => {
    const matchesSearch = 
      loan.loanId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrowerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.borrowerPhone?.includes(searchTerm) ||
      loan.borrowerEmail?.toLowerCase().includes(searchTerm.toLowerCase())
    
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

  // Get unique loan types for filter
  const loanTypes = Array.from(new Set(activeLoans.map(loan => loan.loanType).filter(Boolean)))

  // Open payment modal
  const openPaymentModal = (loan: ActiveLoan) => {
    setSelectedLoan(loan)
    setPaymentForm({
      amount: loan.totalDue.toString(),
      paymentDate: format(new Date(), 'yyyy-MM-dd'),
      paymentMethod: 'cash',
      notes: `Payment for loan ${loan.loanId} - Installment #${loan.nextInstallment}`,
      receiptFile: null
    })
    setShowPaymentModal(true)
  }

  // Handle receipt upload
  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Receipt file must be less than 5MB')
      return
    }
    
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'image/webp']
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image (JPG, PNG, WebP) or PDF file')
      return
    }
    
    setPaymentForm(prev => ({ ...prev, receiptFile: file }))
  }

  // Submit payment
  const submitPayment = async () => {
    if (!selectedLoan) return
    if (!paymentForm.amount || parseFloat(paymentForm.amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }
    if (!paymentForm.paymentDate) {
      alert('Please select payment date')
      return
    }

    setSubmitting(true)
    
    try {
      const formData = new FormData()
      formData.append('loanId', selectedLoan.loanId)
      formData.append('amount', paymentForm.amount)
      formData.append('paymentDate', paymentForm.paymentDate)
      formData.append('paymentMethod', paymentForm.paymentMethod)
      formData.append('notes', paymentForm.notes)
      formData.append('borrowerName', selectedLoan.borrowerName)
      formData.append('installmentNumber', selectedLoan.nextInstallment.toString())
      
      if (paymentForm.receiptFile) {
        formData.append('receipt', paymentForm.receiptFile)
      }

      const response = await fetch('/api/repayments/record-payment', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (result.success) {
        alert(`✅ Payment recorded successfully!\n\nLoan: ${selectedLoan.loanId}\nAmount: MWK ${parseFloat(paymentForm.amount).toLocaleString()}`)
        setShowPaymentModal(false)
        setSelectedLoan(null)
        setPaymentForm({
          amount: '',
          paymentDate: format(new Date(), 'yyyy-MM-dd'),
          paymentMethod: 'cash',
          notes: '',
          receiptFile: null
        })
        fetchActiveLoans()
      } else {
        alert(`❌ Error: ${result.error || 'Failed to record payment'}`)
      }
    } catch (error: any) {
      console.error('Payment error:', error)
      alert(`❌ Error: ${error.message || 'Failed to record payment'}`)
    } finally {
      setSubmitting(false)
    }
  }

  // View receipt
  const viewReceipt = (receiptUrl: string) => {
    setSelectedReceipt(receiptUrl)
    setShowReceiptModal(true)
  }

  // Communication handlers
  const handleWhatsApp = (phone: string, name: string, loanId: string, amount: number) => {
    const cleanPhone = phone.replace(/\D/g, '')
    const message = `Dear ${name},\n\nPayment reminder for loan ${loanId}.\nAmount due: MWK ${amount.toLocaleString()}\n\nPlease make your payment to avoid additional charges.\n\nThank you,\nCaled Finance`
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank')
  }

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_blank')
  }

  const handleEmail = (email: string, name: string, loanId: string, amount: number) => {
    const subject = `Payment Reminder - Loan ${loanId}`
    const body = `Dear ${name},\n\nThis is a reminder that your payment of MWK ${amount.toLocaleString()} for loan ${loanId} is due.\n\nPlease make payment at your earliest convenience.\n\nBest regards,\nCaled Finance Team`
    window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank')
  }

  // Export to CSV
  const exportToCSV = () => {
    if (filteredLoans.length === 0) {
      alert('No data to export')
      return
    }
    
    const headers = ['Loan ID', 'Borrower', 'Phone', 'Email', 'Amount Due', 'Due Date', 'Status', 'Days', 'Penalty', 'Total Due']
    const rows = filteredLoans.map(loan => [
      loan.loanId,
      loan.borrowerName,
      loan.borrowerPhone || '',
      loan.borrowerEmail || '',
      loan.expectedAmount,
      format(new Date(loan.nextPaymentDate), 'dd/MM/yyyy'),
      loan.isOverdue ? 'Overdue' : loan.isUpcoming ? 'Upcoming' : 'Active',
      loan.isOverdue ? loan.daysOverdue : loan.daysUntilDue,
      loan.latePenalty,
      loan.totalDue
    ])
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `repayments_${format(new Date(), 'yyyy-MM-dd')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Calculate statistics
  const statistics = {
    totalLoans: activeLoans.length,
    totalOverdue: activeLoans.filter(l => l.isOverdue).length,
    totalUpcoming: activeLoans.filter(l => l.isUpcoming).length,
    totalDueAmount: activeLoans.reduce((sum, l) => sum + l.totalDue, 0),
    totalOverdueAmount: activeLoans.filter(l => l.isOverdue).reduce((sum, l) => sum + l.totalDue, 0),
    totalLatePenalties: activeLoans.reduce((sum, l) => sum + l.latePenalty, 0),
    totalPaid: activeLoans.reduce((sum, l) => sum + l.totalPaid, 0),
    totalExpected: activeLoans.reduce((sum, l) => sum + l.expectedAmount, 0)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Custom Header - No sidebar, just a simple top bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link 
                href="/"
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft size={20} />
                <span className="text-sm font-medium">Back to Dashboard</span>
              </Link>
              <div className="h-6 w-px bg-gray-200 hidden sm:block" />
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-gray-900">Repayments</h1>
                <p className="text-sm text-gray-600">Record payments and upload receipts</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={fetchActiveLoans}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
              >
                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                <span className="text-sm font-medium hidden sm:inline">Refresh</span>
              </button>
              
              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="sm:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
          
          {/* Mobile title - visible only on small screens */}
          <div className="sm:hidden mt-3">
            <h1 className="text-xl font-bold text-gray-900">Repayments</h1>
            <p className="text-sm text-gray-600">Record payments and upload receipts</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Due This Month</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(statistics.totalExpected)}</p>
                <p className="text-xs text-gray-500 mt-1">{statistics.totalLoans} active loans</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <Calendar className="text-blue-600" size={24} />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(statistics.totalOverdueAmount)}</p>
                <p className="text-xs text-gray-500 mt-1">{statistics.totalOverdue} loans overdue</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <AlertCircle className="text-red-600" size={24} />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Penalties</p>
                <p className="text-2xl font-bold text-amber-600">{formatCurrency(statistics.totalLatePenalties)}</p>
                <p className="text-xs text-gray-500 mt-1">15% monthly rate</p>
              </div>
              <div className="p-3 bg-amber-50 rounded-lg">
                <AlertTriangle className="text-amber-600" size={24} />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Upcoming</p>
                <p className="text-2xl font-bold text-emerald-600">{statistics.totalUpcoming}</p>
                <p className="text-xs text-gray-500 mt-1">Due within 7 days</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-lg">
                <Clock className="text-emerald-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by loan ID, borrower, phone, email..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div className="flex flex-wrap gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">All Status</option>
                <option value="overdue">Overdue</option>
                <option value="upcoming">Upcoming</option>
                <option value="penalty">With Penalties</option>
              </select>
              
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="all">All Loan Types</option>
                {loanTypes.map(type => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
              
              <button
                onClick={exportToCSV}
                disabled={filteredLoans.length === 0}
                className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                <Download size={18} />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            </div>
          </div>
        </div>

        {/* Loans Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower & Loan</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Details</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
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
                        <span className="text-gray-600">Loading repayments...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredLoans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                          <Receipt size={24} className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No repayments found</h3>
                        <p className="text-gray-600">No active loans require repayments at this time</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredLoans.map((loan) => (
                    <tr key={loan._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center flex-shrink-0">
                            <User size={20} className="text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{loan.borrowerName}</div>
                            <div className="text-sm text-gray-600">{loan.loanId}</div>
                            <div className="flex items-center space-x-2 mt-2">
                              <span className="px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full capitalize">
                                {loan.loanType}
                              </span>
                              <span className="text-xs text-gray-500">
                                #{loan.nextInstallment}/{loan.loanTerm}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div>
                            <p className="text-sm text-gray-600">Expected</p>
                            <p className="text-lg font-bold text-gray-900">{formatCurrency(loan.expectedAmount)}</p>
                          </div>
                          {loan.latePenalty > 0 && (
                            <div className="bg-red-50 px-3 py-2 rounded-lg">
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-red-700">Penalty</span>
                                <span className="text-sm font-bold text-red-700">+{formatCurrency(loan.latePenalty)}</span>
                              </div>
                            </div>
                          )}
                          <div className="bg-gray-50 px-3 py-2 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-700">Total Due</span>
                              <span className="text-sm font-bold text-blue-700">{formatCurrency(loan.totalDue)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className={`font-semibold ${
                            loan.isOverdue ? 'text-red-600' : 
                            loan.isUpcoming ? 'text-amber-600' : 
                            'text-gray-900'
                          }`}>
                            {format(new Date(loan.nextPaymentDate), 'dd MMM yyyy')}
                          </div>
                          {loan.isOverdue ? (
                            <div className="flex items-center mt-2">
                              <AlertCircle size={14} className="text-red-500 mr-1" />
                              <span className="text-sm font-medium text-red-600">
                                {loan.daysOverdue} days overdue
                              </span>
                            </div>
                          ) : loan.isUpcoming ? (
                            <div className="flex items-center mt-2">
                              <Clock size={14} className="text-amber-500 mr-1" />
                              <span className="text-sm font-medium text-amber-600">
                                Due in {loan.daysUntilDue} days
                              </span>
                            </div>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-xs text-gray-600 mb-1">
                              <span>Repayment</span>
                              <span>
                                {loan.totalLoanAmount > 0 
                                  ? Math.round((loan.totalPaid / loan.totalLoanAmount) * 100)
                                  : 0}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-400"
                                style={{ 
                                  width: `${loan.totalLoanAmount > 0 
                                    ? Math.min(100, (loan.totalPaid / loan.totalLoanAmount) * 100)
                                    : 0}%` 
                                }}
                              />
                            </div>
                          </div>
                          
                          {loan.repayments && loan.repayments.length > 0 && (
                            <div>
                              <p className="text-xs text-gray-500 mb-1">Last Payment</p>
                              <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                                <span className="text-xs text-gray-700">
                                  {format(new Date(loan.repayments[loan.repayments.length - 1].date), 'dd MMM')}
                                </span>
                                <span className="text-xs font-bold text-green-600">
                                  {formatCurrency(loan.repayments[loan.repayments.length - 1].amount)}
                                </span>
                                {loan.repayments[loan.repayments.length - 1].receiptUrl && (
                                  <button
                                    onClick={() => viewReceipt(loan.repayments[loan.repayments.length - 1].receiptUrl!)}
                                    className="text-blue-600 hover:text-blue-800"
                                  >
                                    <Eye size={14} />
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col space-y-2">
                          <button
                            onClick={() => openPaymentModal(loan)}
                            className="px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                          >
                            <CheckCircle size={16} />
                            <span>Record Payment</span>
                          </button>
                          
                          <div className="flex items-center space-x-1">
                            {loan.borrowerPhone && (
                              <>
                                <button
                                  onClick={() => handleCall(loan.borrowerPhone)}
                                  className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                                  title="Call"
                                >
                                  <Phone size={16} />
                                </button>
                                <button
                                  onClick={() => handleWhatsApp(
                                    loan.borrowerPhone, 
                                    loan.borrowerName, 
                                    loan.loanId, 
                                    loan.totalDue
                                  )}
                                  className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                                  title="WhatsApp"
                                >
                                  <MessageCircle size={16} />
                                </button>
                              </>
                            )}
                            {loan.borrowerEmail && (
                              <button
                                onClick={() => handleEmail(
                                  loan.borrowerEmail, 
                                  loan.borrowerName, 
                                  loan.loanId, 
                                  loan.totalDue
                                )}
                                className="p-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors"
                                title="Email"
                              >
                                <Mail size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ========== RECORD PAYMENT MODAL - CLEAN WHITE DESIGN ========== */}
      {showPaymentModal && selectedLoan && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Receipt className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Record Payment</h3>
                    <p className="text-sm text-gray-500">Loan #{selectedLoan.loanId}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowPaymentModal(false)
                    setSelectedLoan(null)
                    setPaymentForm({
                      amount: '',
                      paymentDate: format(new Date(), 'yyyy-MM-dd'),
                      paymentMethod: 'cash',
                      notes: '',
                      receiptFile: null
                    })
                  }}
                  className="rounded-full p-2 hover:bg-gray-100 transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-80px)]">
              {/* Borrower Summary */}
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm">
                    <User className="text-gray-700" size={20} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{selectedLoan.borrowerName}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      {selectedLoan.borrowerPhone && (
                        <span className="text-xs text-gray-600">{selectedLoan.borrowerPhone}</span>
                      )}
                      {selectedLoan.borrowerEmail && (
                        <>
                          <span className="text-gray-300">•</span>
                          <span className="text-xs text-gray-600">{selectedLoan.borrowerEmail}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-blue-900 mb-3">Payment Summary</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-800">Expected Payment:</span>
                    <span className="font-medium text-blue-900">{formatCurrency(selectedLoan.expectedAmount)}</span>
                  </div>
                  {selectedLoan.latePenalty > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-red-700">Late Penalty:</span>
                      <span className="font-medium text-red-700">+{formatCurrency(selectedLoan.latePenalty)}</span>
                    </div>
                  )}
                  <div className="pt-2 mt-2 border-t border-blue-200">
                    <div className="flex justify-between">
                      <span className="font-semibold text-blue-900">Total Due:</span>
                      <span className="text-lg font-bold text-blue-700">{formatCurrency(selectedLoan.totalDue)}</span>
                    </div>
                  </div>
                  <div className="text-xs text-blue-700 bg-white bg-opacity-50 rounded-lg px-3 py-2 mt-2">
                    Installment #{selectedLoan.nextInstallment} of {selectedLoan.loanTerm}
                  </div>
                </div>
              </div>

              {/* Payment Form */}
              <form onSubmit={(e) => { e.preventDefault(); submitPayment(); }} className="space-y-4">
                {/* Amount Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount Received <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">MWK</span>
                    <input
                      type="number"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: e.target.value }))}
                      className="w-full pl-14 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                </div>

                {/* Payment Date Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="date"
                      value={paymentForm.paymentDate}
                      onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentDate: e.target.value }))}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Payment Method Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={paymentForm.paymentMethod}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    required
                  >
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="cheque">Cheque</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Receipt Upload Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload Receipt (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      onChange={handleReceiptUpload}
                      accept=".jpg,.jpeg,.png,.pdf,.webp"
                      className="hidden"
                      id="receipt-upload"
                    />
                    <label
                      htmlFor="receipt-upload"
                      className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      {paymentForm.receiptFile ? (
                        <div className="flex items-center space-x-2">
                          <FileText className="text-blue-600" size={20} />
                          <span className="text-sm text-gray-700 truncate max-w-[200px]">
                            {paymentForm.receiptFile.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            ({(paymentForm.receiptFile.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Upload className="text-gray-400" size={20} />
                          <span className="text-sm text-gray-600">Click to upload receipt</span>
                          <span className="text-xs text-gray-400">(JPG, PNG, PDF, max 5MB)</span>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                {/* Notes Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={paymentForm.notes}
                    onChange={(e) => setPaymentForm(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Add any notes about this payment..."
                  />
                </div>

                {/* Form Actions */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false)
                      setSelectedLoan(null)
                      setPaymentForm({
                        amount: '',
                        paymentDate: format(new Date(), 'yyyy-MM-dd'),
                        paymentMethod: 'cash',
                        notes: '',
                        receiptFile: null
                      })
                    }}
                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {submitting ? (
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
      )}

      {/* Receipt Preview Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Receipt Preview</h3>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="rounded-full p-2 hover:bg-gray-100 transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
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
            <div className="p-4 border-t border-gray-200">
              <button
                onClick={() => window.open(selectedReceipt, '_blank')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Open in New Tab
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}