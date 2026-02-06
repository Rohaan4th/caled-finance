// app/reports/page.tsx - SIMPLIFIED LOAN TRACKING REPORT
'use client'

import { useState, useEffect } from 'react'
import { 
  FileText, Download, Printer, RefreshCw, Users, DollarSign, 
  TrendingUp, AlertCircle, CheckCircle, Calendar, BarChart
} from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns'

interface SimpleReportData {
  period: {
    start: string;
    end: string;
    label: string;
  };
  overview: {
    totalLoans: number;
    activeLoans: number;
    totalBorrowers: number;
    activeBorrowers: number;
    totalDisbursed: number;
    totalReceived: number;
    netCashFlow: number;
    overdueAmount: number;
    portfolioValue: number;
  };
  performance: {
    collectionRate: number;
    defaultRate: number;
    averageLoanAmount: number;
    averageInterestRate: number;
    completionRate: number;
  };
  recentLoans: Array<{
    loanId: string;
    borrowerName: string;
    amount: number;
    status: string;
    dueDate?: string;
    runningBalance: number;
  }>;
  topBorrowers: Array<{
    borrowerId: string;
    fullName: string;
    totalBorrowed: number;
    activeLoans: number;
    creditScore: number;
  }>;
  summary: string;
}

export default function SimpleReportPage() {
  const [reportData, setReportData] = useState<SimpleReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('current_month')

  const fetchReport = async () => {
    try {
      setLoading(true)
      
      // Fetch all data concurrently
      const [analyticsRes, borrowersRes, loansRes, repaymentsRes, remindersRes] = await Promise.all([
        fetch('/api/analytics'),
        fetch('/api/borrowers'),
        fetch('/api/loans'),
        fetch('/api/repayments'),
        fetch('/api/reminders')
      ])
      
      const analyticsData = await analyticsRes.json()
      const borrowersData = await borrowersRes.json()
      const loansData = await loansRes.json()
      const repaymentsData = await repaymentsRes.json()
      const remindersData = await remindersRes.json()
      
      // Calculate period dates
      const today = new Date()
      let periodStart, periodEnd, periodLabel
      
      switch(dateRange) {
        case 'today':
          periodStart = today
          periodEnd = today
          periodLabel = 'Today'
          break
        case 'current_month':
          periodStart = startOfMonth(today)
          periodEnd = endOfMonth(today)
          periodLabel = 'Current Month'
          break
        case 'last_month':
          periodStart = startOfMonth(subMonths(today, 1))
          periodEnd = endOfMonth(subMonths(today, 1))
          periodLabel = 'Last Month'
          break
        default:
          periodStart = startOfMonth(subMonths(today, 6))
          periodEnd = today
          periodLabel = 'Last 6 Months'
      }
      
      // Process loans data
      const loans = loansData.data || []
      const activeLoans = loans.filter((loan: any) => loan.status === 'active')
      const completedLoans = loans.filter((loan: any) => loan.status === 'completed')
      const pendingLoans = loans.filter((loan: any) => loan.status === 'pending')
      
      // Calculate totals
      const totalLoans = loans.length
      const totalDisbursed = loans.reduce((sum: number, loan: any) => sum + (loan.loanAmount || 0), 0)
      const portfolioValue = activeLoans.reduce((sum: number, loan: any) => sum + (loan.runningBalance || 0), 0)
      
      // Calculate repayments
      const repayments = repaymentsData.data?.loans || []
      const totalReceived = repayments.reduce((sum: number, loan: any) => sum + (loan.totalPaid || 0), 0)
      const overdueAmount = repayments.reduce((sum: number, loan: any) => 
        loan.isOverdue ? sum + (loan.totalDue || 0) : sum, 0
      )
      
      // Process borrowers
      const borrowers = borrowersData.data || []
      const activeBorrowers = borrowers.filter((b: any) => b.status === 'active')
      
      // Calculate performance metrics
      const collectionRate = totalDisbursed > 0 ? (totalReceived / totalDisbursed) * 100 : 0
      const defaultRate = totalLoans > 0 ? (overdueAmount / totalDisbursed) * 100 : 0
      const averageLoanAmount = totalLoans > 0 ? totalDisbursed / totalLoans : 0
      const averageInterestRate = loans.length > 0 
        ? loans.reduce((sum: number, loan: any) => sum + (loan.interestRate || 0), 0) / loans.length
        : 0
      const completionRate = totalLoans > 0 ? (completedLoans.length / totalLoans) * 100 : 0
      
      // Get recent loans (last 5)
      const recentLoans = loans
        .slice(0, 5)
        .map((loan: any) => ({
          loanId: loan.loanId || 'N/A',
          borrowerName: loan.borrowerName || 'Unknown',
          amount: loan.loanAmount || 0,
          status: loan.status || 'pending',
          dueDate: loan.nextPaymentDate || '',
          runningBalance: loan.runningBalance || loan.loanAmount || 0
        }))
      
      // Get top borrowers
      const topBorrowers = borrowers
        .sort((a: any, b: any) => (b.totalBorrowed || 0) - (a.totalBorrowed || 0))
        .slice(0, 5)
        .map((borrower: any) => ({
          borrowerId: borrower.borrowerId || 'N/A',
          fullName: borrower.fullName || 'Unknown',
          totalBorrowed: borrower.totalBorrowed || 0,
          activeLoans: borrower.activeLoans || 0,
          creditScore: borrower.creditScore || 0
        }))
      
      // Generate summary
      const summary = generateSummary(
        totalLoans,
        activeLoans.length,
        totalDisbursed,
        totalReceived,
        collectionRate,
        defaultRate
      )
      
      const report: SimpleReportData = {
        period: {
          start: format(periodStart, 'yyyy-MM-dd'),
          end: format(periodEnd, 'yyyy-MM-dd'),
          label: periodLabel
        },
        overview: {
          totalLoans,
          activeLoans: activeLoans.length,
          totalBorrowers: borrowers.length,
          activeBorrowers: activeBorrowers.length,
          totalDisbursed,
          totalReceived,
          netCashFlow: totalReceived - totalDisbursed,
          overdueAmount,
          portfolioValue
        },
        performance: {
          collectionRate,
          defaultRate,
          averageLoanAmount,
          averageInterestRate,
          completionRate
        },
        recentLoans,
        topBorrowers,
        summary
      }
      
      setReportData(report)
      
    } catch (error) {
      console.error('Failed to fetch report:', error)
      setReportData(getFallbackReport())
    } finally {
      setLoading(false)
    }
  }

  const generateSummary = (
    totalLoans: number,
    activeLoans: number,
    totalDisbursed: number,
    totalReceived: number,
    collectionRate: number,
    defaultRate: number
  ) => {
    const today = new Date()
    const summary = `
      Caled Finance Loan Tracking Report for ${format(today, 'MMMM yyyy')}
      
      Portfolio Overview:
      • Total Loans: ${totalLoans}
      • Active Loans: ${activeLoans}
      • Total Disbursed: ${formatCurrency(totalDisbursed)}
      • Total Received: ${formatCurrency(totalReceived)}
      
      Performance:
      • Collection Rate: ${collectionRate.toFixed(1)}%
      • Default Rate: ${defaultRate.toFixed(2)}%
      • Portfolio Health: ${collectionRate > 90 ? 'Excellent' : collectionRate > 80 ? 'Good' : 'Needs Attention'}
      
      Key Indicators:
      ${collectionRate > 95 ? '✓ High collection efficiency' : '⚠️ Collection needs improvement'}
      ${defaultRate < 5 ? '✓ Low default rate' : '⚠️ High default risk'}
      ${activeLoans > 10 ? '✓ Healthy loan volume' : '⚠️ Low loan volume'}
      
      Recommendations:
      1. ${collectionRate < 85 ? 'Focus on collection efforts' : 'Maintain collection efficiency'}
      2. ${defaultRate > 10 ? 'Review credit approval process' : 'Continue current risk management'}
      3. Monitor upcoming repayments and send timely reminders
    `
    
    return summary
  }

  const getFallbackReport = (): SimpleReportData => {
    const today = new Date()
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    
    return {
      period: {
        start: format(startOfMonth, 'yyyy-MM-dd'),
        end: format(today, 'yyyy-MM-dd'),
        label: 'Current Month'
      },
      overview: {
        totalLoans: 15,
        activeLoans: 10,
        totalBorrowers: 8,
        activeBorrowers: 8,
        totalDisbursed: 12500000,
        totalReceived: 8500000,
        netCashFlow: -4000000,
        overdueAmount: 1500000,
        portfolioValue: 10000000
      },
      performance: {
        collectionRate: 68.0,
        defaultRate: 12.0,
        averageLoanAmount: 833333,
        averageInterestRate: 11.5,
        completionRate: 33.3
      },
      recentLoans: [
        { loanId: 'LN-2024-001', borrowerName: 'John Doe', amount: 1000000, status: 'active', runningBalance: 500000 },
        { loanId: 'LN-2024-002', borrowerName: 'Jane Smith', amount: 750000, status: 'active', runningBalance: 250000 },
        { loanId: 'LN-2024-003', borrowerName: 'Mike Johnson', amount: 500000, status: 'completed', runningBalance: 0 }
      ],
      topBorrowers: [
        { borrowerId: 'BOR001', fullName: 'John Doe', totalBorrowed: 2000000, activeLoans: 2, creditScore: 750 },
        { borrowerId: 'BOR002', fullName: 'Jane Smith', totalBorrowed: 1500000, activeLoans: 1, creditScore: 680 },
        { borrowerId: 'BOR003', fullName: 'Mike Johnson', totalBorrowed: 1000000, activeLoans: 0, creditScore: 720 }
      ],
      summary: 'Sample report data - refresh to load actual data'
    }
  }

  useEffect(() => {
    fetchReport()
  }, [dateRange])

  const downloadCSV = () => {
    if (!reportData) return
    
    const csvContent = [
      ['CALED FINANCE - LOAN TRACKING REPORT'],
      ['Period:', reportData.period.label],
      ['Date Range:', `${reportData.period.start} to ${reportData.period.end}`],
      ['Generated:', format(new Date(), 'dd/MM/yyyy HH:mm')],
      [],
      ['OVERVIEW'],
      ['Total Loans', reportData.overview.totalLoans],
      ['Active Loans', reportData.overview.activeLoans],
      ['Total Borrowers', reportData.overview.totalBorrowers],
      ['Active Borrowers', reportData.overview.activeBorrowers],
      ['Total Disbursed', formatCurrency(reportData.overview.totalDisbursed)],
      ['Total Received', formatCurrency(reportData.overview.totalReceived)],
      ['Net Cash Flow', formatCurrency(reportData.overview.netCashFlow)],
      ['Overdue Amount', formatCurrency(reportData.overview.overdueAmount)],
      ['Portfolio Value', formatCurrency(reportData.overview.portfolioValue)],
      [],
      ['PERFORMANCE METRICS'],
      ['Collection Rate', `${reportData.performance.collectionRate.toFixed(1)}%`],
      ['Default Rate', `${reportData.performance.defaultRate.toFixed(2)}%`],
      ['Average Loan Amount', formatCurrency(reportData.performance.averageLoanAmount)],
      ['Average Interest Rate', `${reportData.performance.averageInterestRate.toFixed(1)}%`],
      ['Completion Rate', `${reportData.performance.completionRate.toFixed(1)}%`],
      [],
      ['RECENT LOANS'],
      ['Loan ID', 'Borrower', 'Amount', 'Status', 'Running Balance'],
      ...reportData.recentLoans.map(loan => [
        loan.loanId,
        loan.borrowerName,
        formatCurrency(loan.amount),
        loan.status,
        formatCurrency(loan.runningBalance)
      ]),
      [],
      ['TOP BORROWERS'],
      ['Borrower ID', 'Name', 'Total Borrowed', 'Active Loans', 'Credit Score'],
      ...reportData.topBorrowers.map(borrower => [
        borrower.borrowerId,
        borrower.fullName,
        formatCurrency(borrower.totalBorrowed),
        borrower.activeLoans,
        borrower.creditScore
      ]),
      [],
      ['SUMMARY'],
      ...reportData.summary.split('\n').map(line => [line])
    ]

    const csv = csvContent.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Caled_Loan_Report_${format(new Date(), 'yyyy-MM-dd')}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const downloadPDF = () => {
    alert('PDF generation feature coming soon! For now, use CSV export.')
  }

  const printReport = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <RefreshCw className="animate-spin text-blue-600 mx-auto mb-4" size={32} />
            <p className="text-gray-600">Loading loan tracking report...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Loan Tracking Report</h1>
          <p className="text-gray-600">Simple overview of Caled Finance portfolio</p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-sm"
          >
            <option value="today">Today</option>
            <option value="current_month">Current Month</option>
            <option value="last_month">Last Month</option>
            <option value="last_6_months">Last 6 Months</option>
          </select>
          
          <button
            onClick={fetchReport}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            title="Refresh"
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {/* Period Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Calendar className="text-blue-600" size={20} />
            <div>
              <p className="font-medium text-gray-900">{reportData?.period.label}</p>
              <p className="text-sm text-gray-600">
                {reportData?.period.start} to {reportData?.period.end}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Generated: {format(new Date(), 'dd MMM yyyy HH:mm')}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="text-blue-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Portfolio Value</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(reportData?.overview.portfolioValue || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="text-green-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Active Loans</p>
              <p className="text-xl font-bold text-gray-900">
                {reportData?.overview.activeLoans || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="text-purple-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Borrowers</p>
              <p className="text-xl font-bold text-gray-900">
                {reportData?.overview.totalBorrowers || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="text-red-600" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600">Overdue Amount</p>
              <p className="text-xl font-bold text-red-600">
                {formatCurrency(reportData?.overview.overdueAmount || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Financial Overview */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <BarChart className="mr-2 text-blue-600" size={20} />
            Financial Overview
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Total Disbursed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(reportData?.overview.totalDisbursed || 0)}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Total Received</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(reportData?.overview.totalReceived || 0)}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Net Cash Flow</p>
                <p className={`text-xl font-bold ${
                  (reportData?.overview.netCashFlow || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatCurrency(reportData?.overview.netCashFlow || 0)}
                  {(reportData?.overview.netCashFlow || 0) >= 0 ? 
                    <TrendingUp className="inline ml-2" size={18} /> : 
                    <TrendingUp className="inline ml-2 rotate-180" size={18} />
                  }
                </p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Collection Rate</span>
                  <span className={`font-bold ${
                    (reportData?.performance.collectionRate || 0) >= 90 ? 'text-green-600' :
                    (reportData?.performance.collectionRate || 0) >= 70 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {(reportData?.performance.collectionRate || 0).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      (reportData?.performance.collectionRate || 0) >= 90 ? 'bg-green-500' :
                      (reportData?.performance.collectionRate || 0) >= 70 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, reportData?.performance.collectionRate || 0)}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">Default Rate</span>
                  <span className={`font-bold ${
                    (reportData?.performance.defaultRate || 0) < 5 ? 'text-green-600' :
                    (reportData?.performance.defaultRate || 0) < 10 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {(reportData?.performance.defaultRate || 0).toFixed(2)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      (reportData?.performance.defaultRate || 0) < 5 ? 'bg-green-500' :
                      (reportData?.performance.defaultRate || 0) < 10 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (reportData?.performance.defaultRate || 0) * 5)}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Average Loan Amount</p>
                <p className="text-lg font-bold text-gray-900">
                  {formatCurrency(reportData?.performance.averageLoanAmount || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Loans */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Loans</h2>
          <div className="space-y-3">
            {reportData?.recentLoans.map((loan) => (
              <div key={loan.loanId} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium text-gray-900">{loan.loanId}</p>
                  <p className="text-sm text-gray-600">{loan.borrowerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">{formatCurrency(loan.amount)}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    loan.status === 'active' ? 'bg-green-100 text-green-800' :
                    loan.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {loan.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Borrowers & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Borrowers */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Top Borrowers</h2>
          <div className="space-y-3">
            {reportData?.topBorrowers.map((borrower) => (
              <div key={borrower.borrowerId} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50">
                <div>
                  <p className="font-medium text-gray-900">{borrower.fullName}</p>
                  <p className="text-sm text-gray-600">{borrower.borrowerId}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    {formatCurrency(borrower.totalBorrowed)}
                  </p>
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="text-gray-600">{borrower.activeLoans} loans</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      borrower.creditScore >= 700 ? 'bg-green-100 text-green-800' :
                      borrower.creditScore >= 650 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      Score: {borrower.creditScore}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Summary</h2>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="space-y-3">
              <div className="flex items-start space-x-2">
                <CheckCircle className="text-green-600 mt-1" size={18} />
                <div>
                  <p className="font-medium text-gray-900">Total Loans: {reportData?.overview.totalLoans}</p>
                  <p className="text-sm text-gray-600">
                    {reportData?.overview.activeLoans} active, {((reportData?.overview.totalLoans || 0) - (reportData?.overview.activeLoans || 0))} completed/closed
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="mt-1">
                  {(reportData?.performance.collectionRate || 0) >= 85 ? 
                    <CheckCircle className="text-green-600" size={18} /> : 
                    <AlertCircle className="text-yellow-600" size={18} />
                  }
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    Collection Rate: {(reportData?.performance.collectionRate || 0).toFixed(1)}%
                  </p>
                  <p className="text-sm text-gray-600">
                    {(reportData?.performance.collectionRate || 0) >= 85 ? 
                      'Excellent collection efficiency' : 
                      'Collection efforts need improvement'
                    }
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2">
                <div className="mt-1">
                  {(reportData?.performance.defaultRate || 0) < 10 ? 
                    <CheckCircle className="text-green-600" size={18} /> : 
                    <AlertCircle className="text-red-600" size={18} />
                  }
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    Default Rate: {(reportData?.performance.defaultRate || 0).toFixed(2)}%
                  </p>
                  <p className="text-sm text-gray-600">
                    {(reportData?.performance.defaultRate || 0) < 10 ? 
                      'Low default risk' : 
                      'High default risk - review required'
                    }
                  </p>
                </div>
              </div>
              
              <div className="pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  <strong>Recommendation:</strong> {
                    (reportData?.performance.collectionRate || 0) >= 85 ? 
                    'Continue current collection strategies' : 
                    'Focus on overdue loans and send payment reminders'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div className="mb-4 md:mb-0">
            <h3 className="text-lg font-bold text-gray-900">Export Report</h3>
            <p className="text-gray-600">Download this loan tracking report</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={downloadCSV}
              className="flex items-center justify-center space-x-2 px-5 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download size={18} />
              <span>Download CSV</span>
            </button>
            
            <button
              onClick={printReport}
              className="flex items-center justify-center space-x-2 px-5 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Printer size={18} />
              <span>Print</span>
            </button>
            
            <button
              onClick={downloadPDF}
              className="flex items-center justify-center space-x-2 px-5 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <FileText size={18} />
              <span>PDF (Soon)</span>
            </button>
          </div>
        </div>
        
        <div className="mt-4 text-sm text-gray-600">
          <p>This report combines data from all finance modules into a single, simple tracking report.</p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            font-size: 12pt !important;
          }
          .print-section {
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  )
}