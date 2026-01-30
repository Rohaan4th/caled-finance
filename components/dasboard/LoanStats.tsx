'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Clock, CheckCircle, AlertCircle, Download, RefreshCw } from 'lucide-react'
import { formatCurrencyShort, formatCurrency } from '../../utils/currency'

interface LoanStatsData {
  totalLoans: number
  totalPortfolio: number
  recentLoans: number
  approvalRate: number
  defaultRate: number
  statusBreakdown: {
    [key: string]: { count: number; amount: number }
  }
}

const LoanStats = () => {
  const [stats, setStats] = useState<LoanStatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/loans/stats')
      const data = await response.json()
      
      if (data.success) {
        setStats(data.data)
      } else {
        setError(data.error || 'Failed to fetch statistics')
      }
    } catch (err) {
      setError('Failed to connect to server')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const handleExport = () => {
    alert('Exporting loan statistics...')
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Loan Portfolio Overview</h2>
            <p className="text-gray-600 mt-1">Loading statistics...</p>
          </div>
          <div className="animate-pulse">
            <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="h-8 w-8 bg-gray-200 rounded-lg mb-4"></div>
                <div className="h-8 w-24 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 w-32 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Loan Portfolio Overview</h2>
            <p className="text-gray-600 mt-1">{error || 'No data available'}</p>
          </div>
          <button 
            onClick={fetchStats}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium text-gray-700">Retry</span>
          </button>
        </div>
      </div>
    )
  }

  // Safe access to statusBreakdown properties
  const statusBreakdown = stats.statusBreakdown || {}
  
  const statsData = [
    {
      title: 'Total Loan Portfolio',
      value: formatCurrencyShort(stats.totalPortfolio),
      change: '+12.5%',
      trend: 'up',
      icon: <DollarSign className="text-white" size={24} />,
      color: 'from-blue-500 to-cyan-500',
      detail: `Across ${stats.totalLoans} loans`,
    },
    {
      title: 'Pending Approval',
      value: statusBreakdown.pending?.count || 0,
      change: '+8.2%',
      trend: 'up',
      icon: <Clock className="text-white" size={24} />,
      color: 'from-amber-500 to-yellow-500',
      detail: 'Require review',
      amount: statusBreakdown.pending?.amount ? formatCurrency(statusBreakdown.pending.amount) : 'MWK 0',
    },
    {
      title: 'Approved Loans',
      value: statusBreakdown.approved?.count || 0,
      change: '+15%',
      trend: 'up',
      icon: <CheckCircle className="text-white" size={24} />,
      color: 'from-emerald-500 to-green-500',
      detail: `${stats.approvalRate}% approval rate`,
      amount: statusBreakdown.approved?.amount ? formatCurrency(statusBreakdown.approved.amount) : 'MWK 0',
    },
    {
      title: 'Defaulted Loans',
      value: statusBreakdown.defaulted?.count || 0,
      change: '-3.1%',
      trend: 'down',
      icon: <AlertCircle className="text-white" size={24} />,
      color: 'from-rose-500 to-red-500',
      detail: `${stats.defaultRate}% default rate`,
      amount: statusBreakdown.defaulted?.amount ? formatCurrency(statusBreakdown.defaulted.amount) : 'MWK 0',
    },
  ]

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Loan Portfolio Overview</h2>
          <p className="text-gray-600 mt-1">Real-time statistics from your database</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchStats}
            className="p-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
            title="Refresh data"
          >
            <RefreshCw size={18} className="text-gray-600" />
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <Download size={18} className="text-gray-600" />
            <span className="font-medium text-gray-700">Export</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <div key={index} className="group">
            <div className="relative bg-white border border-gray-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all duration-300">
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} shadow`}>
                  {stat.icon}
                </div>
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                  stat.trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {stat.change}
                </span>
              </div>
              
              <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mt-6 mb-2">{stat.value}</h3>
              <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
              
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500">{stat.detail}</p>
                {stat.amount && (
                  <p className="text-xs text-gray-700 font-medium mt-1">{stat.amount}</p>
                )}
              </div>
              
              {/* Progress bar for pending loans */}
              {stat.title === 'Pending Approval' && (statusBreakdown.pending?.count || 0) > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>Processing time</span>
                    <span>Avg. 2.4 days</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-gradient-to-r from-amber-500 to-yellow-500 h-2 rounded-full w-2/3"></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary row */}
      <div className="mt-6 pt-6 border-t border-gray-100">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-500">Total Loans</p>
            <p className="text-xl font-bold text-gray-900">{stats.totalLoans}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">Approval Rate</p>
            <p className="text-xl font-bold text-emerald-600">{stats.approvalRate}%</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">Recent Applications</p>
            <p className="text-xl font-bold text-blue-600">{stats.recentLoans}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-500">Default Rate</p>
            <p className="text-xl font-bold text-red-600">{stats.defaultRate}%</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoanStats