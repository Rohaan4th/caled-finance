import { CreditCard, Building, Wallet, DollarSign, TrendingUp, Plus, Shield, Globe } from 'lucide-react'

const AccountSummary = () => {
  const accounts = [
    { 
      name: 'Chase Platinum', 
      number: '****4832', 
      balance: 18560.45, 
      type: 'checking', 
      icon: <CreditCard className="text-white" />,
      color: 'from-blue-500 to-cyan-500',
      trend: '+$450 this month'
    },
    { 
      name: 'High-Yield Savings', 
      number: '****7841', 
      balance: 35640.20, 
      type: 'savings', 
      icon: <Building className="text-white" />,
      color: 'from-emerald-500 to-green-500',
      trend: '4.2% APY'
    },
    { 
      name: 'Amex Gold Card', 
      number: '****9021', 
      balance: -2450.75, 
      type: 'credit', 
      icon: <Wallet className="text-white" />,
      color: 'from-amber-500 to-yellow-500',
      trend: 'Due Jun 15'
    },
    { 
      name: 'Investment Portfolio', 
      number: '****3567', 
      balance: 89560.89, 
      type: 'investment', 
      icon: <DollarSign className="text-white" />,
      color: 'from-violet-500 to-purple-500',
      trend: '+5.8% growth'
    },
  ]

  return (
    <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">Financial Accounts</h2>
          <p className="text-muted-foreground mt-1">Manage all your accounts in one place</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2.5 bg-card border border-border rounded-xl hover:border-primary/50 hover:bg-primary/5 transition-all duration-200">
            <Shield size={18} />
            <span className="font-medium">Security</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-primary to-cyan-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200">
            <Plus size={18} />
            <span className="font-medium">Add Account</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {accounts.map((account, index) => (
          <div key={index} className="group relative overflow-hidden">
            {/* Card background gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${account.color} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
            
            <div className="relative bg-card border border-border/50 rounded-2xl p-6 hover:border-primary/30 transition-all duration-300">
              {/* Account header */}
              <div className="flex items-center justify-between mb-6">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${account.color} shadow-lg`}>
                  {account.icon}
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
              
              {/* Account details */}
              <h3 className="font-bold text-xl mb-1">{account.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{account.number}</p>
              
              {/* Balance */}
              <div className="mb-4">
                <p className={`text-2xl lg:text-3xl font-bold ${
                  account.balance < 0 ? 'text-rose-600' : 'text-foreground'
                }`}>
                  {account.balance < 0 ? '-$' : '$'}{Math.abs(account.balance).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{account.trend}</p>
              </div>
              
              {/* Action buttons */}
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
      
      {/* Quick Actions */}
      <div className="mt-8 pt-6 border-t border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Globe size={18} />
              <span className="text-sm">Connected to 4 institutions</span>
            </div>
            <div className="h-6 w-px bg-border"></div>
            <div className="flex items-center space-x-2 text-emerald-500">
              <TrendingUp size={18} />
              <span className="text-sm font-medium">All accounts up to date</span>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Net Worth</p>
            <p className="text-2xl font-bold bg-gradient-to-r from-primary to-cyan-500 bg-clip-text text-transparent">
              $141,310.79
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountSummary