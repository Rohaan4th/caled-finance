// components/LoanAnalytics.tsx - FIXED VERSION
'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Filter, Download } from 'lucide-react'

const LoanAnalytics = () => {
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf' | 'excel'>('csv')
  const [isMounted, setIsMounted] = useState(false)
  
  // Fix: Wait for component to mount before rendering charts
  useEffect(() => {
    setIsMounted(true)
  }, [])
  
  const loanData = [
    { month: 'Jan', personal: 42, business: 28, mortgage: 15, auto: 12 },
    { month: 'Feb', personal: 48, business: 32, mortgage: 18, auto: 14 },
    { month: 'Mar', personal: 52, business: 38, mortgage: 22, auto: 16 },
    { month: 'Apr', personal: 58, business: 42, mortgage: 25, auto: 18 },
    { month: 'May', personal: 65, business: 48, mortgage: 28, auto: 22 },
  ]

  const loanTypes = [
    { name: 'Personal Loans', value: 265, color: '#3B82F6', amount: 12450000 },
    { name: 'Business Loans', value: 188, color: '#10B981', amount: 56400000 },
    { name: 'Mortgage Loans', value: 108, color: '#8B5CF6', amount: 32400000 },
    { name: 'Auto Loans', value: 82, color: '#F59E0B', amount: 12300000 },
  ]

  const handleExport = () => {
    alert(`Exporting analytics data as ${exportFormat.toUpperCase()}...`)
  }

  // Show loading skeleton while mounting
  if (!isMounted) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-4 w-64 bg-gray-100 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="h-[400px] w-full bg-gray-100 rounded animate-pulse"></div>
        <div className="mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 rounded-lg border border-gray-200">
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-4"></div>
                <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Loan Analytics</h2>
          <p className="text-gray-600 mt-1">Monthly loan distribution by type</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="relative group">
            <button 
              onClick={handleExport}
              className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
            >
              <Download size={18} className="text-gray-600" />
              <span className="font-medium text-gray-700">Export</span>
            </button>
          </div>
          
          <button className="p-2.5 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all">
            <Filter size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Fixed: Added min-height and explicit dimensions */}
      <div className="min-h-[400px] h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart 
            data={loanData}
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