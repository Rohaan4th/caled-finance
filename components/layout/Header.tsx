
'use client'

import { useState, useEffect } from 'react'
import { Search, Bell, ChevronDown, Calendar, Filter, Plus, TrendingUp, Download } from 'lucide-react'
import LoanForm from '../loans/LoanForm'

const Header = () => {
  const [isLoanFormOpen, setIsLoanFormOpen] = useState(false)
  const [currentDateTime, setCurrentDateTime] = useState('')
  const [activeLoansCount, setActiveLoansCount] = useState(0)
  const [repaymentRate, setRepaymentRate] = useState(0)

  // Get real Malawi time (CAT: GMT+2)
  const getMalawiTime = () => {
    const now = new Date()
    // Malawi is GMT+2 (CAT - Central Africa Time)
    // Use UTC and add 2 hours for Malawi time
    const malawiTime = new Date(now.getTime())
    
    // Format with Malawi timezone
    return new Date(malawiTime.toLocaleString('en-US', { timeZone: 'Africa/Blantyre' }))
  }

  // Fetch active loans count
  const fetchActiveLoans = async () => {
    try {
      const response = await fetch('/api/loans/stats')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setActiveLoansCount(data.data.activeLoans || 0)
          
          // Calculate repayment rate from real data
          const totalLoans = data.data.totalLoans || 0
          const activeLoans = data.data.activeLoans || 0
          
          // Fetch completed loans to calculate repayment rate
          const completedResponse = await fetch('/api/loans?status=completed&limit=1')
          if (completedResponse.ok) {
            const completedData = await completedResponse.json()
            const completedLoans = completedData.count || 0
            
            const totalProcessedLoans = activeLoans + completedLoans
            const rate = totalProcessedLoans > 0 ? 
              (completedLoans / totalProcessedLoans) * 100 : 0
            setRepaymentRate(Math.round(rate * 10) / 10)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching active loans:', error)
    }
  }

  // Update time every minute
  useEffect(() => {
    const updateDateTime = () => {
      const malawiTime = getMalawiTime()
      const dateStr = malawiTime.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
      const timeStr = malawiTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
      setCurrentDateTime(`${dateStr} • ${timeStr} CAT`)
    }

    updateDateTime() // Initial call
    const timer = setInterval(updateDateTime, 60000) // Update every minute

    // Fetch active loans
    fetchActiveLoans()
    const loansTimer = setInterval(fetchActiveLoans, 300000) // Update every 5 minutes

    return () => {
      clearInterval(timer)
      clearInterval(loansTimer)
    }
  }, [])

  // Add the missing return statement and JSX
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 lg:px-8 py-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
        {/* Left side - Search and Date */}
        <div className="flex-1 flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search loans, borrowers, or transactions..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-3 py-2 bg-blue-50 rounded-lg">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">{currentDateTime}</span>
            </div>
          </div>
        </div>

        {/* Right side - Stats and Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          {/* Stats */}
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-sm text-gray-600">Active</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{activeLoansCount}</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center space-x-1">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span className="text-sm text-gray-600">Repaid</span>
              </div>
              <div className="text-xl font-bold text-green-600">{repaymentRate}%</div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setIsLoanFormOpen(true)}
              className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">New Loan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loan Form Modal */}
      {isLoanFormOpen && (
        <LoanForm
          isOpen={isLoanFormOpen}
          onClose={() => setIsLoanFormOpen(false)}
          onSubmit={async () => {
            setIsLoanFormOpen(false)
            fetchActiveLoans()
          }}
        />
      )}
    </header>
  )
}

export default Header
