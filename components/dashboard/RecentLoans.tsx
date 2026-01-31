// components/dashboard/RecentLoans.tsx
'use client'

import { useEffect, useState } from 'react'
import { Clock, CheckCircle, XCircle, MoreVertical, User, Building, Home, Car, Download, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'

interface Loan {
  _id: string;
  loanId: string;
  borrowerName: string;
  loanAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'defaulted' | 'completed';
  loanType: string;
  applicationDate: string;
}

const RecentLoans = () => {
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLoans = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/loans?limit=5&sort=-applicationDate')
      
      if (!response.ok) {
        throw new Error(`Failed to fetch: HTTP ${response.status}`)
      }
      
      const data = await response.json()
      
      if (data.success) {
        setLoans(data.data || [])
      } else {
        setError(data.error || 'Failed to load loans')
        setLoans([])
      }
    } catch (err: any) {
      console.error('Failed to fetch loans:', err)
      setError(err.message || 'Network error')
      setLoans([])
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
        return <Building className="text-emerald-500" size={18} />;
      case 'mortgage':
        return <Home className="text-blue-500" size={18} />;
      case 'auto':
        return <Car className="text-red-500" size={18} />;
      default:
        return <User className="text-amber-500" size={18} />;
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return { bg: 'bg-amber-100', text: 'text-amber-700', icon: <Clock size={14} /> };
      case 'approved':
        return { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: <CheckCircle size={14} /> };
      case 'rejected':
        return { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle size={14} /> };
      case 'active':
        return { bg: 'bg-blue-100', text: 'text-blue-700', icon: <CheckCircle size={14} /> };
      case 'defaulted':
        return { bg: 'bg-red-100', text: 'text-red-700', icon: <XCircle size={14} /> };
      case 'completed':
        return { bg: 'bg-purple-100', text: 'text-purple-700', icon: <CheckCircle size={14} /> };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700', icon: null };
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recent Loan Applications</h2>
            <p className="text-gray-600 mt-1">Latest loan requests and their status</p>
          </div>
        </div>
        <div className="flex justify-center py-12">
          <RefreshCw className="animate-spin text-blue-600" size={24} />
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Recent Loan Applications</h2>
          <p className="text-gray-600 mt-1">Latest loan requests and their status</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchLoans}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium text-gray-700">Refresh</span>
          </button>
        </div>
      </div>
      
      {error ? (
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <XCircle className="text-red-600" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Loans</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchLoans}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      ) : loans.length === 0 ? (
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <User className="text-gray-400" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Loan Applications</h3>
          <p className="text-gray-600">No recent loan applications found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {loans.map((loan) => {
            const statusColor = getStatusColor(loan.status)
            
            return (
              <div key={loan._id} className="group flex items-center justify-between p-4 hover:bg-blue-50 rounded-lg transition-all duration-200 border border-gray-100">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${
                    loan.status === 'pending' ? 'bg-amber-50' :
                    loan.status === 'approved' ? 'bg-emerald-50' :
                    loan.status === 'rejected' ? 'bg-red-50' :
                    loan.status === 'active' ? 'bg-blue-50' :
                    loan.status === 'completed' ? 'bg-purple-50' :
                    'bg-red-50'
                  }`}>
                    {getLoanIcon(loan.loanType)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{loan.borrowerName}</h3>
                    <div className="flex items-center space-x-3 mt-1">
                      <p className="text-sm text-gray-500">{loan.loanId}</p>
                      <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full capitalize">
                        {loan.loanType || 'personal'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(loan.loanAmount)}</p>
                    <p className="text-xs text-gray-500">
                      {loan.applicationDate ? new Date(loan.applicationDate).toLocaleDateString() : 'No date'}
                    </p>
                  </div>
                  
                  <span className={`px-3 py-1 text-sm rounded-full font-medium ${statusColor.bg} ${statusColor.text}`}>
                    {statusColor.icon && <span className="inline mr-1">{statusColor.icon}</span>}
                    {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
      
      {loans.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <a 
            href="/loans" 
            className="block text-center text-blue-600 hover:text-blue-700 font-medium"
          >
            View All Loans →
          </a>
        </div>
      )}
    </div>
  )
}

export default RecentLoans