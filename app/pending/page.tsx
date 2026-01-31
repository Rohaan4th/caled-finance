// app/pending/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Search, Clock, CheckCircle, XCircle, AlertCircle, MoreVertical, Eye, FileText, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'

interface Loan {
  _id: string
  loanId: string
  borrowerName: string
  borrowerEmail: string
  loanAmount: number
  interestRate: number
  loanType: string
  status: string
  applicationDate: string
  purpose?: string
  employmentStatus?: string
  monthlyIncome?: number
  collateral?: string
}

export default function PendingLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedLoan, setExpandedLoan] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchPendingLoans = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/loans?status=pending')
      const result = await response.json()
      if (result.success) {
        setLoans(result.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch pending loans:', error)
      setLoans([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPendingLoans()
  }, [])

  const filteredLoans = loans.filter(loan => 
    loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleApprove = async (loanId: string) => {
    try {
      const response = await fetch(`/api/loans/${loanId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'approved', 
          notes: 'Loan approved by admin',
          userId: 'admin'
        })
      })
      
      const result = await response.json()
      if (result.success) {
        alert('Loan approved successfully!')
        fetchPendingLoans()
      } else {
        alert(`Failed to approve loan: ${result.error}`)
      }
    } catch (error) {
      console.error('Failed to approve loan:', error)
      alert('Failed to approve loan')
    }
  }

  const handleReject = async (loanId: string) => {
    try {
      const response = await fetch(`/api/loans/${loanId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'rejected', 
          notes: 'Loan rejected by admin',
          userId: 'admin'
        })
      })
      
      const result = await response.json()
      if (result.success) {
        alert('Loan rejected successfully!')
        fetchPendingLoans()
      } else {
        alert(`Failed to reject loan: ${result.error}`)
      }
    } catch (error) {
      console.error('Failed to reject loan:', error)
      alert('Failed to reject loan')
    }
  }

  const handleReview = (loanId: string) => {
    window.location.href = `/loans/${loanId}`
  }

  const calculateRiskLevel = (loan: Loan) => {
    if (loan.monthlyIncome) {
      const debtRatio = loan.loanAmount / (loan.monthlyIncome * 12)
      if (debtRatio < 0.3) return 'low'
      if (debtRatio < 0.5) return 'medium'
      return 'high'
    }
    return 'medium'
  }

  const riskColors: Record<string, string> = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pending Loans</h1>
          <p className="text-gray-600">Review and process loan applications</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <button 
            onClick={fetchPendingLoans}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg">
            <div className="text-sm text-blue-600 font-medium">{filteredLoans.length} pending applications</div>
          </div>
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
            placeholder="Search pending loans..."
            className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Pending</p>
              <p className="text-2xl font-bold text-gray-900">{filteredLoans.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Clock className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Risk</p>
              <p className="text-2xl font-bold text-green-600">
                {filteredLoans.filter(l => calculateRiskLevel(l) === 'low').length}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <AlertCircle className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Medium Risk</p>
              <p className="text-2xl font-bold text-yellow-600">
                {filteredLoans.filter(l => calculateRiskLevel(l) === 'medium').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <AlertCircle className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">High Risk</p>
              <p className="text-2xl font-bold text-red-600">
                {filteredLoans.filter(l => calculateRiskLevel(l) === 'high').length}
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Pending Loans List */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredLoans.length === 0 ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <FileText size={24} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No pending loans found</h3>
          <p className="text-gray-600">All loans have been processed</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLoans.map((loan) => {
            const riskLevel = calculateRiskLevel(loan)
            
            return (
              <div key={loan._id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-semibold text-gray-900">{loan.loanId}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${riskColors[riskLevel]}`}>
                              {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)} Risk
                            </span>
                          </div>
                          <p className="text-gray-600 mt-1">{loan.borrowerName}</p>
                        </div>
                        <button 
                          onClick={() => setExpandedLoan(expandedLoan === loan._id ? null : loan._id)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <MoreVertical size={20} className="text-gray-600" />
                        </button>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Loan Amount</p>
                          <p className="text-xl font-bold text-gray-900">{formatCurrency(loan.loanAmount)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Loan Type</p>
                          <p className="text-lg font-medium text-gray-900 capitalize">{loan.loanType}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Application Date</p>
                          <p className="text-lg font-medium text-gray-900">
                            {format(new Date(loan.applicationDate), 'MMM dd, yyyy')}
                          </p>
                        </div>
                      </div>
                      
                      {loan.purpose && (
                        <div className="mt-4">
                          <p className="text-sm text-gray-600">Purpose</p>
                          <p className="text-gray-900">{loan.purpose}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Expanded View */}
                  {expandedLoan === loan._id && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Loan Details</h4>
                          <div className="space-y-3">
                            <div>
                              <p className="text-sm text-gray-600">Borrower Email</p>
                              <p className="text-gray-900">{loan.borrowerEmail}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Interest Rate</p>
                              <p className="text-gray-900">{loan.interestRate}%</p>
                            </div>
                            {loan.employmentStatus && (
                              <div>
                                <p className="text-sm text-gray-600">Employment Status</p>
                                <p className="text-gray-900">{loan.employmentStatus}</p>
                              </div>
                            )}
                            {loan.monthlyIncome && (
                              <div>
                                <p className="text-sm text-gray-600">Monthly Income</p>
                                <p className="text-gray-900">{formatCurrency(loan.monthlyIncome)}</p>
                              </div>
                            )}
                            {loan.collateral && (
                              <div>
                                <p className="text-sm text-gray-600">Collateral</p>
                                <p className="text-gray-900">{loan.collateral}</p>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Actions</h4>
                          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                            <button
                              onClick={() => handleApprove(loan._id)}
                              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex-1"
                            >
                              <CheckCircle size={18} />
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleReject(loan._id)}
                              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex-1"
                            >
                              <XCircle size={18} />
                              <span>Reject</span>
                            </button>
                            <button
                              onClick={() => handleReview(loan._id)}
                              className="flex items-center justify-center space-x-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex-1"
                            >
                              <Eye size={18} />
                              <span>Review</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Footer Actions */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                  <button
                    onClick={() => handleReview(loan._id)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleApprove(loan._id)}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Quick Approve
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}