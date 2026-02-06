// components/layout/Header.tsx - UPDATED WITH MOBILE SUPPORT
'use client'

import { useState, useEffect } from 'react'
import { Search, Bell, Calendar, Plus, TrendingUp } from 'lucide-react'
import { useLoanForm } from '../providers/LoanFormProvider'
import MobileHeader from '../../components/layout/MobileHeader'

const Header = () => {
  const { openLoanForm } = useLoanForm();
  const [currentDateTime, setCurrentDateTime] = useState('')
  const [activeLoansCount, setActiveLoansCount] = useState(0)
  const [repaymentRate, setRepaymentRate] = useState(0)

  const getMalawiTime = () => {
    const now = new Date()
    return new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Blantyre' }))
  }

  const fetchActiveLoans = async () => {
    try {
      const response = await fetch('/api/loans/stats')
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      
      const data = await response.json()
      if (data.success) {
        setActiveLoansCount(data.data.activeLoans || 0)
        setRepaymentRate(data.data.repaymentRate || 0)
      } else {
        console.error('Failed to fetch stats:', data.error)
        setActiveLoansCount(0)
        setRepaymentRate(0)
      }
    } catch (error) {
      console.error('Error fetching active loans:', error)
      setActiveLoansCount(0)
      setRepaymentRate(0)
    }
  }

  useEffect(() => {
    const updateDateTime = () => {
      try {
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
      } catch (error) {
        console.error('Error updating time:', error)
        setCurrentDateTime('Loading time...')
      }
    }

    updateDateTime()
    const timer = setInterval(updateDateTime, 60000)

    fetchActiveLoans()
    const loansTimer = setInterval(fetchActiveLoans, 300000)

    return () => {
      clearInterval(timer)
      clearInterval(loansTimer)
    }
  }, [])

  return (
    <>
      {/* Mobile Header */}
      <MobileHeader />

      {/* Desktop Header */}
      <header className="hidden md:block sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 lg:px-8 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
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

          <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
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

            <div className="flex items-center space-x-2">
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              
              <button
                onClick={openLoanForm}
                className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">New Loan</span>
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

export default Header