// app/approved/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, CheckCircle, TrendingUp, Download, Eye, RefreshCw, Filter, X } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, parseISO } from 'date-fns'

interface Loan {
  _id: string
  loanId: string
  borrowerName: string
  borrowerEmail: string
  borrowerPhone: string
  loanAmount: number
  interestRate: number
  loanType: string
  status: string
  approvedDate?: string
  disbursedDate?: string
  applicationDate: string
  addressLocation: string
  runningBalance: number
  totalPaid: number
  monthlyPayment: number
  loanTerm: number
  purpose: string
  employmentStatus: string
  monthlyIncome: number
  collateral?: string
  notes?: string
  statusHistory?: Array<{
    status: string
    changedBy: string
    changedAt: string
    notes: string
  }>
}

interface LoanStats {
  totalApproved: number
  totalDisbursed: number
  pendingDisbursement: number
  averageLoanAmount: number
  activeLoansCount: number
  approvedLoansCount: number
}

export default function ApprovedLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [stats, setStats] = useState<LoanStats>({
    totalApproved: 0,
    totalDisbursed: 0,
    pendingDisbursement: 0,
    averageLoanAmount: 0,
    activeLoansCount: 0,
    approvedLoansCount: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    loanType: 'all',
    minAmount: '',
    maxAmount: '',
    dateFrom: '',
    dateTo: ''
  })
  const [selectedStatus, setSelectedStatus] = useState<string>('approved,active')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const fetchApprovedLoans = useCallback(async () => {
    setLoading(true)
    try {
      // Build query params
      const params = new URLSearchParams({
        status: selectedStatus,
        sort: '-approvedDate'
      })

      // Add filters if they exist
      if (filters.loanType !== 'all') params.append('loanType', filters.loanType)
      if (filters.minAmount) params.append('minAmount', filters.minAmount)
      if (filters.maxAmount) params.append('maxAmount', filters.maxAmount)
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom)
      if (filters.dateTo) params.append('dateTo', filters.dateTo)

      const response = await fetch(`/api/loans/approved?${params.toString()}`)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      if (result.success) {
        setLoans(result.data)
        
        // Calculate stats
        const approvedLoans = result.data.filter((loan: Loan) => loan.status === 'approved')
        const activeLoans = result.data.filter((loan: Loan) => loan.status === 'active')
        
        const totalApproved = result.data.reduce((sum: number, loan: Loan) => sum + loan.loanAmount, 0)
        const totalDisbursed = activeLoans.reduce((sum: number, loan: Loan) => sum + loan.loanAmount, 0)
        const averageLoanAmount = result.data.length > 0 ? totalApproved / result.data.length : 0
        
        setStats({
          totalApproved,
          totalDisbursed,
          pendingDisbursement: totalApproved - totalDisbursed,
          averageLoanAmount,
          activeLoansCount: activeLoans.length,
          approvedLoansCount: approvedLoans.length
        })
      } else {
        console.error('API returned error:', result.error)
      }
    } catch (error) {
      console.error('Failed to fetch approved loans:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedStatus, filters])

  useEffect(() => {
    fetchApprovedLoans()
  }, [fetchApprovedLoans])

  const handleStatusFilter = (status: string) => {
    setSelectedStatus(status)
  }

  const handleClearFilters = () => {
    setFilters({
      loanType: 'all',
      minAmount: '',
      maxAmount: '',
      dateFrom: '',
      dateTo: ''
    })
  }

  const filteredLoans = loans.filter(loan => 
    loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.addressLocation.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800 border border-green-200',
    approved: 'bg-blue-100 text-blue-800 border border-blue-200',
    pending: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    rejected: 'bg-red-100 text-red-800 border border-red-200',
    defaulted: 'bg-red-100 text-red-800 border border-red-200',
    completed: 'bg-gray-100 text-gray-800 border border-gray-200',
    overdue: 'bg-orange-100 text-orange-800 border border-orange-200'
  }

  const handleStatusUpdate = async (loanId: string, newStatus: string) => {
    setUpdatingStatus(true)
    try {
      const response = await fetch('/api/loans/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          loanId, 
          status: newStatus, 
          notes: `Status changed from ${selectedLoan?.status} to ${newStatus}`,
          userId: 'admin'
        })
      })
      
      const result = await response.json()
      if (result.success) {
        alert('Status updated successfully!')
        setShowStatusModal(false)
        fetchApprovedLoans() // Refresh data
      } else {
        alert(`Failed to update status: ${result.error}`)
      }
    } catch (error) {
      console.error('Failed to update status:', error)
      alert('Failed to update status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const exportApprovedLoans = async () => {
    try {
      const csvContent = [
        ['Loan ID', 'Borrower Name', 'Email', 'Phone', 'Location', 'Loan Amount', 'Interest Rate', 'Loan Type', 'Status', 'Approved Date', 'Disbursed Date', 'Monthly Payment', 'Running Balance', 'Total Paid'],
        ...filteredLoans.map(loan => [
          loan.loanId,
          loan.borrowerName,
          loan.borrowerEmail,
          loan.borrowerPhone,
          loan.addressLocation,
          formatCurrency(loan.loanAmount),
          `${loan.interestRate}%`,
          loan.loanType,
          loan.status === 'active' ? 'Disbursed' : 'Pending Disbursement',
          loan.approvedDate ? format(parseISO(loan.approvedDate), 'yyyy-MM-dd') : '',
          loan.disbursedDate ? format(parseISO(loan.disbursedDate), 'yyyy-MM-dd') : '',
          formatCurrency(loan.monthlyPayment),
          formatCurrency(loan.runningBalance),
          formatCurrency(loan.totalPaid)
        ])
      ].map(row => row.join(',')).join('\n')
      
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `approved_loans_${format(new Date(), 'yyyy-MM-dd')}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed')
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Approved Loans</h1>
          <p className="text-gray-600">Manage disbursed and ready-to-disburse loans</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200"
          >
            <Filter size={18} />
            <span>Filters</span>
          </button>
          <button 
            onClick={fetchApprovedLoans}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button 
            onClick={exportApprovedLoans}
            disabled={loading || loans.length === 0}
            className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50"
          >
            <Download size={18} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="mb-6">
        <div className="flex space-x-2 overflow-x-auto pb-2">
          <button
            onClick={() => handleStatusFilter('approved,active')}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedStatus === 'approved,active' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Approved
          </button>
          <button
            onClick={() => handleStatusFilter('approved')}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedStatus === 'approved' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Pending Disbursement
          </button>
          <button
            onClick={() => handleStatusFilter('active')}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedStatus === 'active' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Disbursed (Active)
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by loan ID, borrower name, email, or location..."
            className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-6 bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-900">Filter Loans</h3>
            <div className="flex space-x-2">
              <button
                onClick={handleClearFilters}
                className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1 hover:bg-gray-100 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Loan Type
              </label>
              <select
                value={filters.loanType}
                onChange={(e) => setFilters({...filters, loanType: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="personal">Personal</option>
                <option value="business">Business</option>
                <option value="mortgage">Mortgage</option>
                <option value="auto">Auto</option>
                <option value="education">Education</option>
                <option value="group">Group</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Amount (MWK)
              </label>
              <input
                type="number"
                value={filters.minAmount}
                onChange={(e) => setFilters({...filters, minAmount: e.target.value})}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Amount (MWK)
              </label>
              <input
                type="number"
                value={filters.maxAmount}
                onChange={(e) => setFilters({...filters, maxAmount: e.target.value})}
                placeholder="Any"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Approved Date Range
              </label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                placeholder="From"
              />
              <input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="To"
              />
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Approved</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalApproved)}</p>
              <p className="text-sm text-gray-600 mt-1">{stats.approvedLoansCount + stats.activeLoansCount} loans</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <CheckCircle className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Disbursed Amount</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(stats.totalDisbursed)}</p>
              <p className="text-sm text-gray-600 mt-1">
                {stats.activeLoansCount} loans disbursed
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Disbursement</p>
              <p className="text-2xl font-bold text-yellow-600">
                {formatCurrency(stats.pendingDisbursement)}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {stats.approvedLoansCount} loans pending
              </p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <CheckCircle className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Approved Loans Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan ID</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower Details</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan Details</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    {searchTerm || Object.values(filters).some(f => f !== '' && f !== 'all') 
                      ? 'No loans match your search criteria' 
                      : 'No approved loans found'}
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => (
                  <tr key={loan._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{loan.loanId}</div>
                      <div className="text-sm text-gray-500">
                        {loan.approvedDate ? format(parseISO(loan.approvedDate), 'MMM dd, yyyy') : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{loan.borrowerName}</div>
                      <div className="text-sm text-gray-500">{loan.borrowerEmail}</div>
                      <div className="text-sm text-gray-500">{loan.borrowerPhone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{formatCurrency(loan.loanAmount)}</div>
                      <div className="text-sm text-gray-500">
                        {loan.interestRate}% • {loan.loanTerm} months • {loan.loanType}
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        Monthly: {formatCurrency(loan.monthlyPayment)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900">{loan.addressLocation}</div>
                      <div className="text-sm text-gray-500">
                        Balance: {formatCurrency(loan.runningBalance)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[loan.status] || 'bg-gray-100 text-gray-800'}`}>
                        {loan.status === 'active' ? 'Disbursed' : 
                         loan.status === 'approved' ? 'Pending Disbursement' : 
                         loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                      </span>
                      {loan.disbursedDate && (
                        <div className="text-xs text-gray-500 mt-1">
                          Disbursed: {format(parseISO(loan.disbursedDate), 'MMM dd')}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedLoan(loan)
                            setShowStatusModal(true)
                          }}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm whitespace-nowrap"
                          disabled={updatingStatus}
                        >
                          {updatingStatus && selectedLoan?._id === loan._id ? 'Updating...' : 'Update Status'}
                        </button>
                        <button 
                          onClick={() => {
                            window.location.href = `/loans/${loan.loanId}`
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} className="text-gray-600" />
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

      {/* Status Update Modal */}
      {showStatusModal && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Update Loan Status</h3>
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                  disabled={updatingStatus}
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6">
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
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-medium">{formatCurrency(selectedLoan.loanAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Current Status</p>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[selectedLoan.status] || 'bg-gray-100 text-gray-800'}`}>
                      {selectedLoan.status}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Select New Status</h4>
                <div className="grid grid-cols-1 gap-3">
                  {selectedLoan.status !== 'active' && (
                    <button
                      onClick={() => handleStatusUpdate(selectedLoan.loanId, 'active')}
                      disabled={updatingStatus}
                      className="px-4 py-3 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Mark as Active (Disbursed)
                      <p className="text-sm text-green-600 mt-1">Will set disbursement date to today</p>
                    </button>
                  )}
                  
                  {selectedLoan.status === 'active' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(selectedLoan.loanId, 'completed')}
                        disabled={updatingStatus}
                        className="px-4 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Mark as Completed
                        <p className="text-sm text-blue-600 mt-1">Loan fully repaid</p>
                      </button>
                      
                      <button
                        onClick={() => handleStatusUpdate(selectedLoan.loanId, 'overdue')}
                        disabled={updatingStatus}
                        className="px-4 py-3 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Mark as Overdue
                        <p className="text-sm text-orange-600 mt-1">Payments are late</p>
                      </button>
                    </>
                  )}
                  
                  <button
                    onClick={() => handleStatusUpdate(selectedLoan.loanId, 'defaulted')}
                    disabled={updatingStatus}
                    className="px-4 py-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Mark as Defaulted
                    <p className="text-sm text-red-600 mt-1">Loan has defaulted</p>
                  </button>
                  
                  <button
                    onClick={() => handleStatusUpdate(selectedLoan.loanId, 'rejected')}
                    disabled={updatingStatus}
                    className="px-4 py-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Mark as Rejected
                    <p className="text-sm text-red-600 mt-1">Cancel approval</p>
                  </button>
                  
                  <button
                    onClick={() => setShowStatusModal(false)}
                    disabled={updatingStatus}
                    className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}