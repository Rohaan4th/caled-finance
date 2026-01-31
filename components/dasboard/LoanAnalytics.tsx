'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Filter, Download, RefreshCw } from 'lucide-react'

interface AnalyticsData {
  monthlyStats: Array<{
    month: string;
    disbursed: number;
    received: number;
    netCashFlow: number;
  }>;
  summary: {
    totalDisbursed: number;
    totalReceived: number;
    totalNetCashFlow: number;
  };
}

const LoanAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('6_months')

  useEffect(() => {
    fetchAnalyticsData()
  }, [timeRange])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/analytics/loans?range=${timeRange}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalyticsData({
          monthlyStats: data.data.monthlyStats.map((month: any) => ({
            month: month.month,
            disbursed: month.amountDisbursed,
            received: month.amountReceived,
            netCashFlow: month.netCashFlow
          })),
          summary: {
            totalDisbursed: data.data.totalStats.totalAmountDisbursed,
            totalReceived: data.data.totalStats.totalAmountReceived,
            totalNetCashFlow: data.data.totalStats.totalNetCashFlow
          }
        })
      }
    } catch (error) {
      console.error('Failed to fetch analytics data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    if (!analyticsData) return
    
    const csvContent = [
      ['Month', 'Amount Disbursed', 'Amount Received', 'Net Cash Flow'],
      ...analyticsData.monthlyStats.map(month => [
        month.month,
        month.disbursed,
        month.received,
        month.netCashFlow
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cash_flow_analytics_${timeRange}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  if (loading || !analyticsData) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="h-[400px] w-full bg-gray-100 rounded animate-pulse"></div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Cash Flow Analytics</h2>
          <p className="text-gray-600 mt-1">Money disbursed vs received each month</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="3_months">Last 3 Months</option>
            <option value="6_months">Last 6 Months</option>
            <option value="1_year">Last Year</option>
            <option value="all">All Time</option>
          </select>
          
          <button 
            onClick={handleExport}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <Download size={18} className="text-gray-600" />
            <span className="font-medium text-gray-700">Export</span>
          </button>
          
          <button 
            onClick={fetchAnalyticsData}
            className="p-2.5 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
          >
            <RefreshCw size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="min-h-[400px] h-[400px] w-full" style={{ minWidth: '100%' }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <LineChart 
            data={analyticsData.monthlyStats}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis 
              dataKey="month" 
              stroke="#6b7280"
              fontSize={12}
              axisLine={false}
              tickLine={false}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `MWK ${(value / 1000000).toFixed(0)}M`}
            />
            <Tooltip 
              formatter={(value) => [`MWK ${Number(value).toLocaleString()}`, '']}
              labelFormatter={(label) => `Month: ${label}`}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="disbursed" 
              name="Amount Disbursed" 
              stroke="#3B82F6" 
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="received" 
              name="Amount Received" 
              stroke="#10B981" 
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="netCashFlow" 
              name="Net Cash Flow" 
              stroke="#8B5CF6" 
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Cards */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full mr-2 bg-blue-500"></div>
              <span className="font-medium text-gray-900">Total Disbursed</span>
            </div>
            <div className={`flex items-center ${analyticsData.summary.totalDisbursed > 0 ? 'text-blue-600' : 'text-gray-600'}`}>
              <TrendingUp size={14} />
              <span className="text-xs font-medium ml-1">
                MWK {(analyticsData.summary.totalDisbursed / 1000000).toFixed(1)}M
              </span>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            MWK {analyticsData.summary.totalDisbursed.toLocaleString('en-MW')}
          </p>
        </div>
        
        <div className="p-4 rounded-lg border border-gray-200 hover:border-green-300 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full mr-2 bg-green-500"></div>
              <span className="font-medium text-gray-900">Total Received</span>
            </div>
            <div className={`flex items-center ${analyticsData.summary.totalReceived > 0 ? 'text-green-600' : 'text-gray-600'}`}>
              <TrendingUp size={14} />
              <span className="text-xs font-medium ml-1">
                MWK {(analyticsData.summary.totalReceived / 1000000).toFixed(1)}M
              </span>
            </div>
          </div>
          <p className="text-2xl font-bold text-green-600">
            MWK {analyticsData.summary.totalReceived.toLocaleString('en-MW')}
          </p>
        </div>
        
        <div className="p-4 rounded-lg border border-gray-200 hover:border-purple-300 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full mr-2 bg-purple-500"></div>
              <span className="font-medium text-gray-900">Net Cash Flow</span>
            </div>
            <div className={`flex items-center ${analyticsData.summary.totalNetCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {analyticsData.summary.totalNetCashFlow >= 0 ? (
                <TrendingUp size={14} />
              ) : (
                <TrendingUp size={14} className="transform rotate-180" />
              )}
              <span className="text-xs font-medium ml-1">
                {analyticsData.summary.totalNetCashFlow >= 0 ? 'Positive' : 'Negative'}
              </span>
            </div>
          </div>
          <p className={`text-2xl font-bold ${analyticsData.summary.totalNetCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            MWK {analyticsData.summary.totalNetCashFlow.toLocaleString('en-MW')}
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoanAnalytics