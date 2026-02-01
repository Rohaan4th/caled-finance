// app/borrowers/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, UserPlus, Phone, Mail, TrendingUp, AlertCircle, CheckCircle, XCircle, MoreVertical, RefreshCw, MessageCircle, X, Building } from 'lucide-react'

// Define interface
interface Borrower {
  _id: string;
  borrowerId: string;
  fullName: string;
  email: string;
  phone: string;
  totalLoans: number;
  activeLoans: number;
  totalBorrowed: number;
  totalRepaid: number;
  creditScore: number;
  status: 'active' | 'inactive' | 'blocked' | 'pending_verification';
  createdAt: string;
  nationalId?: string;
  dateOfBirth?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  employment?: {
    status?: string;
    company?: string;
    position?: string;
    salary?: number;
  };
}

// Format currency helper
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-MW', {
    style: 'currency',
    currency: 'MWK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

export default function BorrowersPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [borrowers, setBorrowers] = useState<Borrower[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [addingBorrower, setAddingBorrower] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  
  // Stats
  const [stats, setStats] = useState({
    totalBorrowers: 0,
    activeBorrowers: 0,
    totalPortfolio: 0,
    avgCreditScore: 0
  })

  // Fetch borrowers with robust error handling
  const fetchBorrowers = useCallback(async () => {
    console.log('🔄 Fetching borrowers...')
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/borrowers')
      
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`)
      }
      
      const result = await response.json()
      console.log('📊 API Result:', result)
      
      if (!result.success) {
        throw new Error(result.error || 'API request failed')
      }
      
      // Ensure data is an array - critical fix
      const data = result.data || []
      const borrowersData = Array.isArray(data) ? data : []
      
      console.log(`✅ Received ${borrowersData.length} borrowers`)
      
      // Ensure each borrower has required fields
      const validatedBorrowers = borrowersData.map((borrower: any) => ({
        _id: borrower._id || `temp-${Date.now()}-${Math.random()}`,
        borrowerId: borrower.borrowerId || 'N/A',
        fullName: borrower.fullName || 'Unknown Borrower',
        email: borrower.email || 'No email',
        phone: borrower.phone || 'No phone',
        totalLoans: typeof borrower.totalLoans === 'number' ? borrower.totalLoans : 0,
        activeLoans: typeof borrower.activeLoans === 'number' ? borrower.activeLoans : 0,
        totalBorrowed: typeof borrower.totalBorrowed === 'number' ? borrower.totalBorrowed : 0,
        totalRepaid: typeof borrower.totalRepaid === 'number' ? borrower.totalRepaid : 0,
        creditScore: typeof borrower.creditScore === 'number' ? Math.max(300, Math.min(850, borrower.creditScore)) : 500,
        status: ['active', 'inactive', 'blocked', 'pending_verification'].includes(borrower.status) 
          ? borrower.status 
          : 'active',
        createdAt: borrower.createdAt || new Date().toISOString(),
        nationalId: borrower.nationalId,
        dateOfBirth: borrower.dateOfBirth,
        address: borrower.address || {},
        employment: borrower.employment || {}
      })) as Borrower[]
      
      setBorrowers(validatedBorrowers)
      setStats(result.stats || {
        totalBorrowers: validatedBorrowers.length,
        activeBorrowers: validatedBorrowers.filter(b => b.status === 'active').length,
        totalPortfolio: validatedBorrowers.reduce((sum, b) => sum + b.totalBorrowed, 0),
        avgCreditScore: validatedBorrowers.length > 0 
          ? Math.round(validatedBorrowers.reduce((sum, b) => sum + b.creditScore, 0) / validatedBorrowers.length)
          : 0
      })
      
    } catch (err: any) {
      console.error('❌ Fetch error:', err)
      setError(err.message || 'Failed to load borrowers')
      // Set empty array to prevent map errors
      setBorrowers([])
      setStats({
        totalBorrowers: 0,
        activeBorrowers: 0,
        totalPortfolio: 0,
        avgCreditScore: 0
      })
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load
  useEffect(() => {
    fetchBorrowers()
  }, [fetchBorrowers, refreshKey])

  // Status colors
  const statusColors: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
    active: {
      bg: 'bg-emerald-100',
      text: 'text-emerald-800',
      icon: <CheckCircle size={16} className="text-emerald-600" />
    },
    inactive: {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      icon: <AlertCircle size={16} className="text-gray-600" />
    },
    blocked: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      icon: <XCircle size={16} className="text-red-600" />
    },
    pending_verification: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      icon: <AlertCircle size={16} className="text-yellow-600" />
    },
  }

  // Safely filter borrowers - ALWAYS returns an array
  const filteredBorrowers = Array.isArray(borrowers) 
    ? borrowers.filter(borrower => {
        if (!borrower) return false
        
        const searchLower = searchTerm.toLowerCase()
        const fullName = borrower.fullName?.toLowerCase() || ''
        const email = borrower.email?.toLowerCase() || ''
        const phone = borrower.phone || ''
        const borrowerId = borrower.borrowerId?.toLowerCase() || ''
        const nationalId = borrower.nationalId || ''
        
        const matchesSearch = 
          fullName.includes(searchLower) ||
          email.includes(searchLower) ||
          phone.includes(searchTerm) ||
          borrowerId.includes(searchLower) ||
          nationalId.includes(searchTerm)
        
        const matchesStatus = statusFilter === 'all' || borrower.status === statusFilter
        
        return matchesSearch && matchesStatus
      })
    : []

  // Handle WhatsApp
  const handleWhatsApp = (phone: string) => {
    if (!phone) return
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone) {
      window.open(`https://wa.me/${cleanPhone}`, '_blank')
    }
  }

  // Handle refresh
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1)
  }

  // Handle retry after error
  const handleRetry = () => {
    setError(null)
    handleRefresh()
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Borrowers</h1>
          <p className="text-gray-600">Manage all clients with active and completed loans</p>
        </div>
        
        <div className="flex flex-wrap gap-3 mt-4 lg:mt-0">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw size={18} className={`text-gray-600 ${loading ? 'animate-spin' : ''}`} />
            <span className="font-medium">{loading ? 'Loading...' : 'Refresh'}</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-400 text-white rounded-lg hover:shadow-md transition-all duration-200"
          >
            <UserPlus size={18} />
            <span className="font-medium">Add Borrower</span>
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="mr-2" size={20} />
            <div className="flex-1">
              <span className="font-medium">Error:</span>
              <span className="ml-2">{error}</span>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() => setError(null)}
              className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-lg hover:bg-gray-300 transition-colors"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Borrowers</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalBorrowers}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <UserPlus className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Borrowers</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.activeBorrowers}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Portfolio</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalPortfolio)}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <TrendingUp className="text-purple-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg. Credit Score</p>
              <p className="text-2xl font-bold text-yellow-600">
                {Math.round(stats.avgCreditScore)}
              </p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <TrendingUp className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search borrowers by name, email, phone..."
              className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              disabled={loading}
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              disabled={loading}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
              <option value="pending_verification">Pending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
            <RefreshCw className="animate-spin text-emerald-600" size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading borrowers...</h3>
          <p className="text-gray-600">Please wait while we fetch the latest data</p>
        </div>
      ) : (
        <>
          {/* Borrowers Grid */}
          {filteredBorrowers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBorrowers.map((borrower) => (
                <div key={borrower._id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Header */}
                  <div className="p-6 border-b border-gray-200">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {borrower.fullName || 'Unnamed Borrower'}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[borrower.status]?.bg || 'bg-gray-100'} ${statusColors[borrower.status]?.text || 'text-gray-800'}`}>
                            <span className="flex items-center space-x-1">
                              {statusColors[borrower.status]?.icon || <CheckCircle size={16} className="text-gray-600" />}
                              <span>
                                {borrower.status === 'pending_verification' ? 'Pending' : 
                                 borrower.status.charAt(0).toUpperCase() + borrower.status.slice(1)}
                              </span>
                            </span>
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{borrower.borrowerId}</p>
                      </div>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreVertical size={20} className="text-gray-600" />
                      </button>
                    </div>
                    
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center space-x-2">
                        <Phone size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-900">{borrower.phone}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Mail size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-900 truncate">{borrower.email}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Stats */}
                  <div className="p-6">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Total Loans</p>
                        <p className="text-xl font-bold text-gray-900">{borrower.totalLoans}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Active Loans</p>
                        <p className="text-xl font-bold text-emerald-600">{borrower.activeLoans}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Borrowed</p>
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(borrower.totalBorrowed)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Repaid</p>
                        <p className="text-lg font-bold text-green-600">{formatCurrency(borrower.totalRepaid)}</p>
                      </div>
                    </div>
                    
                    {/* Credit Score */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-gray-600">Credit Score</p>
                        <p className="text-sm font-bold text-gray-900">{borrower.creditScore}</p>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            borrower.creditScore >= 700 ? 'bg-emerald-500' :
                            borrower.creditScore >= 600 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(100, (borrower.creditScore / 850) * 100)}%` }}
                        />
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                        View Profile
                      </button>
                      <button 
                        onClick={() => handleWhatsApp(borrower.phone)}
                        disabled={!borrower.phone || borrower.phone === 'No phone'}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <MessageCircle size={16} />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <UserPlus size={24} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || statusFilter !== 'all' ? 'No matching borrowers found' : 'No borrowers yet'}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchTerm || statusFilter !== 'all' 
                  ? 'Try adjusting your search or filters' 
                  : 'Add your first borrower to get started'}
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-400 text-white rounded-lg hover:shadow-md transition-all duration-200"
                >
                  Add First Borrower
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}