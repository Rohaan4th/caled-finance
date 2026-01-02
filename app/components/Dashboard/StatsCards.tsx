import { DollarSign, TrendingUp, Clock, AlertCircle } from 'lucide-react'
import { formatCurrency } from '../../../lib/utils/currency'

const stats = [
  {
    name: 'Total Loans',
    value: formatCurrency(1245678),
    change: '+12.5%',
    icon: DollarSign,
    color: 'bg-caled-green-500',
  },
  {
    name: 'Active Loans',
    value: '156',
    change: '+8.2%',
    icon: TrendingUp,
    color: 'bg-blue-500',
  },
  {
    name: 'Pending Approval',
    value: '23',
    change: '-3.1%',
    icon: Clock,
    color: 'bg-yellow-500',
  },
  {
    name: 'Overdue Payments',
    value: '14',
    change: '+2.4%',
    icon: AlertCircle,
    color: 'bg-red-500',
  },
]

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <div key={stat.name} className="card animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 truncate">{stat.name}</p>
                <p className="mt-1 text-3xl font-semibold text-gray-900">{stat.value}</p>
                <div className="flex items-center mt-2">
                  <span className={`text-sm ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </span>
                  <span className="text-sm text-gray-500 ml-2">from last month</span>
                </div>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}