'use client'

import { CreditCard, Building, Wallet, DollarSign, TrendingUp, Plus, Shield, Globe } from 'lucide-react'
import { useState, useEffect } from 'react'

interface Account {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
  type: 'checking' | 'savings' | 'credit' | 'investment';
  institution: string;
  lastUpdated: string;
  apy?: number;
  creditLimit?: number;
}

const AccountSummary = () => {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)
  const [totalNetWorth, setTotalNetWorth] = useState(0)
  const [connectedInstitutions, setConnectedInstitutions] = useState(0)

  useEffect(() => {
    fetchAccounts()
  }, [])

  const fetchAccounts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/accounts')
      const data = await response.json()
      
      if (data.success) {
        setAccounts(data.data)
        
        // Calculate total net worth
        const total = data.data.reduce((sum: number, account: Account) => {
          // For credit accounts, negative balance reduces net worth
          return account.type === 'credit' ? sum - Math.abs(account.balance) : sum + account.balance
        }, 0)
        setTotalNetWorth(total)
        
        // Count unique institutions
        const institutions = new Set(data.data.map((acc: Account) => acc.institution))
        setConnectedInstitutions(institutions.size)
      }
    } catch (error) {
      console.error('Failed to fetch accounts:', error)
    } finally {
      setLoading(false)
    }
  }

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking': return <CreditCard className="text-white" />
      case 'savings': return <Building className="text-white" />
      case 'credit': return <Wallet className="text-white" />
      case 'investment': return <DollarSign className="text-white" />
      default: return <CreditCard className="text-white" />
    }
  }

  const getAccountColor = (type: string) => {
    switch (type) {
      case 'checking': return 'from-blue-500 to-cyan-500'
      case 'savings': return 'from-emerald-500 to-green-500'
      case 'credit': return 'from-amber-500 to-yellow-500'
      case 'investment': return 'from-violet-500 to-purple-500'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getTrendText = (account: Account) => {
    switch (account.type) {
      case 'savings':
        return account.apy ? `${account.apy}% APY` : 'No APY data'
      case 'credit':
        return account.creditLimit ? `Limit: $${account.creditLimit.toLocaleString()}` : 'Check balance'
      case 'investment':
        return 'Check performance'
      default:
        return 'View transactions'
    }
  }

  if (loading) {
    return (
      <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 w-64 bg-gray-200 rounded mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-64 bg-gray-200 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">Financial Accounts</h2>
          <p className="text-muted-foreground mt-1">Manage all your accounts in one place</p>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchAccounts}
            className="flex items-center space-x-2 px-4 py-2.5 bg-card border border-border rounded-xl hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
          >
            <Shield size={18} />
            <span className="font-medium">Refresh</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-primary to-cyan-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200">
            <Plus size={18} />
            <span className="font-medium">Add Account</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {accounts.map((account) => (
          <div key={account.id} className="group relative overflow-hidden">
            <div className={`absolute inset-0 bg-gradient-to-br ${getAccountColor(account.type)} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
            
            <div className="relative bg-card border border-border/50 rounded-2xl p-6 hover:border-primary/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${getAccountColor(account.type)} shadow-lg`}>
                  {getAccountIcon(account.type)}
                </div>
                <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                  account.type === 'checking' ? 'bg-blue-500/10 text-blue-600' :
                  account.type === 'savings' ? 'bg-emerald-500/10 text-emerald-600' :
                  account.type === 'credit' ? 'bg-amber-500/10 text-amber-600' :
                  'bg-violet-500/10 text-violet-600'
                }`}>
                  {account.type.charAt(0).toUpperCase() + account.type.slice(1)}
                </span>
              </div>
              
              <h3 className="font-bold text-xl mb-1">{account.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">****{account.accountNumber.slice(-4)}</p>
              
              <div className="mb-4">
                <p className={`text-2xl lg:text-3xl font-bold ${
                  account.type === 'credit' && account.balance > 0 ? 'text-rose-600' : 'text-foreground'
                }`}>
                  {account.type === 'credit' ? '-$' : '$'}
                  {Math.abs(account.balance).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {getTrendText(account)}
                </p>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-border/50">
                <button className="text-xs text-primary hover:text-primary/80 font-medium">
                  View Details
                </button>
                <button className="text-xs px-3 py-1.5 bg-muted hover:bg-primary/10 rounded-lg transition-colors">
                  Transfer
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 pt-6 border-t border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Globe size={18} />
              <span className="text-sm">Connected to {connectedInstitutions} institutions</span>
            </div>
            <div className="h-6 w-px bg-border"></div>
            <div className="flex items-center space-x-2 text-emerald-500">
              <TrendingUp size={18} />
              <span className="text-sm font-medium">Last updated: Today</span>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Net Worth</p>
            <p className="text-2xl font-bold bg-gradient-to-r from-primary to-cyan-500 bg-clip-text text-transparent">
              ${totalNetWorth.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountSummary