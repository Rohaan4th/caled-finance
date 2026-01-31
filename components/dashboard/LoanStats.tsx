// components/dashboard/LoanStats.tsx
'use client'

import { useEffect, useState } from 'react'
import { DollarSign, Users, TrendingUp, AlertCircle } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'

const LoanStats = () => {
  const [stats, setStats] = useState({
    totalLoans: 0,
    activeLoans: 0,
    pendingLoans: 0,
    portfolioValue: 0,
    defaultedLoans: 0,
    repaymentRate: 0
  })
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/loans/stats')
      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setStats(data.data)
        }
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-32"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total Portfolio</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.portfolioValue)}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg">
            <DollarSign className="text-blue-600" size={24} />
          </div>
        </div>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Active Loans</p>
            <p className="text-2xl font-bold text-green-600">{stats.activeLoans}</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <Users className="text-green-600" size={24} />
          </div>
        </div>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Repayment Rate</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.repaymentRate}%</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg">
            <TrendingUp className="text-emerald-600" size={24} />
          </div>
        </div>
      </div>
      
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Defaulted Loans</p>
            <p className="text-2xl font-bold text-red-600">{stats.defaultedLoans}</p>
          </div>
          <div className="p-3 bg-red-50 rounded-lg">
            <AlertCircle className="text-red-600" size={24} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoanStats