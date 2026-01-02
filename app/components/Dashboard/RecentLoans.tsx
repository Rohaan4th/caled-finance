import { ArrowUpRight, CheckCircle, Clock, XCircle } from 'lucide-react'
import { formatCurrency } from '../../../lib/utils/currency'

const loans = [
  { id: 'L-001', customer: 'John Smith', amount: 25000, date: '2024-01-15', status: 'active' },
  { id: 'L-002', customer: 'Sarah Johnson', amount: 15000, date: '2024-01-14', status: 'pending' },
  { id: 'L-003', customer: 'Mike Brown', amount: 50000, date: '2024-01-13', status: 'paid' },
  { id: 'L-004', customer: 'Emma Wilson', amount: 30000, date: '2024-01-12', status: 'defaulted' },
  { id: 'L-005', customer: 'David Lee', amount: 22000, date: '2024-01-11', status: 'active' },
]

const statusIcons = {
  active: CheckCircle,
  pending: Clock,
  paid: CheckCircle,
  defaulted: XCircle,
}

const statusColors = {
  active: 'text-green-600 bg-green-100',
  pending: 'text-yellow-600 bg-yellow-100',
  paid: 'text-blue-600 bg-blue-100',
  defaulted: 'text-red-600 bg-red-100',
}

export default function RecentLoans() {
  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Loans</h3>
        <button className="text-caled-green-600 hover:text-caled-green-700 text-sm font-medium flex items-center">
          View all
          <ArrowUpRight className="ml-1 h-4 w-4" />
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="table-header">Loan ID</th>
              <th className="table-header">Customer</th>
              <th className="table-header">Amount</th>
              <th className="table-header">Date</th>
              <th className="table-header">Status</th>
              <th className="table-header">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loans.map((loan) => {
              const Icon = statusIcons[loan.status as keyof typeof statusIcons]
              return (
                <tr key={loan.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="table-cell font-medium">{loan.id}</td>
                  <td className="table-cell">{loan.customer}</td>
                  <td className="table-cell font-semibold">{formatCurrency(loan.amount)}</td>
                  <td className="table-cell text-gray-500">{loan.date}</td>
                  <td className="table-cell">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusColors[loan.status as keyof typeof statusColors]}`}>
                      <Icon className="mr-1.5 h-3.5 w-3.5" />
                      {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                    </span>
                  </td>
                  <td className="table-cell">
                    <button className="text-caled-green-600 hover:text-caled-green-700 font-medium text-sm">
                      View Details
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}