// components/dashboard/RecentLoans.tsx
'use client'

import { useEffect, useState } from 'react'
import { Clock, CheckCircle, XCircle, User, Building, Home, Car, RefreshCw, DollarSign } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import Link from 'next/link'

interface Loan {
  _id: string;
  loanId: string;
  borrowerName: string;
  loanAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'defaulted' | 'completed';
  loanType: string;
  applicationDate: string;
  runningBalance?: number;
  totalPaid?: number;
}

const RecentLoans = () => {
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLoans = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Call the actual loans API
      const response = await fetch('/api/loans?limit=10&sort=-applicationDate')
      
      if (!response.ok) {
        throw new Error(`Failed to fetch loans: HTTP ${response.status}`)
      }
      
      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'API request failed')
      }
      
      // Ensure data is an array
      const loansData = Array.isArray(result.data) ? result.data : []
      
      // Transform and validate the data
      const validatedLoans = loansData.map((loan: any) => ({
        _id: loan._id || `temp-${Date.now()}`,
        loanId: loan.loanId || 'N/A',
        borrowerName: loan.borrowerName || 'Unknown Borrower',
        loanAmount: Number(loan.loanAmount) || 0,
        status: (loan.status || 'pending').toLowerCase(),
        loanType: loan.loanType || 'personal',
        applicationDate: loan.applicationDate || new Date().toISOString(),
        runningBalance: Number(loan.runningBalance) || Number(loan.loanAmount) || 0,
        totalPaid: Number(loan.totalPaid) || 0
      })) as Loan[]
      
      setLoans(validatedLoans)
      
    } catch (err: any) {
      console.error('Failed to fetch loans:', err)
      setError(err.message || 'Failed to load loans')
      setLoans([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLoans()
  }, [])

  const getLoanIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'business':
        return <Building className="text-emerald-500" size={20} />;
      case 'mortgage':
        return <Home className="text-blue-500" size={20} />;
      case 'auto':
        return <Car className="text-red-500" size={20} />;
      default:
        return <User className="text-amber-500" size={20} />;
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
      case 'approved':
        return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
      case 'rejected':
        return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
      case 'active':
        return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
      case 'defaulted':
        return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
      case 'completed':
        return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' };
      default:
        return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' };
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} />;
      case 'approved':
      case 'active':
      case 'completed':
        return <CheckCircle size={16} />;
      case 'rejected':
      case 'defaulted':
        return <XCircle size={16} />;
      default:
        return null;
    }
  }

  // Always ensure loans is an array before mapping
  const safeLoans = Array.isArray(loans) ? loans : [];

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recent Loans</h2>
            <p className="text-gray-600 mt-1">Latest loan applications and their status</p>
          </div>
          <div className="animate-pulse h-10 w-32 bg-gray-200 rounded-lg"></div>
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                  <div>
                    <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-24"></div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="h-8 bg-gray-200 rounded-full w-24"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Recent Loans</h2>
          <p className="text-gray-600 mt-1">Latest loan applications and their status</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button 
            onClick={fetchLoans}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium text-gray-700">Refresh</span>
          </button>
          <Link
            href="/loans"
            className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200"
          >
            <DollarSign size={18} />
            <span className="font-medium">View All Loans</span>
          </Link>
        </div>
      </div>
      
      {error ? (
        <div className="text-center py-12 border border-red-200 rounded-lg bg-red-50">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <XCircle className="text-red-600" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Loans</h3>
          <p className="text-gray-600 mb-4 max-w-md mx-auto">{error}</p>
          <button
            onClick={fetchLoans}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      ) : safeLoans.length === 0 ? (
        <div className="text-center py-12 border border-gray-200 rounded-lg bg-gray-50">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <User className="text-gray-400" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Recent Loans</h3>
          <p className="text-gray-600 mb-4">No loan applications found in the system</p>
          <Link
            href="/loans"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <DollarSign size={18} />
            <span>Go to Loans</span>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Loan Details</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Application Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500 uppercase tracking-wider">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {safeLoans.map((loan) => {
                const statusColor = getStatusColor(loan.status)
                
                return (
                  <tr key={loan._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-lg ${statusColor.bg} ${statusColor.border}`}>
                          {getLoanIcon(loan.loanType)}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{loan.borrowerName}</div>
                          <div className="text-sm text-gray-500">{loan.loanId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-lg font-bold text-gray-900">{formatCurrency(loan.loanAmount)}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 capitalize">
                        {loan.loanType || 'personal'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-2">
                        <div className={`px-3 py-1.5 rounded-full text-sm font-medium flex items-center space-x-2 ${statusColor.bg} ${statusColor.text}`}>
                          {getStatusIcon(loan.status)}
                          <span>{loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-gray-900">
                        {loan.applicationDate ? new Date(loan.applicationDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-right">
                        <div className={`text-lg font-bold ${(loan.runningBalance || loan.loanAmount) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {formatCurrency(loan.runningBalance || loan.loanAmount || 0)}
                        </div>
                        {loan.totalPaid !== undefined && loan.totalPaid > 0 && (
                          <div className="text-sm text-gray-500">
                            Paid: {formatCurrency(loan.totalPaid)}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      
      {safeLoans.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Showing {safeLoans.length} of {safeLoans.length} recent loans
            </div>
            <Link 
              href="/loans" 
              className="text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-2"
            >
              <span>View All Loans</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default RecentLoans