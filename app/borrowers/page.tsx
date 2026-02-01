// app/borrowers/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Search, UserPlus, Phone, Mail, TrendingUp, AlertCircle, CheckCircle, XCircle, MoreVertical, RefreshCw, MessageCircle, X, Building } from 'lucide-react'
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

export default function BorrowersPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [borrowers, setBorrowers] = useState<Borrower[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [addingBorrower, setAddingBorrower] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  
  // Add Borrower Form State
  const [newBorrower, setNewBorrower] = useState({
    fullName: '',
    email: '',
    phone: '',
    nationalId: '',
    dateOfBirth: '',
    street: '',
    city: '',
    state: '',
    country: 'Malawi',
    employmentStatus: 'employed',
    company: '',
    position: '',
    salary: '',
    creditScore: '500'
  })

  const [stats, setStats] = useState({
    totalBorrowers: 0,
    activeBorrowers: 0,
    totalPortfolio: 0,
    avgCreditScore: 0
  })

  const fetchBorrowers = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log('📡 Fetching borrowers...')
      const response = await fetch('/api/borrowers')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('📊 API Response:', data)
      
      if (data.success) {
        // Ensure data.data is an array
        const borrowersData = Array.isArray(data.data) ? data.data : []
        setBorrowers(borrowersData)
        setStats(data.stats || {
          totalBorrowers: 0,
          activeBorrowers: 0,
          totalPortfolio: 0,
          avgCreditScore: 0
        })
        
        console.log(`✅ Loaded ${borrowersData.length} borrowers`)
      } else {
        setError(data.error || 'Failed to fetch borrowers')
        setBorrowers([])
      }
    } catch (error: any) {
      console.error('❌ Failed to fetch borrowers:', error)
      setError(error.message || 'Failed to fetch borrowers')
      setBorrowers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBorrowers()
  }, [refreshTrigger])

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

  // Safely filter borrowers
  const filteredBorrowers = Array.isArray(borrowers) ? borrowers.filter(borrower => {
    if (!borrower) return false
    
    const fullName = `${borrower.fullName || ''}`.toLowerCase()
    const matchesSearch = 
      (borrower.borrowerId?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
      fullName.includes(searchTerm.toLowerCase()) ||
      borrower.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      borrower.phone?.includes(searchTerm) ||
      (borrower.nationalId && borrower.nationalId.includes(searchTerm))
    const matchesStatus = statusFilter === 'all' || borrower.status === statusFilter
    return matchesSearch && matchesStatus
  }) : []

  const handleWhatsApp = (phone: string) => {
    if (!phone) return
    
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone) {
      window.open(`https://wa.me/${cleanPhone}`, '_blank')
    }
  }

  const handleAddBorrower = async () => {
    try {
      setAddingBorrower(true)
      
      const response = await fetch('/api/borrowers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: newBorrower.fullName,
          email: newBorrower.email,
          phone: newBorrower.phone,
          nationalId: newBorrower.nationalId,
          dateOfBirth: newBorrower.dateOfBirth,
          street: newBorrower.street,
          city: newBorrower.city,
          state: newBorrower.state,
          country: newBorrower.country,
          employmentStatus: newBorrower.employmentStatus,
          company: newBorrower.company,
          position: newBorrower.position,
          salary: parseFloat(newBorrower.salary) || 0,
          creditScore: parseInt(newBorrower.creditScore) || 500
        })
      })
      
      const data = await response.json()
      
      if (data.success) {
        alert('✅ Borrower added successfully!')
        setShowAddModal(false)
        setNewBorrower({
          fullName: '',
          email: '',
          phone: '',
          nationalId: '',
          dateOfBirth: '',
          street: '',
          city: '',
          state: '',
          country: 'Malawi',
          employmentStatus: 'employed',
          company: '',
          position: '',
          salary: '',
          creditScore: '500'
        })
        // Refresh the data
        setRefreshTrigger(prev => prev + 1)
      } else {
        alert(`❌ Error: ${data.error}`)
      }
    } catch (error: any) {
      alert(`❌ Error: ${error.message}`)
    } finally {
      setAddingBorrower(false)
    }
  }

  const handleSyncFromLoans = async () => {
    try {
      setLoading(true)
      await fetchBorrowers()
      alert('✅ Borrowers synced from loans database!')
    } catch (error) {
      alert('❌ Failed to sync borrowers')
    }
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
            onClick={handleSyncFromLoans}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200"
          >
            <RefreshCw size={18} className="text-gray-600" />
            <span className="font-medium">Sync from Loans</span>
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

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="mr-2" size={20} />
            <span className="font-medium">Error: </span>
            <span className="ml-2">{error}</span>
          </div>
          <button
            onClick={() => fetchBorrowers()}
            className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            Try again
          </button>
        </div>
      )}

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
              placeholder="Search borrowers by name, email, phone, ID, or National ID..."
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
          <p className="text-gray-600">Please wait while we fetch the data</p>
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
                          {borrower.fullName || 'Unnamed Borrower'}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[borrower.status]?.bg || 'bg-gray-100'} ${statusColors[borrower.status]?.text || 'text-gray-800'}`}>
                          <span className="flex items-center space-x-1">
                            {statusColors[borrower.status]?.icon || <CheckCircle size={16} className="text-gray-600" />}
                            <span>
                              {borrower.status === 'pending_verification' ? 'Pending' : 
                               (borrower.status || 'active').charAt(0).toUpperCase() + (borrower.status || 'active').slice(1)}
                            </span>
                          </span>
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{borrower.borrowerId || 'No ID'}</p>
                      {borrower.nationalId && (
                        <p className="text-xs text-gray-500 mt-1">ID: {borrower.nationalId}</p>
                      )}
                    </div>
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <MoreVertical size={20} className="text-gray-600" />
                    </button>
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Phone size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-900">{borrower.phone || 'No phone'}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail size={16} className="text-gray-400" />
                      <span className="text-sm text-gray-900 truncate">{borrower.email || 'No email'}</span>
                    </div>
                    {borrower.address?.city && (
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-900">{borrower.address.city}, {borrower.address.country || 'Malawi'}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Stats */}
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Loans</p>
                      <p className="text-xl font-bold text-gray-900">{borrower.totalLoans || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Active Loans</p>
                      <p className="text-xl font-bold text-emerald-600">{borrower.activeLoans || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Borrowed</p>
                      <p className="text-lg font-bold text-gray-900">{formatCurrency(borrower.totalBorrowed || 0)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Repaid</p>
                      <p className="text-lg font-bold text-green-600">{formatCurrency(borrower.totalRepaid || 0)}</p>
                    </div>
                  </div>
                  
                  {/* Credit Score */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-gray-600">Credit Score</p>
                      <p className="text-sm font-bold text-gray-900">{borrower.creditScore || 500}</p>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          (borrower.creditScore || 500) >= 700 ? 'bg-emerald-500' :
                          (borrower.creditScore || 500) >= 600 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(100, ((borrower.creditScore || 500) / 850) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Employment Info */}
                  {borrower.employment?.company && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Building size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-900">{borrower.employment.company}</span>
                      </div>
                      {borrower.employment.position && (
                        <p className="text-xs text-gray-600 mt-1">{borrower.employment.position}</p>
                      )}
                    </div>
                  )}
                  
                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3">
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                      View Profile
                    </button>
                    <button 
                      onClick={() => handleWhatsApp(borrower.phone)}
                      disabled={!borrower.phone}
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
          
          {/* Empty State */}
          {filteredBorrowers.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <UserPlus size={24} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No borrowers found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search or filter criteria</p>
              <div className="space-x-4">
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setStatusFilter('all')
                  }}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Clear all filters
                </button>
                <button
                  onClick={handleSyncFromLoans}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Sync from Loans
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add Borrower Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Add New Borrower</h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={newBorrower.fullName}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="John Doe"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={newBorrower.email}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={newBorrower.phone}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="+265 881 234 567"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    National ID
                  </label>
                  <input
                    type="text"
                    value={newBorrower.nationalId}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, nationalId: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="MWK-12345678"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={newBorrower.dateOfBirth}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Credit Score
                  </label>
                  <input
                    type="number"
                    min="300"
                    max="850"
                    value={newBorrower.creditScore}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, creditScore: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="500"
                  />
                </div>
              </div>
              
              <h4 className="text-lg font-medium text-gray-900 mb-4">Address Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Street
                  </label>
                  <input
                    type="text"
                    value={newBorrower.street}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, street: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="123 Main Street"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    value={newBorrower.city}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Blantyre"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State/Region
                  </label>
                  <input
                    type="text"
                    value={newBorrower.state}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, state: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Southern Region"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    value={newBorrower.country}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, country: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Malawi"
                  />
                </div>
              </div>
              
              <h4 className="text-lg font-medium text-gray-900 mb-4">Employment Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employment Status
                  </label>
                  <select
                    value={newBorrower.employmentStatus}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, employmentStatus: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="employed">Employed</option>
                    <option value="self-employed">Self-Employed</option>
                    <option value="unemployed">Unemployed</option>
                    <option value="student">Student</option>
                    <option value="retired">Retired</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company
                  </label>
                  <input
                    type="text"
                    value={newBorrower.company}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, company: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="ABC Company Ltd"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Position
                  </label>
                  <input
                    type="text"
                    value={newBorrower.position}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, position: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Software Engineer"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monthly Salary (MWK)
                  </label>
                  <input
                    type="number"
                    value={newBorrower.salary}
                    onChange={(e) => setNewBorrower(prev => ({ ...prev, salary: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="500000"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddBorrower}
                  disabled={addingBorrower || !newBorrower.fullName || !newBorrower.email || !newBorrower.phone}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {addingBorrower ? 'Adding...' : 'Add Borrower'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}