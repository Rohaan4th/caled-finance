// app/analytics/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { BarChart3, PieChart, TrendingUp, TrendingDown, Users, DollarSign, AlertCircle, Clock, RefreshCw } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'

interface AnalyticsData {
  summary: {
    totalLoans: number
    activeLoans: number
    defaultedLoans: number
    pendingLoans: number
    totalPortfolio: number
    totalBorrowers: number
    collectionRate: number
  }
  loanStatusDistribution: Array<{
    status: string
    count: number
    percentage: number
    amount: number
  }>
  monthlyPerformance: Array<{
    month: string
    disbursed: number
    collected: number
    newLoans: number
  }>
  topBorrowers: Array<{
    name: string
    loanCount: number
    totalBorrowed: number
    status: string
  }>
}

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('30days')

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/analytics?range=${timeRange}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalyticsData(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [timeRange])

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Real-time insights into your loan portfolio</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
            <option value="year">Last Year</option>
          </select>
          
          <button
            onClick={fetchAnalytics}
            className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200"
          >
            <RefreshCw size={18} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Loans</p>
              <p className="text-2xl font-bold text-emerald-600">{analyticsData?.summary.activeLoans || 0}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <TrendingUp className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Defaulted Loans</p>
              <p className="text-2xl font-bold text-red-600">{analyticsData?.summary.defaultedLoans || 0}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertCircle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Approval</p>
              <p className="text-2xl font-bold text-yellow-600">{analyticsData?.summary.pendingLoans || 0}</p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <Clock className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Portfolio</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(analyticsData?.summary.totalPortfolio || 0)}
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <DollarSign className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Loan Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Loan Status Distribution</h2>
          <div className="space-y-4">
            {analyticsData?.loanStatusDistribution.map((status, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">{status.status}</span>
                  <span className="font-bold text-gray-900">
                    {status.count} loans ({status.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full ${
                      status.status === 'active' ? 'bg-emerald-500' :
                      status.status === 'defaulted' ? 'bg-red-500' :
                      status.status === 'pending' ? 'bg-yellow-500' :
                      status.status === 'approved' ? 'bg-blue-500' :
                      status.status === 'completed' ? 'bg-purple-500' :
                      'bg-gray-500'
                    }`}
                    style={{ width: `${status.percentage}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">
                  Total Amount: {formatCurrency(status.amount)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Chart */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Monthly Performance</h2>
          <div className="space-y-4">
            {analyticsData?.monthlyPerformance.slice(0, 6).reverse().map((month, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">{month.month}</span>
                  <div className="space-x-4">
                    <span className="text-sm text-emerald-600">
                      +{formatCurrency(month.disbursed)}
                    </span>
                    <span className="text-sm text-blue-600">
                      ↓{formatCurrency(month.collected)}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="flex-1">
                    <div className="text-xs text-gray-600 mb-1">Disbursed</div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="h-3 rounded-full bg-emerald-500"
                        style={{ width: `${(month.disbursed / (analyticsData?.summary.totalPortfolio || 1)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-gray-600 mb-1">Collected</div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="h-3 rounded-full bg-blue-500"
                        style={{ width: `${(month.collected / (analyticsData?.summary.totalPortfolio || 1)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Borrowers */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Top Borrowers</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Borrower</th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Loan Count</th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Total Borrowed</th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData?.topBorrowers.map((borrower, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <p className="font-medium">{borrower.name}</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-bold text-emerald-600">{borrower.loanCount}</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-bold">{formatCurrency(borrower.totalBorrowed)}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      borrower.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                      borrower.status === 'defaulted' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {borrower.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <button 
                      onClick={() => window.open(`https://wa.me/${borrower.name.split(' ')[1]}`, '_blank')}
                      className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      WhatsApp
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}