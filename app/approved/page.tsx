
'use client'

import { useState, useEffect } from 'react'
import { Search, CheckCircle, TrendingUp, Download, Eye, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'
import StatusUpdater from '@/components/StatusUpdater'

interface Loan {
  _id: string
  loanId: string
  borrowerName: string
  borrowerEmail: string
  loanAmount: number
  interestRate: number
  loanType: string
  status: string
  approvedDate?: string
  disbursedDate?: string
  loanOfficer?: string
  applicationDate: string
}

export default function ApprovedLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [showStatusModal, setShowStatusModal] = useState(false)

  const fetchApprovedLoans = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/loans?limit=100')
      const result = await response.json()
      if (result.success) {
        // Filter for approved and active loans
        const approvedLoans = result.data.filter((loan: Loan) => 
          ['approved', 'active'].includes(loan.status)
        )
        setLoans(approvedLoans)
      }
    } catch (error) {
      console.error('Failed to fetch approved loans:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApprovedLoans()
  }, [])

  // Filter loans based on search
  const filteredLoans = loans.filter(loan => 
    loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalApproved = filteredLoans.reduce((sum, loan) => sum + loan.loanAmount, 0)
  const totalDisbursed = filteredLoans
    .filter(loan => loan.status === 'active')
    .reduce((sum, loan) => sum + loan.loanAmount, 0)

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    approved: 'bg-blue-100 text-blue-800',
    pending: 'bg-yellow-100 text-yellow-800',
  }

  const handleStatusChange = (loanId: string, newStatus: string) => {
    setLoans(prev => prev.map(loan => 
      loan._id === loanId ? { ...loan, status: newStatus } : loan
    ))
    fetchApprovedLoans() // Refresh data
  }

  const exportApprovedLoans = async () => {
    try {
      const params = new URLSearchParams({
        format: 'csv',
        status: 'approved'
      })
      
      const response = await fetch(`/api/loans/export?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error('Export failed')
      }
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      
      const date = new Date().toISOString().split('T')[0]
      const filename = `approved_loans_${date}.csv`
      
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      alert(`✅ Approved loans export started!`)
    } catch (error) {
      console.error('Export failed:', error)
      alert('❌ Export failed. Please try again.')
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
            className="flex items-center space-x-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
          >
            <Download size={18} />
            <span>Export Report</span>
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
            placeholder="Search approved loans..."
            className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Approved</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalApproved)}</p>
              <p className="text-sm text-gray-600 mt-1">{filteredLoans.length} loans</p>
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
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalDisbursed)}</p>
              <p className="text-sm text-gray-600 mt-1">
                {filteredLoans.filter(loan => loan.status === 'active').length} loans disbursed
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
                {formatCurrency(totalApproved - totalDisbursed)}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {filteredLoans.filter(loan => loan.status === 'approved').length} loan pending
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
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Approved Date</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No approved loans found
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => (
                  <tr key={loan._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{loan.loanId}</div>
                      <div className="text-sm text-gray-500">{loan.loanOfficer || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{loan.borrowerName}</div>
                      <div className="text-sm text-gray-500">{loan.borrowerEmail}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{formatCurrency(loan.loanAmount)}</div>
                      <div className="text-sm text-gray-500">{loan.interestRate}% interest</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 capitalize">
                        {loan.loanType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900">
                        {loan.approvedDate ? format(new Date(loan.approvedDate), 'MMM dd, yyyy') : 
                         loan.applicationDate ? format(new Date(loan.applicationDate), 'MMM dd, yyyy') : 'N/A'}
                      </div>
                      {loan.disbursedDate && (
                        <div className="text-sm text-gray-500">
                          Disbursed: {format(new Date(loan.disbursedDate), 'MMM dd')}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[loan.status] || 'bg-gray-100 text-gray-800'}`}>
                        {loan.status === 'active' ? 'Disbursed' : 
                         loan.status === 'approved' ? 'Pending Disbursement' : 
                         loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedLoan(loan)
                            setShowStatusModal(true)
                          }}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          Update Status
                        </button>
                        <button 
                          onClick={() => {
                            window.location.href = `/loans/${loan.loanId}`
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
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
              
              <StatusUpdater
                loanId={selectedLoan.loanId}
                currentStatus={selectedLoan.status}
                onStatusChange={(newStatus) => {
                  handleStatusChange(selectedLoan._id, newStatus)
                  setShowStatusModal(false)
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
