'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Filter, Download } from 'lucide-react'

interface AnalyticsData {
  monthlyStats: Array<{
    month: string;
    personal: number;
    business: number;
    mortgage: number;
    auto: number;
  }>;
  loanTypes: Array<{
    name: string;
    value: number;
    amount: number;
  }>;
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
      // Updated endpoint to match your folder structure
      const response = await fetch(`/analytics/api/loans?range=${timeRange}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalyticsData(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch analytics data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    alert(`Exporting analytics data...`)
  }

  const getLoanTypesWithColors = () => {
    if (!analyticsData?.loanTypes) return []
    
    const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899']
    
    return analyticsData.loanTypes.map((type, index) => ({
      ...type,
      color: colors[index % colors.length]
    }))
  }

  if (loading || !analyticsData) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="h-[400px] w-full bg-gray-100 rounded animate-pulse"></div>
      </div>
    )
  }

  const loanTypes = getLoanTypesWithColors()

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Loan Analytics</h2>
          <p className="text-gray-600 mt-1">Monthly loan distribution by type</p>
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
          
          <button className="p-2.5 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all">
            <Filter size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="min-h-[400px] h-[400px] w-full" style={{ minWidth: '100%' }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart 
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
              tickFormatter={(value) => `${value}`}
            />
            <Tooltip 
              formatter={(value) => [`${value} loans`, 'Count']}
              labelFormatter={(label) => `Month: ${label}`}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Bar 
              dataKey="personal" 
              name="Personal Loans" 
              fill="#3B82F6" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
            <Bar 
              dataKey="business" 
              name="Business Loans" 
              fill="#10B981" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
            <Bar 
              dataKey="mortgage" 
              name="Mortgage Loans" 
              fill="#8B5CF6" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
            <Bar 
              dataKey="auto" 
              name="Auto Loans" 
              fill="#F59E0B" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Loan Portfolio Distribution</h3>
          <span className="text-sm text-gray-500">All amounts in MWK</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loanTypes.map((type, index) => (
            <div key={index} className="p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-all duration-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded-full mr-2" 
                    style={{ backgroundColor: type.color }}
                  ></div>
                  <span className="font-medium text-gray-900">{type.name}</span>
                </div>
                <div className="flex items-center text-emerald-600">
                  <TrendingUp size={14} />
                  <span className="text-xs font-medium ml-1">+12%</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{type.value}</p>
              <p className="text-sm text-gray-600 mt-1">
                MWK {type.amount.toLocaleString('en-MW')} total
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LoanAnalytics