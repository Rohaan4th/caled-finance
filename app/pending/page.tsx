// app/pending/page.tsx
'use client'

import { useState } from 'react'
import { Search, Clock, CheckCircle, XCircle, AlertCircle, MoreVertical, Eye, FileText } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'

const pendingLoans = [
  {
    id: 'LN-2024-006',
    borrower: 'Alice Johnson',
    amount: 2500000,
    type: 'Personal Loan',
    applicationDate: '2024-01-20',
    purpose: 'Home Renovation',
    riskLevel: 'medium',
    documents: ['ID', 'Proof of Income', 'Bank Statements'],
  },
  {
    id: 'LN-2024-007',
    borrower: 'David Wilson',
    amount: 8000000,
    type: 'Business Loan',
    applicationDate: '2024-01-18',
    purpose: 'Business Expansion',
    riskLevel: 'low',
    documents: ['Business License', 'Financial Statements', 'Tax Returns'],
  },
  {
    id: 'LN-2024-008',
    borrower: 'Emma Thompson',
    amount: 1500000,
    type: 'Education Loan',
    applicationDate: '2024-01-22',
    purpose: 'University Tuition',
    riskLevel: 'low',
    documents: ['Admission Letter', 'ID', 'Guardian Info'],
  },
]

const riskColors: Record<string, string> = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-red-100 text-red-800',
}

export default function PendingLoansPage() {
  const [expandedLoan, setExpandedLoan] = useState<string | null>(null)

  const handleApprove = (loanId: string) => {
    alert(`Loan ${loanId} approved!`)
  }

  const handleReject = (loanId: string) => {
    alert(`Loan ${loanId} rejected!`)
  }

  const handleReview = (loanId: string) => {
    alert(`Loan ${loanId} sent for review!`)
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pending Loans</h1>
          <p className="text-gray-600">Review and process loan applications</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg">
            <div className="text-sm text-blue-600 font-medium">{pendingLoans.length} pending applications</div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Pending</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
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
              <p className="text-2xl font-bold text-green-600">2</p>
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
              <p className="text-2xl font-bold text-yellow-600">1</p>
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
              <p className="text-2xl font-bold text-red-600">0</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Pending Loans List */}
      <div className="space-y-4">
        {pendingLoans.map((loan) => (
          <div key={loan.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-gray-900">{loan.id}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${riskColors[loan.riskLevel]}`}>
                          {loan.riskLevel.charAt(0).toUpperCase() + loan.riskLevel.slice(1)} Risk
                        </span>
                      </div>
                      <p className="text-gray-600 mt-1">{loan.borrower}</p>
                    </div>
                    <button 
                      onClick={() => setExpandedLoan(expandedLoan === loan.id ? null : loan.id)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <MoreVertical size={20} className="text-gray-600" />
                    </button>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Loan Amount</p>
                      <p className="text-xl font-bold text-gray-900">{formatCurrency(loan.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Loan Type</p>
                      <p className="text-lg font-medium text-gray-900">{loan.type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Application Date</p>
                      <p className="text-lg font-medium text-gray-900">
                        {format(new Date(loan.applicationDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Purpose</p>
                    <p className="text-gray-900">{loan.purpose}</p>
                  </div>
                </div>
              </div>
              
              {/* Expanded View */}
              {expandedLoan === loan.id && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Required Documents</h4>
                      <div className="space-y-2">
                        {loan.documents.map((doc, index) => (
                          <div key={index} className="flex items-center space-x-3">
                            <FileText size={16} className="text-gray-400" />
                            <span className="text-gray-700">{doc}</span>
                            <span className="ml-auto px-2 py-1 text-xs bg-green-50 text-green-700 rounded">
                              Submitted
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Actions</h4>
                      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                        <button
                          onClick={() => handleApprove(loan.id)}
                          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex-1"
                        >
                          <CheckCircle size={18} />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleReject(loan.id)}
                          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex-1"
                        >
                          <XCircle size={18} />
                          <span>Reject</span>
                        </button>
                        <button
                          onClick={() => handleReview(loan.id)}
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
                onClick={() => handleReview(loan.id)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                View Details
              </button>
              <button
                onClick={() => handleApprove(loan.id)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Quick Approve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}