// app/borrowers/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Search, UserPlus, Phone, Mail, TrendingUp, AlertCircle, CheckCircle, XCircle, MoreVertical, RefreshCw, MessageCircle } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'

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
}

export default function BorrowersPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [borrowers, setBorrowers] = useState<Borrower[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalBorrowers: 0,
    activeBorrowers: 0,
    totalPortfolio: 0,
    avgCreditScore: 0
  })

  const fetchBorrowers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/borrowers')
      const data = await response.json()
      
      if (data.success) {
        setBorrowers(data.data)
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Failed to fetch borrowers:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBorrowers()
  }, [])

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

  const filteredBorrowers = borrowers.filter(borrower => {
    const fullName = `${borrower.fullName}`.toLowerCase()
    const matchesSearch = 
      borrower.borrowerId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fullName.includes(searchTerm.toLowerCase()) ||
      borrower.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      borrower.phone.includes(searchTerm)
    const matchesStatus = statusFilter === 'all' || borrower.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleWhatsApp = (phone: string) => {
    // Clean phone number for WhatsApp
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}`, '_blank');
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Borrowers</h1>
          <p className="text-gray-600">Manage all clients with active and completed loans</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button
            onClick={fetchBorrowers}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium">Refresh</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-400 text-white rounded-lg hover:shadow-md transition-all duration-200">
            <UserPlus size={18} />
            <span className="font-medium">Add Borrower</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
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
              placeholder="Search borrowers by name, email, phone, or ID..."
              className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
              <option value="pending_verification">Pending Verification</option>
            </select>
            
            <select className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500">
              <option value="">Sort by: Credit Score</option>
              <option value="high">High to Low</option>
              <option value="low">Low to High</option>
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
        </div>
      ) : (
        <>
          {/* Borrowers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBorrowers.map((borrower) => (
              <div key={borrower._id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {borrower.fullName}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[borrower.status].bg} ${statusColors[borrower.status].text}`}>
                          <span className="flex items-center space-x-1">
                            {statusColors[borrower.status].icon}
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
                  
                  <div className="mt-4 flex items-center space-x-4">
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
                        style={{ width: `${(borrower.creditScore / 850) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                      View Profile
                    </button>
                    <button 
                      onClick={() => handleWhatsApp(borrower.phone)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm flex items-center justify-center space-x-2"
                    >
                      <MessageCircle size={16} />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Empty State */}
          {filteredBorrowers.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <UserPlus size={24} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No borrowers found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search or filter criteria</p>
              <button
                onClick={() => {
                  setSearchTerm('')
                  setStatusFilter('all')
                }}
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Clear all filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}