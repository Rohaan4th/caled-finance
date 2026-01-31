// components/Header.tsx
'use client'

import { useState, useEffect } from 'react'
import { Search, Bell, ChevronDown, Calendar, Filter, Plus, TrendingUp, Download } from 'lucide-react'
import LoanForm from '../loans/LoanForm'

const Header = () => {
  const [isLoanFormOpen, setIsLoanFormOpen] = useState(false)
  const [currentDateTime, setCurrentDateTime] = useState('')
  const [activeLoansCount, setActiveLoansCount] = useState(0)
  const [repaymentRate, setRepaymentRate] = useState(0)

  // Get Malawi time (CAT: GMT+2)
  const getMalawiTime = () => {
    const now = new Date()
    // Malawi is GMT+2 (CAT)
    const malawiTime = new Date(now.getTime() + (2 * 60 * 60 * 1000))
    return malawiTime
  }

  // Fetch active loans count
  const fetchActiveLoans = async () => {
    try {
      const response = await fetch('/api/loans?status=active&limit=1')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setActiveLoansCount(data.count || 0)
          
          // Calculate repayment rate
          if (data.data && data.data.length > 0) {
            const totalLoans = data.count || 0
            const paidLoans = data.data.filter((loan: any) => 
              loan.totalPaid && loan.totalPaid >= (loan.loanAmount || 0)
            ).length
            
            const rate = totalLoans > 0 ? (paidLoans / totalLoans) * 100 : 0
            setRepaymentRate(Math.round(rate * 10) / 10) // One decimal place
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
        hour12: true,
        timeZone: 'Africa/Blantyre'
      })
      setCurrentDateTime(`${dateStr} • ${timeStr} CAT`)
    }

    updateDateTime() // Initial call
    const timer = setInterval(updateDateTime, 60000) // Update every minute

    // Fetch active loans
    fetchActiveLoans()
    const loansTimer = setInterval(fetchActiveLoans, 30000) // Update every 30 seconds

    return () => {
      clearInterval(timer)
      clearInterval(loansTimer)
    }
  }, [])

  const handleCreateLoan = async (loanData: any) => {
    try {
      const response = await fetch('/api/loans/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loanData),
      })

      const result = await response.json()

      if (result.success) {
        alert(`✅ Loan application submitted successfully!\nLoan ID: ${result.loanId}`)
        // Refresh the page to show new loan
        window.location.reload()
      } else {
        alert(`❌ Error: ${result.error}`)
      }
    } catch (error) {
      console.error('Error creating loan:', error)
      alert('❌ Failed to submit loan application. Please try again.')
    }
  }

  return (
    <>
      <header className="sticky top-0 z-10 bg-white/95 border-b border-gray-200 px-6 lg:px-8 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          {/* Left: Search & Date */}
          <div className="flex items-center space-x-6">
            {/* Date Selector */}
            <div className="hidden md:flex items-center space-x-2 px-4 py-2.5 bg-emerald-50 border border-emerald-100 rounded-lg">
              <Calendar size={18} className="text-emerald-600" />
              <span className="font-medium text-gray-700">
                {currentDateTime || 'Loading time...'}
              </span>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="search"
                placeholder="Search loans, borrowers, or ID..."
                className="pl-12 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 w-64 lg:w-80 transition-all duration-200"
              />
            </div>
          </div>

          {/* Right: Actions & User */}
          <div className="flex items-center space-x-4">
            {/* Action Buttons */}
            <div className="hidden lg:flex items-center space-x-3">
              <button 
                onClick={() => setIsLoanFormOpen(true)}
                className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-400 text-white rounded-lg hover:shadow-md transition-all duration-200"
              >
                <Plus size={18} />
                <span className="font-medium">New Loan</span>
              </button>
              
              <button className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200">
                <Filter size={18} />
                <span className="font-medium">Filter</span>
              </button>
              
              <button className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200">
                <Download size={18} />
                <span className="font-medium">Export</span>
              </button>
            </div>

            {/* Notifications */}
            <button className="relative p-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200">
              <Bell size={20} className="text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>

            {/* Quick Stats */}
            <div className="hidden xl:flex items-center space-x-6 pl-6 border-l border-gray-200">
              <div className="text-right">
                <p className="text-xs text-gray-500 font-medium">Active Loans</p>
                <p className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                  {activeLoansCount.toLocaleString()}
                </p>
              </div>
              
              <div className="flex items-center space-x-2 text-green-600">
                <TrendingUp size={18} />
                <div className="text-right">
                  <p className="text-xs font-medium">
                    {repaymentRate > 0 ? `${repaymentRate}%` : '0%'}
                  </p>
                  <p className="text-xs text-gray-500">Repayment Rate</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Loan Form Modal */}
      <LoanForm
        isOpen={isLoanFormOpen}
        onClose={() => setIsLoanFormOpen(false)}
        onSubmit={handleCreateLoan}
      />
    </>
  )
}

export default Header