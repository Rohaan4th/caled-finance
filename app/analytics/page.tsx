// app/analytics/page.tsx
'use client'

import { useState } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Users, Clock, BarChart3, PieChart, Download, Calendar } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, subMonths } from 'date-fns'

const analyticsData = {
  overview: {
    totalPortfolio: 32500000,
    activeLoans: 1248,
    averageLoanSize: 4250000,
    repaymentRate: 98.2,
    defaultRate: 1.8,
  },
  monthlyStats: [
    { month: 'Jan', loans: 45, amount: 21500000, repaid: 18500000 },
    { month: 'Feb', loans: 38, amount: 19500000, repaid: 17500000 },
    { month: 'Mar', loans: 52, amount: 26500000, repaid: 22500000 },
    { month: 'Apr', loans: 41, amount: 20500000, repaid: 18500000 },
    { month: 'May', loans: 48, amount: 24500000, repaid: 21500000 },
    { month: 'Jun', loans: 55, amount: 28500000, repaid: 24500000 },
  ],
  loanTypes: [
    { type: 'Personal Loan', count: 625, amount: 156250000, percentage: 50 },
    { type: 'Business Loan', count: 312, amount: 93600000, percentage: 25 },
    { type: 'Mortgage', count: 156, amount: 78000000, percentage: 12.5 },
    { type: 'Auto Loan', count: 94, amount: 23500000, percentage: 7.5 },
    { type: 'Education Loan', count: 61, amount: 12200000, percentage: 5 },
  ],
  riskDistribution: [
    { level: 'Low Risk', count: 748, percentage: 60 },
    { level: 'Medium Risk', count: 374, percentage: 30 },
    { level: 'High Risk', count: 126, percentage: 10 },
  ],
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('6_months')
  const [selectedMetric, setSelectedMetric] = useState('portfolio')

  const getTimeRangeLabel = () => {
    switch(timeRange) {
      case '1_month': return 'Last Month'
      case '3_months': return 'Last 3 Months'
      case '6_months': return 'Last 6 Months'
      case '1_year': return 'Last Year'
      default: return 'Last 6 Months'
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600">Comprehensive insights into loan portfolio performance</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <div className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg">
            <Calendar size={18} className="text-gray-400" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="bg-transparent border-none focus:outline-none focus:ring-0"
            >
              <option value="1_month">Last Month</option>
              <option value="3_months">Last 3 Months</option>
              <option value="6_months">Last 6 Months</option>
              <option value="1_year">Last Year</option>
            </select>
          </div>
          
          <button className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
            <Download size={18} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Portfolio</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(analyticsData.overview.totalPortfolio)}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <DollarSign className="text-blue-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp size={16} className="text-green-500 mr-1" />
            <span className="text-green-600 font-medium">+12.5%</span>
            <span className="text-gray-600 ml-2">from last month</span>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Loans</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.overview.activeLoans.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Users className="text-green-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp size={16} className="text-green-500 mr-1" />
            <span className="text-green-600 font-medium">+8.2%</span>
            <span className="text-gray-600 ml-2">from last month</span>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Repayment Rate</p>
              <p className="text-2xl font-bold text-green-600">{analyticsData.overview.repaymentRate}%</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <TrendingUp className="text-emerald-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingUp size={16} className="text-green-500 mr-1" />
            <span className="text-green-600 font-medium">+0.5%</span>
            <span className="text-gray-600 ml-2">from last month</span>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Default Rate</p>
              <p className="text-2xl font-bold text-red-600">{analyticsData.overview.defaultRate}%</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <TrendingDown className="text-red-600" size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <TrendingDown size={16} className="text-red-500 mr-1" />
            <span className="text-red-600 font-medium">-0.3%</span>
            <span className="text-gray-600 ml-2">from last month</span>
          </div>
        </div>
      </div>

      {/* Charts and Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Performance */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Monthly Performance</h2>
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedMetric('portfolio')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  selectedMetric === 'portfolio'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Portfolio
              </button>
              <button
                onClick={() => setSelectedMetric('loans')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                  selectedMetric === 'loans'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Loans
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            {analyticsData.monthlyStats.map((month, index) => (
              <div key={month.month} className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 text-sm text-gray-600">{month.month}</div>
                  <div className="flex-1">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          selectedMetric === 'portfolio' ? 'bg-blue-500' : 'bg-green-500'
                        }`}
                        style={{ 
                          width: `${selectedMetric === 'portfolio' 
                            ? (month.amount / 30000000) * 100 
                            : (month.loans / 60) * 100
                          }%` 
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">
                    {selectedMetric === 'portfolio' 
                      ? formatCurrency(month.amount)
                      : `${month.loans} loans`
                    }
                  </div>
                  <div className="text-sm text-gray-600">
                    Repaid: {formatCurrency(month.repaid)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Loan Type Distribution */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900">Loan Type Distribution</h2>
            <PieChart size={20} className="text-gray-400" />
          </div>
          
          <div className="space-y-4">
            {analyticsData.loanTypes.map((loanType) => (
              <div key={loanType.type} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      loanType.type === 'Personal Loan' ? 'bg-blue-500' :
                      loanType.type === 'Business Loan' ? 'bg-emerald-500' :
                      loanType.type === 'Mortgage' ? 'bg-purple-500' :
                      loanType.type === 'Auto Loan' ? 'bg-amber-500' :
                      'bg-cyan-500'
                    }`}></div>
                    <span className="text-sm font-medium text-gray-900">{loanType.type}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900">{loanType.count} loans</div>
                    <div className="text-sm text-gray-600">{formatCurrency(loanType.amount)}</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      loanType.type === 'Personal Loan' ? 'bg-blue-500' :
                      loanType.type === 'Business Loan' ? 'bg-emerald-500' :
                      loanType.type === 'Mortgage' ? 'bg-purple-500' :
                      loanType.type === 'Auto Loan' ? 'bg-amber-500' :
                      'bg-cyan-500'
                    }`}
                    style={{ width: `${loanType.percentage}%` }}
                  ></div>
                </div>
                <div className="text-right text-sm text-gray-600">
                  {loanType.percentage}% of portfolio
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Analysis */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Risk Analysis</h2>
          <BarChart3 size={20} className="text-gray-400" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {analyticsData.riskDistribution.map((risk) => (
            <div key={risk.level} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className={`text-lg font-bold ${
                    risk.level === 'Low Risk' ? 'text-green-600' :
                    risk.level === 'Medium Risk' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {risk.count} loans
                  </div>
                  <div className="text-sm text-gray-600">{risk.level}</div>
                </div>
                <div className={`p-3 rounded-lg ${
                  risk.level === 'Low Risk' ? 'bg-green-50' :
                  risk.level === 'Medium Risk' ? 'bg-yellow-50' :
                  'bg-red-50'
                }`}>
                  <div className={`text-2xl font-bold ${
                    risk.level === 'Low Risk' ? 'text-green-600' :
                    risk.level === 'Medium Risk' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {risk.percentage}%
                  </div>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                {risk.level === 'Low Risk' && 'Consistent repayment history'}
                {risk.level === 'Medium Risk' && 'Occasional late payments'}
                {risk.level === 'High Risk' && 'Multiple defaults or high delinquency'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="text-sm text-gray-600 mb-2">Average Loan Size</div>
          <div className="text-2xl font-bold text-gray-900">{formatCurrency(analyticsData.overview.averageLoanSize)}</div>
          <div className="mt-2 text-sm text-gray-600">Across all active loans</div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="text-sm text-gray-600 mb-2">Average Loan Term</div>
          <div className="text-2xl font-bold text-gray-900">24 months</div>
          <div className="mt-2 text-sm text-gray-600">Weighted average</div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="text-sm text-gray-600 mb-2">Average Interest Rate</div>
          <div className="text-2xl font-bold text-gray-900">12.8%</div>
          <div className="mt-2 text-sm text-gray-600">Weighted average</div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="text-sm text-gray-600 mb-2">Portfolio Growth</div>
          <div className="text-2xl font-bold text-green-600">+18.5%</div>
          <div className="mt-2 text-sm text-gray-600">Year over year</div>
        </div>
      </div>
    </div>
  )
}