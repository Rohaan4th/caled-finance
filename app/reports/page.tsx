// app/reports/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { FileText, Download, Printer, Eye, Calendar, TrendingUp, TrendingDown, Filter, BarChart3, PieChart, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, subMonths } from 'date-fns'

interface ReportData {
  period: {
    start: string;
    end: string;
    label: string;
  };
  summary: {
    totalDisbursed: number;
    totalReceived: number;
    netCashFlow: number;
    totalOverdue: number;
    activeBorrowers: number;
    activeLoans: number;
    totalPortfolioValue: number;
  };
  performance: {
    collectionEfficiency: number;
    defaultRate: number;
    portfolioHealth: string;
  };
  portfolioBreakdown: Array<{
    _id: string;
    total: number;
    count: number;
  }>;
  insights: string[];
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('current_month')
  const [generatingReport, setGeneratingReport] = useState<string | null>(null)

  const fetchReport = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/reports/summary?period=${dateRange}`)
      const data = await response.json()
      
      if (data.success) {
        setReportData(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch report:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport()
  }, [dateRange])

  const generateReport = async (type: string) => {
    setGeneratingReport(type)
    try {
      // Call API to generate and download report
      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reportType: type, period: dateRange })
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${type}_report_${format(new Date(), 'yyyy-MM-dd')}.pdf`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        
        alert(`${type.replace('_', ' ')} report generated successfully!`)
      }
    } catch (error) {
      console.error('Error generating report:', error)
      alert('Failed to generate report')
    } finally {
      setGeneratingReport(null)
    }
  }

  const downloadReport = () => {
    if (!reportData) return
    
    // Create a simple CSV export
    const csvContent = [
      ['Financial Report', reportData.period.label],
      ['Period', `${format(new Date(reportData.period.start), 'dd/MM/yyyy')} - ${format(new Date(reportData.period.end), 'dd/MM/yyyy')}`],
      [],
      ['Summary'],
      ['Total Amount Disbursed', formatCurrency(reportData.summary.totalDisbursed)],
      ['Total Amount Received', formatCurrency(reportData.summary.totalReceived)],
      ['Net Cash Flow', formatCurrency(reportData.summary.netCashFlow)],
      ['Total Overdue', formatCurrency(reportData.summary.totalOverdue)],
      ['Active Borrowers', reportData.summary.activeBorrowers],
      ['Active Loans', reportData.summary.activeLoans],
      ['Total Portfolio Value', formatCurrency(reportData.summary.totalPortfolioValue)],
      [],
      ['Performance Metrics'],
      ['Collection Efficiency', `${reportData.performance.collectionEfficiency.toFixed(1)}%`],
      ['Default Rate', `${reportData.performance.defaultRate.toFixed(2)}%`],
      ['Portfolio Health', reportData.performance.portfolioHealth],
      [],
      ['Portfolio Breakdown']
    ]

    // Add portfolio breakdown
    reportData.portfolioBreakdown.forEach(item => {
      csvContent.push([item._id, formatCurrency(item.total), `${item.count} loans`])
    })

    csvContent.push([])
    csvContent.push(['Insights & Recommendations'])
    reportData.insights.forEach(insight => {
      csvContent.push([insight])
    })

    const csv = csvContent.map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financial_report_${format(new Date(), 'yyyy-MM-dd')}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const printReport = () => {
    window.print()
  }

  if (loading || !reportData) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Financial Reports</h1>
            <p className="text-gray-600">Loading report data...</p>
          </div>
        </div>
        <div className="flex justify-center py-12">
          <RefreshCw className="animate-spin text-blue-600" size={32} />
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Financial Reports</h1>
          <p className="text-gray-600">Cash flow analysis and financial guidance</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button
            onClick={fetchReport}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium">Refresh</span>
          </button>
          <button 
            onClick={() => generateReport('financial_summary')}
            disabled={generatingReport !== null}
            className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200 disabled:opacity-50"
          >
            <FileText size={18} />
            <span className="font-medium">
              {generatingReport === 'financial_summary' ? 'Generating...' : 'Generate PDF'}
            </span>
          </button>
        </div>
      </div>

      {/* Period Selection */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Calendar size={18} className="text-gray-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="current_month">Current Month</option>
              <option value="last_month">Last Month</option>
              <option value="quarter">Last Quarter</option>
              <option value="year">Last Year</option>
            </select>
          </div>
          <div className="text-sm text-gray-600">
            Period: {format(new Date(reportData.period.start), 'dd/MM/yyyy')} - {format(new Date(reportData.period.end), 'dd/MM/yyyy')}
          </div>
        </div>
      </div>

      {/* Cash Flow Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Total Disbursed</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(reportData.summary.totalDisbursed)}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <TrendingDown className="text-blue-600" size={24} />
            </div>
          </div>
          <p className="text-sm text-gray-600">Money lent out in period</p>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Total Received</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(reportData.summary.totalReceived)}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
          <p className="text-sm text-gray-600">Repayments received in period</p>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Net Cash Flow</p>
              <p className={`text-2xl font-bold ${
                reportData.summary.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {formatCurrency(reportData.summary.netCashFlow)}
              </p>
            </div>
            <div className={`p-3 rounded-lg ${
              reportData.summary.netCashFlow >= 0 ? 'bg-green-50' : 'bg-red-50'
            }`}>
              {reportData.summary.netCashFlow >= 0 ? (
                <TrendingUp className="text-green-600" size={24} />
              ) : (
                <TrendingDown className="text-red-600" size={24} />
              )}
            </div>
          </div>
          <p className="text-sm text-gray-600">
            {reportData.summary.netCashFlow >= 0 ? 'Positive' : 'Negative'} cash position
          </p>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Performance Indicators</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Collection Efficiency</span>
                <span className={`font-bold ${
                  reportData.performance.collectionEfficiency >= 90 ? 'text-green-600' :
                  reportData.performance.collectionEfficiency >= 80 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {reportData.performance.collectionEfficiency.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    reportData.performance.collectionEfficiency >= 90 ? 'bg-green-500' :
                    reportData.performance.collectionEfficiency >= 80 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, reportData.performance.collectionEfficiency)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">Percentage of expected repayments collected</p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Default Rate</span>
                <span className={`font-bold ${
                  reportData.performance.defaultRate < 2 ? 'text-green-600' :
                  reportData.performance.defaultRate < 5 ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {reportData.performance.defaultRate.toFixed(2)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    reportData.performance.defaultRate < 2 ? 'bg-green-500' :
                    reportData.performance.defaultRate < 5 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, reportData.performance.defaultRate * 10)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">Percentage of loans in default</p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Portfolio Health</span>
                <span className={`font-bold ${
                  reportData.performance.portfolioHealth === 'Excellent' ? 'text-green-600' :
                  reportData.performance.portfolioHealth === 'Good' ? 'text-blue-600' :
                  reportData.performance.portfolioHealth === 'Fair' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {reportData.performance.portfolioHealth}
                </span>
              </div>
              <p className="text-xs text-gray-500">Overall health assessment</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Portfolio Overview</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Total Portfolio Value</span>
                <span className="font-bold text-gray-900">
                  {formatCurrency(reportData.summary.totalPortfolioValue)}
                </span>
              </div>
              <p className="text-xs text-gray-500">Current value of all active loans</p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Active Loans</span>
                <span className="font-bold text-blue-600">{reportData.summary.activeLoans}</span>
              </div>
              <p className="text-xs text-gray-500">Currently active loan accounts</p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Active Borrowers</span>
                <span className="font-bold text-green-600">{reportData.summary.activeBorrowers}</span>
              </div>
              <p className="text-xs text-gray-500">Borrowers with active loans</p>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Overdue Amount</span>
                <span className="font-bold text-red-600">
                  {formatCurrency(reportData.summary.totalOverdue)}
                </span>
              </div>
              <p className="text-xs text-gray-500">Total overdue payments</p>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Insights & Recommendations */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Financial Insights & Recommendations</h2>
          <FileText size={24} className="text-gray-400" />
        </div>
        
        <div className="space-y-4">
          {reportData.insights.map((insight, index) => {
            const isWarning = insight.includes('⚠️') || insight.includes('🚨')
            const isPositive = insight.includes('✅')
            
            return (
              <div key={index} className={`flex items-start space-x-3 p-4 rounded-lg ${
                isWarning ? 'bg-red-50 border border-red-100' :
                isPositive ? 'bg-green-50 border border-green-100' :
                'bg-blue-50 border border-blue-100'
              }`}>
                <div className={`mt-1 ${
                  isWarning ? 'text-red-600' :
                  isPositive ? 'text-green-600' :
                  'text-blue-600'
                }`}>
                  {isWarning ? <AlertCircle size={20} /> : 
                   isPositive ? <CheckCircle size={20} /> : 
                   <FileText size={20} />}
                </div>
                <p className={`flex-1 ${
                  isWarning ? 'text-red-800' :
                  isPositive ? 'text-green-800' :
                  'text-blue-800'
                }`}>
                  {insight}
                </p>
              </div>
            )
          })}
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="font-bold text-gray-900 mb-4">Recommended Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportData.summary.netCashFlow < 0 && (
              <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-lg">
                <h4 className="font-semibold text-yellow-800 mb-2">Improve Cash Flow</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Increase collection efforts for overdue loans</li>
                  <li>• Review disbursement criteria to reduce risk</li>
                  <li>• Consider staggered disbursement schedules</li>
                </ul>
              </div>
            )}
            
            {reportData.performance.collectionEfficiency < 80 && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-lg">
                <h4 className="font-semibold text-red-800 mb-2">Enhance Collections</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• Implement automated payment reminders</li>
                  <li>• Offer payment plan options for struggling borrowers</li>
                  <li>• Review collection team performance</li>
                </ul>
              </div>
            )}
            
            {reportData.performance.defaultRate > 5 && (
              <div className="p-4 bg-purple-50 border border-purple-100 rounded-lg">
                <h4 className="font-semibold text-purple-800 mb-2">Reduce Default Risk</h4>
                <ul className="text-sm text-purple-700 space-y-1">
                  <li>• Tighten credit assessment criteria</li>
                  <li>• Increase collateral requirements for high-risk loans</li>
                  <li>• Implement early warning systems</li>
                </ul>
              </div>
            )}
            
            <div className="p-4 bg-green-50 border border-green-100 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">Growth Opportunities</h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Expand lending to high-performing borrower segments</li>
                <li>• Introduce new loan products based on market demand</li>
                <li>• Consider referral programs for existing borrowers</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Export Report</h2>
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <button
            onClick={downloadReport}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download size={20} />
            <span>Download CSV</span>
          </button>
          
          <button
            onClick={() => generateReport('detailed_analysis')}
            disabled={generatingReport !== null}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <FileText size={20} />
            <span>
              {generatingReport === 'detailed_analysis' ? 'Generating...' : 'Generate PDF Report'}
            </span>
          </button>
          
          <button
            onClick={printReport}
            className="flex items-center justify-center space-x-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Printer size={20} />
            <span>Print Report</span>
          </button>
          
          <button className="flex items-center justify-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <Eye size={20} />
            <span>Preview</span>
          </button>
        </div>
      </div>
    </div>
  )
}