// app/borrowers/page.tsx
'use client'

import { useState } from 'react'
import { Search, UserPlus, Phone, Mail, TrendingUp, AlertCircle, CheckCircle, XCircle, MoreVertical } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'

const borrowers = [
  {
    id: 'BRW-2024-001',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+265 123 456 789',
    totalLoans: 3,
    activeLoans: 1,
    totalBorrowed: 12500000,
    totalRepaid: 8000000,
    creditScore: 720,
    status: 'active',
    lastLoan: '2024-01-15',
  },
  {
    id: 'BRW-2024-002',
    name: 'Jane Smith',
    email: 'jane@example.com',
    phone: '+265 987 654 321',
    totalLoans: 2,
    activeLoans: 1,
    totalBorrowed: 10000000,
    totalRepaid: 2500000,
    creditScore: 650,
    status: 'active',
    lastLoan: '2024-01-10',
  },
  {
    id: 'BRW-2024-003',
    name: 'Robert Johnson',
    email: 'robert@example.com',
    phone: '+265 456 789 012',
    totalLoans: 1,
    activeLoans: 1,
    totalBorrowed: 7500000,
    totalRepaid: 2500000,
    creditScore: 580,
    status: 'at_risk',
    lastLoan: '2023-12-01',
  },
  {
    id: 'BRW-2024-004',
    name: 'Sarah Williams',
    email: 'sarah@example.com',
    phone: '+265 789 012 345',
    totalLoans: 1,
    activeLoans: 1,
    totalBorrowed: 3000000,
    totalRepaid: 500000,
    creditScore: 420,
    status: 'defaulted',
    lastLoan: '2023-11-15',
  },
  {
    id: 'BRW-2024-005',
    name: 'Michael Brown',
    email: 'michael@example.com',
    phone: '+265 234 567 890',
    totalLoans: 0,
    activeLoans: 0,
    totalBorrowed: 0,
    totalRepaid: 0,
    creditScore: 500,
    status: 'new',
    lastLoan: null,
  },
]

const statusColors: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
  active: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    icon: <CheckCircle size={16} className="text-green-600" />
  },
  at_risk: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    icon: <AlertCircle size={16} className="text-yellow-600" />
  },
  defaulted: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    icon: <XCircle size={16} className="text-red-600" />
  },
  new: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    icon: <UserPlus size={16} className="text-blue-600" />
  },
}

export default function BorrowersPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredBorrowers = borrowers.filter(borrower => {
    const matchesSearch = borrower.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         borrower.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         borrower.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || borrower.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalBorrowers = borrowers.length
  const activeBorrowers = borrowers.filter(b => b.status === 'active').length
  const totalPortfolio = borrowers.reduce((sum, b) => sum + b.totalBorrowed, 0)

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Borrowers</h1>
          <p className="text-gray-600">Manage borrower profiles and credit history</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:shadow-md transition-all duration-200">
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
              <p className="text-2xl font-bold text-gray-900">{totalBorrowers}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <UserPlus className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Borrowers</p>
              <p className="text-2xl font-bold text-green-600">{activeBorrowers}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Portfolio</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalPortfolio)}</p>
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
                {Math.round(borrowers.reduce((sum, b) => sum + b.creditScore, 0) / borrowers.length)}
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
              placeholder="Search borrowers by name, email, or ID..."
              className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="at_risk">At Risk</option>
              <option value="defaulted">Defaulted</option>
              <option value="new">New</option>
            </select>
            
            <select className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Sort by: Credit Score</option>
              <option value="high">High to Low</option>
              <option value="low">Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Borrowers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBorrowers.map((borrower) => (
          <div key={borrower.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{borrower.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[borrower.status].bg} ${statusColors[borrower.status].text}`}>
                      <span className="flex items-center space-x-1">
                        {statusColors[borrower.status].icon}
                        <span>{borrower.status === 'at_risk' ? 'At Risk' : borrower.status.charAt(0).toUpperCase() + borrower.status.slice(1)}</span>
                      </span>
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{borrower.id}</p>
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
                  <p className="text-xl font-bold text-blue-600">{borrower.activeLoans}</p>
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
                      borrower.creditScore >= 700 ? 'bg-green-500' :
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
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                  Contact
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
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  )
}