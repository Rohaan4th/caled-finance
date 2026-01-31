'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Clock, CheckCircle, AlertCircle, Download, RefreshCw } from 'lucide-react'
import { formatCurrencyShort, formatCurrency } from '@/utils/currency'

interface LoanStatsData {
  totalLoans: number
  totalPortfolio: number
  activeLoans: number
  pendingLoans: number
  defaultedLoans: number
  totalAmountDefaulted: number
}

const LoanStats = () => {
  const [stats, setStats] = useState<LoanStatsData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/loans/stats')
      const data = await response.json()
      
      if (data.success) {
        setStats(data.data)
      }
    } catch (err) {
      console.error('Failed to fetch statistics:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const statsData = [
    {
      title: 'Total Loan Portfolio',
      value: formatCurrencyShort(stats?.totalPortfolio || 0),
      change: '+12.5%',
      trend: 'up',
      icon: <DollarSign className="text-white" size={24} />,
      color: 'from-blue-500 to-cyan-500',
      detail: `Across ${stats?.totalLoans || 0} loans`,
    },
    {
      title: 'Pending Approval',
      value: stats?.pendingLoans || 0,
      change: '+8.2%',
      trend: 'up',
      icon: <Clock className="text-white" size={24} />,
      color: 'from-amber-500 to-yellow-500',
      detail: 'Require review',
    },
    {
      title: 'Active Loans',
      value: stats?.activeLoans || 0,
      change: '+15%',
      trend: 'up',
      icon: <CheckCircle className="text-white" size={24} />,
      color: 'from-emerald-500 to-green-500',
      detail: 'Currently active',
    },
    {
      title: 'Defaulted Loans',
      value: stats?.defaultedLoans || 0,
      change: '-3.1%',
      trend: 'down',
      icon: <AlertCircle className="text-white" size={24} />,
      color: 'from-rose-500 to-red-500',
      detail: formatCurrencyShort(stats?.totalAmountDefaulted || 0),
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
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default LoanStats