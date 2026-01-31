// app/repayments/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Search, DollarSign, Calendar, Clock, TrendingUp, Download, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'

interface Loan {
  _id: string
  loanId: string
  borrowerName: string
  borrowerEmail: string
  loanAmount: number
  interestRate: number
  loanTerm: number
  monthlyPayment?: number
  totalPayment?: number
  totalInterest?: number
  nextPaymentDate?: string
  lastPaymentDate?: string
  runningBalance?: number
  totalPaid?: number
  repayments?: Array<{
    installmentNumber: number
    amount: number
    date: string
    status: string
  }>
}

export default function RepaymentsPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const fetchActiveLoans = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/loans/all?status=active&limit=50')
      const result = await response.json()
      if (result.success) {
        setLoans(result.data)
      }
    } catch (error) {
      console.error('Failed to fetch active loans:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchActiveLoans()
  }, [])

  const filteredLoans = loans.filter(loan => 
    loan.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleRecordPayment = async (loanId: string, amount: number) => {
    try {
      const response = await fetch(`/api/loans/${loanId}/payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          paymentDate: new Date().toISOString(),
          type: 'repayment'
        })
      })
      
      if (response.ok) {
        alert('Payment recorded successfully!')
        setShowPaymentModal(false)
        fetchActiveLoans()
      }
    } catch (error) {
      console.error('Failed to record payment:', error)
      alert('Failed to record payment')
    }
  }

  const totalDue = filteredLoans.reduce((sum, loan) => {
    const outstanding = (loan.runningBalance || loan.loanAmount) - (loan.totalPaid || 0)
    return sum + Math.max(0, outstanding)
  }, 0)

  const totalOverdue = filteredLoans.reduce((sum, loan) => {
    if (loan.nextPaymentDate && new Date(loan.nextPaymentDate) < new Date()) {
      const monthly = loan.monthlyPayment || (loan.loanAmount / (loan.loanTerm || 12))
      return sum + monthly
    }
    return sum
  }, 0)

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Repayments</h1>
          <p className="text-gray-600">Manage loan repayments for active loans</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button 
            onClick={fetchActiveLoans}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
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
            placeholder="Search active loans..."
            className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Loans</p>
              <p className="text-2xl font-bold text-gray-900">{filteredLoans.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <DollarSign className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Outstanding</p>
              <p className="text-2xl font-bold text-yellow-600">{formatCurrency(totalDue)}</p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <TrendingUp className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overdue Amount</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(totalOverdue)}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <Clock className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Payment Due This Month</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(filteredLoans.reduce((sum, loan) => {
                  const monthly = loan.monthlyPayment || (loan.loanAmount / (loan.loanTerm || 12))
                  return sum + monthly
                }, 0))}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Calendar className="text-green-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Active Loans Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan ID</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Payment</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Payment</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                    No active loans found
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => {
                  const outstanding = (loan.runningBalance || loan.loanAmount) - (loan.totalPaid || 0)
                  const isOverdue = loan.nextPaymentDate && new Date(loan.nextPaymentDate) < new Date()
                  const monthlyPayment = loan.monthlyPayment || (loan.loanAmount / (loan.loanTerm || 12))
                  
                  return (
                    <tr key={loan._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{loan.loanId}</div>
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
                        <div className="font-bold text-gray-900">{formatCurrency(monthlyPayment)}</div>
                        <div className="text-sm text-gray-500">Monthly</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`font-bold ${outstanding > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {formatCurrency(Math.max(0, outstanding))}
                        </div>
                        <div className="text-sm text-gray-500">
                          Paid: {formatCurrency(loan.totalPaid || 0)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className={`font-bold ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                          {loan.nextPaymentDate ? format(new Date(loan.nextPaymentDate), 'MMM dd, yyyy') : 'N/A'}
                        </div>
                        {isOverdue && (
                          <div className="text-sm text-red-500">Overdue!</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          outstanding === 0 ? 'bg-green-100 text-green-800' :
                          isOverdue ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {outstanding === 0 ? 'Paid Off' : isOverdue ? 'Overdue' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setSelectedLoan(loan)
                              setShowPaymentModal(true)
                            }}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                          >
                            Record Payment
                          </button>
                          <button 
                            onClick={() => {
                              window.location.href = `/loans/${loan.loanId}`
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <CheckCircle size={18} className="text-gray-600" />
                          </button>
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

      {/* Payment Modal */}
      {showPaymentModal && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Record Payment</h3>
                <button
                  onClick={() => setShowPaymentModal(false)}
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
                    <p className="text-sm text-gray-600">Outstanding Balance</p>
                    <p className="font-medium">
                      {formatCurrency((selectedLoan.runningBalance || selectedLoan.loanAmount) - (selectedLoan.totalPaid || 0))}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Monthly Payment</p>
                    <p className="font-medium">
                      {formatCurrency(selectedLoan.monthlyPayment || (selectedLoan.loanAmount / (selectedLoan.loanTerm || 12)))}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Amount
                  </label>
                  <input
                    type="number"
                    placeholder="Enter payment amount"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    defaultValue={selectedLoan.monthlyPayment || (selectedLoan.loanAmount / (selectedLoan.loanTerm || 12))}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    defaultValue={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method
                  </label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="mobile_money">Mobile Money</option>
                    <option value="cheque">Cheque</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reference/Notes
                  </label>
                  <textarea
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Add any notes or reference number"
                  ></textarea>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const amountInput = document.querySelector('input[type="number"]') as HTMLInputElement
                    const amount = parseFloat(amountInput.value)
                    if (amount > 0) {
                      handleRecordPayment(selectedLoan._id, amount)
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Record Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}