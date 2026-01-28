'use client'

import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Filter, Download } from 'lucide-react'
import { formatNumber } from '../../utils/currency'

const LoanAnalytics = () => {
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf' | 'excel'>('csv')
  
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
            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-2">
                <button 
                  onClick={() => { setExportFormat('csv'); handleExport(); }}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 rounded text-gray-700"
                >
                  Export as CSV
                </button>
                <button 
                  onClick={() => { setExportFormat('excel'); handleExport(); }}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 rounded text-gray-700"
                >
                  Export as Excel
                </button>
                <button 
                  onClick={() => { setExportFormat('pdf'); handleExport(); }}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 rounded text-gray-700"
                >
                  Export as PDF
                </button>
              </div>
            </div>
          </div>
          
          <button className="p-2.5 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all">
            <Filter size={18} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={loanData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="month" 
              stroke="#6b7280"
              fontSize={12}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
            />
            {/* @ts-ignore */}
            <Tooltip content={(props: any) => {
              const { active, payload } = props
              if (active && payload && payload.length) {
                return (
                  <div className="bg-white border border-gray-200 p-4 rounded-lg shadow-xl">
                    <p className="font-bold text-lg text-gray-900">{payload[0].payload.month}</p>
                    {payload.map((entry: any, index: number) => (
                      <div key={index} className="flex items-center justify-between mt-2">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: entry.color }}></div>
                          <span className="text-sm text-gray-700">{entry.name}</span>
                        </div>
                        <span className="font-bold text-gray-900">{entry.value} loans</span>
                      </div>
                    ))}
                  </div>
                )
              }
              return null
            }} />
            <Bar dataKey="personal" name="Personal Loans" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="business" name="Business Loans" fill="#10B981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="mortgage" name="Mortgage Loans" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="auto" name="Auto Loans" fill="#F59E0B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Loan Type Breakdown */}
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
              <p className="text-2xl font-bold text-gray-900">{formatNumber(type.value)}</p>
              <p className="text-sm text-gray-600 mt-1">
                MWK {type.amount.toLocaleString('en-MW')} total
              </p>
              <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                <div 
                  className="h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${(type.value / 643) * 100}%`,
                    backgroundColor: type.color
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LoanAnalytics