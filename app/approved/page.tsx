// app/approved/page.tsx
'use client'

import { Search, CheckCircle, TrendingUp, Download, Eye, FileText } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format } from 'date-fns'

const approvedLoans = [
  {
    id: 'LN-2024-001',
    borrower: 'John Doe',
    amount: 5000000,
    type: 'Personal Loan',
    approvedDate: '2024-01-18',
    disbursedDate: '2024-01-20',
    interestRate: 12.5,
    loanOfficer: 'Sarah Johnson',
    status: 'disbursed',
  },
  {
    id: 'LN-2024-009',
    borrower: 'Michael Chen',
    amount: 3500000,
    type: 'Auto Loan',
    approvedDate: '2024-01-19',
    disbursedDate: '2024-01-21',
    interestRate: 13.0,
    loanOfficer: 'Robert Wilson',
    status: 'disbursed',
  },
  {
    id: 'LN-2024-010',
    borrower: 'Lisa Brown',
    amount: 12000000,
    type: 'Mortgage',
    approvedDate: '2024-01-17',
    disbursedDate: null,
    interestRate: 9.5,
    loanOfficer: 'Emma Thompson',
    status: 'pending_disbursement',
  },
]

const statusColors: Record<string, string> = {
  disbursed: 'bg-green-100 text-green-800',
  pending_disbursement: 'bg-blue-100 text-blue-800',
  documentation: 'bg-yellow-100 text-yellow-800',
}

export default function ApprovedLoansPage() {
  const totalApproved = approvedLoans.reduce((sum, loan) => sum + loan.amount, 0)
  const totalDisbursed = approvedLoans
    .filter(loan => loan.status === 'disbursed')
    .reduce((sum, loan) => sum + loan.amount, 0)

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Approved Loans</h1>
          <p className="text-gray-600">Manage disbursed and ready-to-disburse loans</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
            <Download size={18} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Approved</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalApproved)}</p>
              <p className="text-sm text-gray-600 mt-1">{approvedLoans.length} loans</p>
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
              <p className="text-sm text-gray-600 mt-1">2 loans disbursed</p>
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
              <p className="text-sm text-gray-600 mt-1">1 loan pending</p>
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
              {approvedLoans.map((loan) => (
                <tr key={loan.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{loan.id}</div>
                    <div className="text-sm text-gray-500">{loan.loanOfficer}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{loan.borrower}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{formatCurrency(loan.amount)}</div>
                    <div className="text-sm text-gray-500">{loan.interestRate}% interest</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                      {loan.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-900">
                      {format(new Date(loan.approvedDate), 'MMM dd, yyyy')}
                    </div>
                    {loan.disbursedDate && (
                      <div className="text-sm text-gray-500">
                        Disbursed: {format(new Date(loan.disbursedDate), 'MMM dd')}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[loan.status]}`}>
                      {loan.status === 'disbursed' ? 'Disbursed' : 'Pending Disbursement'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {loan.status === 'pending_disbursement' ? (
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                          Disburse
                        </button>
                      ) : (
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                          View Details
                        </button>
                      )}
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Eye size={18} className="text-gray-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disbursement Queue */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Disbursement Queue</h2>
          <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View All
          </button>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="space-y-4">
            {approvedLoans
              .filter(loan => loan.status === 'pending_disbursement')
              .map((loan) => (
                <div key={loan.id} className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-100 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{loan.id}</div>
                    <div className="text-sm text-gray-600">{loan.borrower} - {loan.type}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900">{formatCurrency(loan.amount)}</div>
                    <div className="text-sm text-gray-600">Approved on {format(new Date(loan.approvedDate), 'MMM dd')}</div>
                  </div>
                  <div>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Process Disbursement
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}