// app/reminders/page.tsx - FINAL FIXED VERSION
'use client'

import { useState, useEffect } from 'react'
import { 
  Bell, Calendar, Clock, AlertTriangle, CheckCircle, Phone, 
  Mail, MessageCircle, RefreshCw, Send, Filter, Search, 
  ChevronDown, CheckSquare, Square, Users, TrendingUp, Percent
} from 'lucide-react'
import { formatCurrency } from '@/utils/currency'
import { format, differenceInDays, addDays } from 'date-fns'

interface Reminder {
  _id: string;
  loanId: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone: string;
  loanAmount: number;
  dueDate: string;
  formattedDueDate: string;
  daysUntilDue: number;
  amountDue: number;
  runningBalance: number;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'upcoming' | 'overdue';
  lastReminderSent: string | null;
  monthlyPayment: number;
  latePenalty: number;
  totalDue: number;
}

interface ReminderStats {
  total: number;
  upcoming: number;
  overdue: number;
  highRisk: number;
  totalAmountDue: number;
  totalPenalties: number;
}

// Interface for API response data
interface ApiReminder {
  _id?: string;
  loanId?: string;
  borrowerName?: string;
  borrowerEmail?: string;
  borrowerPhone?: string;
  loanAmount?: number;
  dueDate?: string;
  daysUntilDue?: number;
  amountDue?: number;
  runningBalance?: number;
  riskLevel?: string;
  lastReminderSent?: string | null;
  monthlyPayment?: number;
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedReminders, setSelectedReminders] = useState<string[]>([])
  const [stats, setStats] = useState<ReminderStats>({
    total: 0,
    upcoming: 0,
    overdue: 0,
    highRisk: 0,
    totalAmountDue: 0,
    totalPenalties: 0
  })
  const [sendingReminders, setSendingReminders] = useState(false)

  const fetchReminders = async () => {
    setLoading(true)
    try {
      console.log('🔄 Fetching reminders...')
      const response = await fetch('/api/reminders')
      const result = await response.json()
      
      if (result.success) {
        console.log(`📊 Found ${result.data?.reminders?.length || 0} reminders`)
        
        const apiReminders: ApiReminder[] = result.data?.reminders || []
        
        // Transform API data to typed reminders
        const typedReminders: Reminder[] = apiReminders.map((reminder): Reminder => {
          const today = new Date()
          const dueDate = new Date(reminder.dueDate || new Date())
          const daysUntilDue = reminder.daysUntilDue || differenceInDays(dueDate, today)
          const isOverdue = daysUntilDue < 0
          const daysOverdue = isOverdue ? Math.abs(daysUntilDue) : 0
          
          // Calculate late penalty (15% monthly = 0.5% daily)
          let latePenalty = 0
          if (isOverdue && (reminder.runningBalance || 0) > 0) {
            const dailyPenaltyRate = 0.15 / 30
            latePenalty = (reminder.runningBalance || 0) * dailyPenaltyRate * daysOverdue
            latePenalty = Math.round(latePenalty * 100) / 100
          }
          
          const totalDue = (reminder.amountDue || 0) + latePenalty
          
          // Type assertions for enum values
          const riskLevel = (reminder.riskLevel === 'high' || reminder.riskLevel === 'medium' 
            ? reminder.riskLevel 
            : 'low') as 'low' | 'medium' | 'high'
          
          const status = (isOverdue ? 'overdue' : 'upcoming') as 'upcoming' | 'overdue'
          
          return {
            _id: reminder._id || '',
            loanId: reminder.loanId || '',
            borrowerName: reminder.borrowerName || '',
            borrowerEmail: reminder.borrowerEmail || '',
            borrowerPhone: reminder.borrowerPhone || '',
            loanAmount: reminder.loanAmount || 0,
            dueDate: reminder.dueDate || '',
            formattedDueDate: format(dueDate, 'dd/MM/yyyy'),
            daysUntilDue,
            amountDue: reminder.amountDue || 0,
            runningBalance: reminder.runningBalance || 0,
            riskLevel,
            status,
            lastReminderSent: reminder.lastReminderSent || null,
            monthlyPayment: reminder.monthlyPayment || 0,
            latePenalty,
            totalDue
          }
        })
        
        setReminders(typedReminders)
        
        // Calculate statistics from typed reminders
        const totalAmountDue = typedReminders.reduce((sum, r) => sum + (r.totalDue || 0), 0)
        const totalPenalties = typedReminders.reduce((sum, r) => sum + (r.latePenalty || 0), 0)
        const upcomingCount = typedReminders.filter(r => r.status === 'upcoming').length
        const overdueCount = typedReminders.filter(r => r.status === 'overdue').length
        const highRiskCount = typedReminders.filter(r => r.riskLevel === 'high').length
        
        setStats({
          total: typedReminders.length,
          upcoming: upcomingCount,
          overdue: overdueCount,
          highRisk: highRiskCount,
          totalAmountDue,
          totalPenalties
        })
      } else {
        console.error('Failed to fetch reminders:', result.error)
        setReminders([])
        // Reset stats on error
        setStats({
          total: 0,
          upcoming: 0,
          overdue: 0,
          highRisk: 0,
          totalAmountDue: 0,
          totalPenalties: 0
        })
      }
    } catch (error) {
      console.error('Failed to fetch reminders:', error)
      setReminders([])
      // Reset stats on error
      setStats({
        total: 0,
        upcoming: 0,
        overdue: 0,
        highRisk: 0,
        totalAmountDue: 0,
        totalPenalties: 0
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReminders()
  }, [])

  const filteredReminders = reminders.filter(reminder => {
    const matchesSearch = 
      reminder.loanId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reminder.borrowerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (reminder.borrowerPhone && reminder.borrowerPhone.includes(searchTerm)) ||
      (reminder.borrowerEmail && reminder.borrowerEmail.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesFilter = 
      filter === 'all' || 
      (filter === 'overdue' && reminder.status === 'overdue') ||
      (filter === 'upcoming' && reminder.status === 'upcoming') ||
      (filter === 'high_risk' && reminder.riskLevel === 'high') ||
      (filter === 'no_reminder' && !reminder.lastReminderSent)
    
    return matchesSearch && matchesFilter
  })

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedReminders(filteredReminders.map(r => r._id))
    } else {
      setSelectedReminders([])
    }
  }

  const handleSelectReminder = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedReminders(prev => [...prev, id])
    } else {
      setSelectedReminders(prev => prev.filter(reminderId => reminderId !== id))
    }
  }

  const handleSendReminders = async () => {
    if (selectedReminders.length === 0) {
      alert('Please select at least one reminder')
      return
    }

    setSendingReminders(true)
    try {
      const selected = filteredReminders.filter(r => selectedReminders.includes(r._id))
      let sentCount = 0
      
      // Send WhatsApp messages
      for (const reminder of selected) {
        if (reminder.borrowerPhone) {
          const penaltyMsg = reminder.latePenalty > 0 
            ? `\n⚠️ Late penalty added: MWK ${reminder.latePenalty.toLocaleString()} (15% monthly)` 
            : ''
          
          const message = `Dear ${reminder.borrowerName},\n\nPayment reminder for loan ${reminder.loanId}.\nAmount due: MWK ${reminder.totalDue.toLocaleString()}${penaltyMsg}\nDue date: ${reminder.formattedDueDate}\n\nPlease make your payment to avoid additional charges.\n\nThank you,\nCaled Finance`
          
          const whatsappUrl = `https://wa.me/${reminder.borrowerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
          window.open(whatsappUrl, '_blank')
          sentCount++
          
          // Small delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 1000))
        }
      }

      // Update last reminder sent date in database
      if (sentCount > 0) {
        try {
          await fetch('/api/reminders', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              reminderIds: selectedReminders,
              sentDate: new Date().toISOString()
            })
          })
        } catch (error) {
          console.error('Failed to update reminder status:', error)
        }
      }

      alert(`✅ Reminders sent to ${sentCount} borrower(s)`)
      setSelectedReminders([])
      fetchReminders() // Refresh to update last reminder sent dates
    } catch (error) {
      console.error('Failed to send reminders:', error)
      alert('Failed to send reminders')
    } finally {
      setSendingReminders(false)
    }
  }

  const handleSendEmail = (email: string, borrowerName: string, loanId: string, amountDue: number, dueDate: string, penalty: number = 0) => {
    if (email) {
      const penaltyMsg = penalty > 0 
        ? ` including MWK ${penalty.toLocaleString()} in late penalties (15% monthly)` 
        : ''
      
      const subject = `Payment Reminder - Loan ${loanId}`
      const body = `Dear ${borrowerName},\n\nThis is a reminder that your payment of MWK ${amountDue.toLocaleString()}${penaltyMsg} for loan ${loanId} is due on ${dueDate}.\n\nPlease make payment at your earliest convenience to avoid further charges.\n\nBest regards,\nCaled Finance Team`
      
      window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank')
    }
  }

  const handleCall = (phone: string) => {
    if (phone) {
      window.open(`tel:${phone}`, '_blank')
    }
  }

  const handleSendWhatsApp = (phone: string, borrowerName: string, loanId: string, amountDue: number, dueDate: string, penalty: number = 0) => {
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone) {
      const penaltyMsg = penalty > 0 
        ? `\n⚠️ Late penalty added: MWK ${penalty.toLocaleString()} (15% monthly)` 
        : ''
      
      const message = `Dear ${borrowerName},\n\nPayment reminder for loan ${loanId}.\nAmount due: MWK ${amountDue.toLocaleString()}${penaltyMsg}\nDue date: ${dueDate}\n\nPlease make your payment to avoid additional charges.\n\nThank you,\nCaled Finance`
      
      window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank')
    }
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-green-100 text-green-800 border-green-200'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'overdue': return 'bg-red-50 text-red-700 border-red-100'
      case 'upcoming': return 'bg-blue-50 text-blue-700 border-blue-100'
      default: return 'bg-gray-50 text-gray-700 border-gray-100'
    }
  }

  const getDueDaysText = (days: number) => {
    if (days < 0) {
      return `${Math.abs(days)} days ago`
    } else if (days === 0) {
      return 'Today'
    } else if (days === 1) {
      return 'Tomorrow'
    } else {
      return `In ${days} days`
    }
  }

  return (
    <div className="p-6 lg:p-8 bg-gray-50 min-h-screen">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment Reminders</h1>
          <p className="text-gray-600">Send reminders for upcoming and overdue payments</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button
            onClick={fetchReminders}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200 shadow-sm disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span className="font-medium">Refresh</span>
          </button>
          {selectedReminders.length > 0 && (
            <button
              onClick={handleSendReminders}
              disabled={sendingReminders}
              className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-400 text-white rounded-lg hover:shadow-md transition-all duration-200 shadow-sm disabled:opacity-50"
            >
              {sendingReminders ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  <span className="font-medium">Sending...</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span className="font-medium">Send Reminders ({selectedReminders.length})</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Reminders</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500 mt-1">
                {stats.upcoming} upcoming, {stats.overdue} overdue
              </p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg">
              <Bell className="text-emerald-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
              <p className="text-xs text-gray-500 mt-1">
                {stats.highRisk} high risk
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Due</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalAmountDue)}</p>
              <p className="text-xs text-gray-500 mt-1">
                {formatCurrency(stats.totalPenalties)} penalties
              </p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <Clock className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Penalty Rate</p>
              <p className="text-2xl font-bold text-orange-600">15% monthly</p>
              <p className="text-xs text-gray-500 mt-1">
                0.5% daily on overdue
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Percent className="text-orange-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex items-center space-x-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={selectedReminders.length === filteredReminders.length && filteredReminders.length > 0}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm text-gray-700">Select All</span>
              </label>
              
              <div className="text-sm text-gray-600">
                {selectedReminders.length > 0 && (
                  <span className="font-medium text-emerald-600">
                    {selectedReminders.length} selected
                  </span>
                )}
              </div>
            </div>
            
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 min-w-[180px] bg-gray-50"
            >
              <option value="all">All Reminders</option>
              <option value="overdue">Overdue Only</option>
              <option value="upcoming">Upcoming (Next 7 days)</option>
              <option value="high_risk">High Risk</option>
              <option value="no_reminder">No Reminder Sent</option>
            </select>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search loans or borrowers..."
                className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 w-full lg:w-64 bg-gray-50"
              />
            </div>
          </div>
          
          <div className="text-sm text-gray-600">
            {filteredReminders.length} reminders found
          </div>
        </div>
        
        {/* Active filters */}
        <div className="flex flex-wrap gap-2 mt-4">
          {filter !== 'all' && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
              {filter === 'overdue' ? 'Overdue' : 
               filter === 'upcoming' ? 'Upcoming' : 
               filter === 'high_risk' ? 'High Risk' : 
               'No Reminder Sent'}
              <button onClick={() => setFilter('all')} className="ml-2 hover:text-emerald-900">
                ×
              </button>
            </span>
          )}
          {searchTerm && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
              Search: "{searchTerm}"
              <button onClick={() => setSearchTerm('')} className="ml-2 hover:text-gray-900">
                ×
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Reminders Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                  Select
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Loan Details
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment Info
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date & Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Level
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="flex justify-center items-center">
                      <RefreshCw className="animate-spin text-emerald-600 mr-3" size={24} />
                      <span className="text-gray-600">Loading reminders...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredReminders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="text-center py-8">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
                        <Bell size={24} className="text-emerald-600" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {reminders.length === 0 ? 'No reminders needed' : 'No reminders match your filters'}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {reminders.length === 0 
                          ? 'All loans are up to date with payments' 
                          : 'Try adjusting your search or filter criteria'}
                      </p>
                      {reminders.length === 0 && (
                        <button
                          onClick={() => window.location.href = '/repayments'}
                          className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                        >
                          Go to Repayments
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredReminders.map((reminder) => (
                  <tr key={reminder._id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedReminders.includes(reminder._id)}
                        onChange={(e) => handleSelectReminder(reminder._id, e.target.checked)}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold text-gray-900">{reminder.loanId}</div>
                        <div className="text-sm font-semibold text-gray-900">{reminder.borrowerName}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {reminder.borrowerPhone && (
                            <div className="flex items-center">
                              <Phone size={12} className="mr-1" /> {reminder.borrowerPhone}
                            </div>
                          )}
                          {reminder.borrowerEmail && (
                            <div className="flex items-center mt-1">
                              <Mail size={12} className="mr-1" /> {reminder.borrowerEmail}
                            </div>
                          )}
                        </div>
                        {reminder.lastReminderSent && (
                          <div className="text-xs text-gray-400 mt-2">
                            Last reminder: {format(new Date(reminder.lastReminderSent), 'dd/MM/yyyy')}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-2">
                        <div>
                          <p className="text-sm text-gray-600">Amount Due</p>
                          <p className="text-lg font-bold text-gray-900">
                            {formatCurrency(reminder.totalDue)}
                          </p>
                          {reminder.latePenalty > 0 && (
                            <div className="mt-1 text-xs text-red-600">
                              Includes {formatCurrency(reminder.latePenalty)} penalty
                            </div>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <p className="text-xs text-gray-600">Loan Amount</p>
                            <p className="text-sm font-medium text-gray-900">
                              {formatCurrency(reminder.loanAmount)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600">Balance</p>
                            <p className="text-sm font-medium text-red-600">
                              {formatCurrency(reminder.runningBalance)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className={`font-bold text-lg ${
                          reminder.status === 'overdue' ? 'text-red-600' : 'text-blue-600'
                        }`}>
                          {reminder.formattedDueDate}
                        </div>
                        <div className={`mt-2 px-3 py-1 rounded-full text-xs font-medium inline-block border ${getStatusColor(reminder.status)}`}>
                          {reminder.status === 'overdue' ? 'OVERDUE' : 'UPCOMING'}
                        </div>
                        <div className="text-sm mt-2">
                          <span className={reminder.status === 'overdue' ? 'text-red-600 font-medium' : 'text-gray-600'}>
                            {getDueDaysText(reminder.daysUntilDue)}
                          </span>
                        </div>
                        {reminder.status === 'overdue' && (
                          <div className="text-xs text-red-500 mt-1">
                            Penalty: 0.5% daily ({reminder.latePenalty > 0 ? 'applied' : 'pending'})
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <span className={`px-3 py-1.5 rounded-full text-xs font-medium inline-block border ${getRiskColor(reminder.riskLevel)}`}>
                          {reminder.riskLevel.toUpperCase()} RISK
                        </span>
                        {reminder.riskLevel === 'high' && (
                          <div className="text-xs text-red-600 mt-2">
                            ⚠️ Requires immediate attention
                          </div>
                        )}
                        {reminder.riskLevel === 'medium' && (
                          <div className="text-xs text-yellow-600 mt-2">
                            ⚠️ Monitor closely
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col space-y-2">
                        <div className="grid grid-cols-3 gap-1">
                          {reminder.borrowerPhone && (
                            <>
                              <button
                                onClick={() => handleCall(reminder.borrowerPhone)}
                                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                                title="Call"
                              >
                                <Phone size={14} />
                              </button>
                              <button
                                onClick={() => handleSendWhatsApp(
                                  reminder.borrowerPhone,
                                  reminder.borrowerName,
                                  reminder.loanId,
                                  reminder.totalDue,
                                  reminder.formattedDueDate,
                                  reminder.latePenalty
                                )}
                                className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                                title="WhatsApp"
                              >
                                <MessageCircle size={14} />
                              </button>
                            </>
                          )}
                          {reminder.borrowerEmail && (
                            <button
                              onClick={() => handleSendEmail(
                                reminder.borrowerEmail,
                                reminder.borrowerName,
                                reminder.loanId,
                                reminder.totalDue,
                                reminder.formattedDueDate,
                                reminder.latePenalty
                              )}
                              className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                              title="Email"
                            >
                              <Mail size={14} />
                            </button>
                          )}
                        </div>
                        
                        <button
                          onClick={() => window.open(`/repayments?loanId=${reminder.loanId}`, '_blank')}
                          className="text-xs text-blue-600 hover:text-blue-800 flex items-center justify-center space-x-1 p-1.5"
                        >
                          <CheckCircle size={12} />
                          <span>Record Payment</span>
                        </button>
                        
                        {reminder.lastReminderSent ? (
                          <div className="text-xs text-gray-500 text-center">
                            Sent: {format(new Date(reminder.lastReminderSent), 'dd/MM/yy')}
                          </div>
                        ) : (
                          <div className="text-xs text-yellow-600 text-center">
                            No reminder sent
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Table Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing <span className="font-medium">{filteredReminders.length}</span> of{' '}
              <span className="font-medium">{reminders.length}</span> reminders
            </div>
            <div className="flex items-center space-x-4 mt-2 sm:mt-0">
              <div className="text-sm text-gray-600">
                Total Due: <span className="font-bold text-gray-900">
                  {formatCurrency(filteredReminders.reduce((sum, r) => sum + r.totalDue, 0))}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                Total Penalties: <span className="font-bold text-red-600">
                  {formatCurrency(filteredReminders.reduce((sum, r) => sum + r.latePenalty, 0))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}