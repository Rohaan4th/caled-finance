// app/repayments/page.tsx - COMPLETE FIXED VERSION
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
  borrowerPhone: string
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
  status: string
}

interface PaymentData {
  loanId: string
  amount: number
  date: string
  paymentMethod: string
  notes: string
}

export default function RepaymentsPage() {
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const fetchActiveLoans = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/loans?status=active&limit=100')
      const result = await response.json()
      if (result.success) {
        // Filter for truly active loans (status active or approved with balance)
        const activeLoans = result.data.filter((loan: Loan) => {
          const outstanding = (loan.runningBalance || loan.loanAmount) - (loan.totalPaid || 0)
          return loan.status === 'active' && outstanding > 0
        })
        setLoans(activeLoans)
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
    loan.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (loan.borrowerPhone && loan.borrowerPhone.includes(searchTerm))
  )

  // ============ THIS IS THE handleRecordPayment FUNCTION ============
  // PUT THIS FUNCTION HERE (after filteredLoans declaration)

  const handleRecordPayment = async (paymentData: PaymentData) => {
    try {
      setSubmitting(true)
      
      // Use your existing loans API endpoint
      const paymentResponse = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'record-payment',
          loanId: paymentData.loanId,
          amount: paymentData.amount,
          paymentDate: paymentData.date,
          paymentMethod: paymentData.paymentMethod,
          notes: paymentData.notes,
          userId: 'admin' // or get from user session
        })
      })
      
      const result = await paymentResponse.json()
      
      if (result.success) {
        alert('✅ Payment recorded successfully!')
        setShowPaymentModal(false)
        fetchActiveLoans() // Refresh the loans list
      } else {
        alert(`❌ Failed to record payment: ${result.error}`)
      }
    } catch (error) {
      console.error('Failed to record payment:', error)
      alert('❌ Failed to record payment. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ============ THIS IS THE handleSubmitPayment FUNCTION ============
  // PUT THIS FUNCTION RIGHT AFTER handleRecordPayment

  const handleSubmitPayment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!selectedLoan) return
    
    const formData = new FormData(e.currentTarget)
    const amount = parseFloat(formData.get('amount') as string)
    const date = formData.get('date') as string
    const paymentMethod = formData.get('paymentMethod') as string
    const notes = formData.get('notes') as string
    
    if (!amount || amount <= 0) {
      alert('Please enter a valid payment amount')
      return
    }
    
    if (!date) {
      alert('Please select a payment date')
      return
    }
    
    // Get outstanding balance
    const outstanding = (selectedLoan.runningBalance || selectedLoan.loanAmount) - (selectedLoan.totalPaid || 0)
    
    if (amount > outstanding) {
      if (!confirm(`Payment amount (${formatCurrency(amount)}) exceeds outstanding balance (${formatCurrency(outstanding)}). Do you want to continue?`)) {
        return
      }
    }
    
    handleRecordPayment({
      loanId: selectedLoan.loanId,
      amount,
      date,
      paymentMethod: paymentMethod || 'cash',
      notes: notes || ''
    })
  }

  const totalDue = filteredLoans.reduce((sum, loan) => {
    const outstanding = (loan.runningBalance || loan.loanAmount) - (loan.totalPaid || 0)
    return sum + Math.max(0, outstanding)
  }, 0)

  const totalOverdue = filteredLoans.reduce((sum, loan) => {
    if (loan.nextPaymentDate && new Date(loan.nextPaymentDate) < new Date()) {
      const outstanding = (loan.runningBalance || loan.loanAmount) - (loan.totalPaid || 0)
      return sum + Math.max(0, outstanding)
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
            className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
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
            <div className="p-3 bg-emerald-50 rounded-lg">
              <DollarSign className="text-emerald-600" size={24} />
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
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                    {loans.length === 0 ? 'No active loans found' : 'No loans match your search'}
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => {
                  const totalPaid = loan.repayments?.reduce((sum, repayment) => 
                    sum + (repayment.amount || 0), 0) || loan.totalPaid || 0;
                  const outstanding = (loan.runningBalance || loan.loanAmount) - totalPaid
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
                        {loan.borrowerPhone && (
                          <div className="text-sm text-gray-500">{loan.borrowerPhone}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{formatCurrency(loan.loanAmount)}</div>
                        <div className="text-sm text-gray-500">{loan.interestRate || 12.5}% interest</div>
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
                          Paid: {formatCurrency(totalPaid)}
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
                          'bg-emerald-100 text-emerald-800'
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
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm"
                            disabled={outstanding === 0}
                          >
                            {outstanding === 0 ? 'Paid Off' : 'Record Payment'}
                          </button>
                          <button 
                            onClick={() => {
                              window.location.href = `/loans/${loan.loanId}`
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="View Loan Details"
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
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Record Payment</h3>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                  disabled={submitting}
                >
                  ✕
                </button>
              </div>
              
              <form onSubmit={handleSubmitPayment}>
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
                      Payment Amount *
                    </label>
                    <input
                      type="number"
                      name="amount"
                      placeholder="Enter payment amount"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      defaultValue={selectedLoan.monthlyPayment || (selectedLoan.loanAmount / (selectedLoan.loanTerm || 12))}
                      required
                      min="1"
                      step="0.01"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Outstanding: {formatCurrency((selectedLoan.runningBalance || selectedLoan.loanAmount) - (selectedLoan.totalPaid || 0))}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Date *
                    </label>
                    <input
                      type="date"
                      name="date"
                      defaultValue={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method *
                    </label>
                    <select 
                      name="paymentMethod"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      defaultValue="mobile_money"
                      required
                    >
                      <option value="">Select method</option>
                      <option value="cash">Cash</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="mobile_money">Mobile Money</option>
                      <option value="cheque">Cheque</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reference/Notes
                    </label>
                    <textarea
                      name="notes"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      rows={3}
                      placeholder="Add any notes or reference number"
                    ></textarea>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center">
                        <RefreshCw className="animate-spin mr-2" size={16} />
                        Recording...
                      </span>
                    ) : 'Record Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}