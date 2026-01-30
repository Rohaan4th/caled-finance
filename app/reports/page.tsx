// app/reports/page.tsx
'use client'

import { useState } from 'react'
import { FileText, Download, Printer, Eye, Calendar, TrendingUp, TrendingDown, Filter, BarChart3, PieChart } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, subMonths } from 'date-fns'

const reports = [
  {
    id: 'REP-2024-001',
    title: 'Monthly Portfolio Report',
    type: 'portfolio',
    period: 'January 2024',
    generated: '2024-02-01',
    size: '2.4 MB',
    status: 'generated',
    data: {
      totalLoans: 45,
      totalAmount: 22500000,
      growth: 12.5,
    },
  },
  {
    id: 'REP-2024-002',
    title: 'Risk Assessment Report',
    type: 'risk',
    period: 'Q4 2023',
    generated: '2024-01-15',
    size: '1.8 MB',
    status: 'generated',
    data: {
      defaultRate: 1.8,
      highRiskLoans: 12,
    },
  },
  {
    id: 'REP-2024-003',
    title: 'Collection Performance',
    type: 'collection',
    period: 'December 2023',
    generated: '2024-01-05',
    size: '1.2 MB',
    status: 'generated',
    data: {
      collectionRate: 94.2,
      overdueAmount: 1250000,
    },
  },
  {
    id: 'REP-2024-004',
    title: 'Year-End Financial Summary',
    type: 'financial',
    period: '2023',
    generated: '2024-01-10',
    size: '5.6 MB',
    status: 'generated',
    data: {
      revenue: 185000000,
      profit: 45500000,
    },
  },
  {
    id: 'REP-2024-005',
    title: 'Borrower Demographics',
    type: 'demographic',
    period: 'H2 2023',
    generated: '2024-01-20',
    size: '3.1 MB',
    status: 'generated',
    data: {
      avgAge: 42,
      maleFemaleRatio: '65:35',
    },
  },
]

const reportTypes = [
  { id: 'all', label: 'All Reports' },
  { id: 'portfolio', label: 'Portfolio Reports' },
  { id: 'risk', label: 'Risk Reports' },
  { id: 'collection', label: 'Collection Reports' },
  { id: 'financial', label: 'Financial Reports' },
  { id: 'demographic', label: 'Demographic Reports' },
]

const typeColors: Record<string, string> = {
  portfolio: 'bg-blue-100 text-blue-800',
  risk: 'bg-red-100 text-red-800',
  collection: 'bg-green-100 text-green-800',
  financial: 'bg-purple-100 text-purple-800',
  demographic: 'bg-amber-100 text-amber-800',
}

export default function ReportsPage() {
  const [selectedType, setSelectedType] = useState('all')
  const [dateRange, setDateRange] = useState('last_30_days')
  const [generatingReport, setGeneratingReport] = useState<string | null>(null)

  const filteredReports = reports.filter(report => 
    selectedType === 'all' || report.type === selectedType
  )

  const generateReport = (type: string) => {
    setGeneratingReport(type)
    setTimeout(() => {
      alert(`${type.replace('_', ' ')} report generated successfully!`)
      setGeneratingReport(null)
    }, 2000)
  }

  const downloadReport = (reportId: string) => {
    alert(`Downloading report ${reportId}...`)
  }

  const printReport = (reportId: string) => {
    alert(`Printing report ${reportId}...`)
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-600">Generate and manage comprehensive reports</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button 
            onClick={() => generateReport('monthly_portfolio')}
            disabled={generatingReport !== null}
            className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200 disabled:opacity-50"
          >
            <FileText size={18} />
            <span className="font-medium">
              {generatingReport === 'monthly_portfolio' ? 'Generating...' : 'Generate Report'}
            </span>
          </button>
        </div>
      </div>

      {/* Report Types Navigation */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-2">
          {reportTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                selectedType === type.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Reports</p>
              <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <FileText className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-blue-600">1</p>
              <p className="text-sm text-gray-600 mt-1">report generated</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Data</p>
              <p className="text-2xl font-bold text-gray-900">14.1 MB</p>
              <p className="text-sm text-gray-600 mt-1">across all reports</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <BarChart3 className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Report Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Calendar size={18} className="text-gray-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="last_30_days">Last 30 Days</option>
                <option value="last_90_days">Last 90 Days</option>
                <option value="this_year">This Year</option>
                <option value="last_year">Last Year</option>
                <option value="all_time">All Time</option>
              </select>
            </div>
            
            <select className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Sort by: Most Recent</option>
              <option value="oldest">Oldest First</option>
              <option value="size">File Size</option>
              <option value="type">Report Type</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
              <Filter size={18} />
              <span>Advanced Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredReports.map((report) => (
          <div key={report.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${typeColors[report.type]}`}>
                      {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                      {report.size}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{report.title}</h3>
                  <p className="text-gray-600 mt-1">Period: {report.period}</p>
                </div>
                <FileText size={24} className="text-gray-400" />
              </div>
              
              {/* Report Data Preview */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-2 gap-4">
                  {report.type === 'portfolio' && (
                    <>
                      <div>
                        <p className="text-sm text-gray-600">Total Loans</p>
                        <p className="text-xl font-bold text-gray-900">{report.data.totalLoans}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="text-xl font-bold text-gray-900">{formatCurrency(report.data.totalAmount || 0)}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-sm text-gray-600">Growth</p>
                        <div className="flex items-center">
                          <TrendingUp size={16} className="text-green-500 mr-2" />
                          <span className="text-lg font-bold text-green-600">+{report.data.growth}%</span>
                        </div>
                      </div>
                    </>
                  )}
                  
                  {report.type === 'risk' && (
                    <>
                      <div>
                        <p className="text-sm text-gray-600">Default Rate</p>
                        <p className="text-xl font-bold text-red-600">{report.data.defaultRate}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">High Risk Loans</p>
                        <p className="text-xl font-bold text-orange-600">{report.data.highRiskLoans}</p>
                      </div>
                    </>
                  )}
                  
                  {report.type === 'collection' && (
                    <>
                      <div>
                        <p className="text-sm text-gray-600">Collection Rate</p>
                        <p className="text-xl font-bold text-green-600">{report.data.collectionRate}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Overdue Amount</p>
                        <p className="text-xl font-bold text-red-600">{formatCurrency(report.data.overdueAmount || 0)}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Generated: {format(new Date(report.generated), 'MMM dd, yyyy')}
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadReport(report.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Download"
                  >
                    <Download size={18} className="text-gray-600" />
                  </button>
                  <button
                    onClick={() => printReport(report.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Print"
                  >
                    <Printer size={18} className="text-gray-600" />
                  </button>
                  <button
                    onClick={() => alert(`Viewing report ${report.id}`)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Preview"
                  >
                    <Eye size={18} className="text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Report Generation Tools */}
      <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Report Generation</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Portfolio Snapshot</h3>
              <BarChart3 size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-gray-600 mb-4">Generate a quick overview of current portfolio status</p>
            <button
              onClick={() => generateReport('portfolio_snapshot')}
              disabled={generatingReport !== null}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {generatingReport === 'portfolio_snapshot' ? 'Generating...' : 'Generate'}
            </button>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Risk Summary</h3>
              <PieChart size={20} className="text-red-600" />
            </div>
            <p className="text-sm text-gray-600 mb-4">Detailed risk assessment across all loans</p>
            <button
              onClick={() => generateReport('risk_summary')}
              disabled={generatingReport !== null}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {generatingReport === 'risk_summary' ? 'Generating...' : 'Generate'}
            </button>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Collection Report</h3>
              <TrendingUp size={20} className="text-green-600" />
            </div>
            <p className="text-sm text-gray-600 mb-4">Collection performance and overdue analysis</p>
            <button
              onClick={() => generateReport('collection_report')}
              disabled={generatingReport !== null}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {generatingReport === 'collection_report' ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
      </div>

      {/* Report Templates */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Report Templates</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Monthly', 'Quarterly', 'Annual', 'Custom'].map((template) => (
            <div key={template} className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:border-blue-300 cursor-pointer transition-colors">
              <FileText size={24} className="text-gray-400 mx-auto mb-2" />
              <div className="font-medium text-gray-900">{template} Report</div>
              <div className="text-sm text-gray-600 mt-1">Click to use template</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}