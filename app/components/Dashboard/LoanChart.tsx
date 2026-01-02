'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

const data = [
  { month: 'Jan', loans: 40, payments: 24 },
  { month: 'Feb', loans: 30, payments: 13 },
  { month: 'Mar', loans: 20, payments: 38 },
  { month: 'Apr', loans: 27, payments: 39 },
  { month: 'May', loans: 18, payments: 48 },
  { month: 'Jun', loans: 23, payments: 38 },
  { month: 'Jul', loans: 34, payments: 43 },
]

export default function LoanChart() {
  return (
    <div className="card h-96">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Loan Performance</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" stroke="#666" />
          <YAxis stroke="#666" />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
            }}
          />
          <Area
            type="monotone"
            dataKey="loans"
            stroke="#3d9c3d"
            fill="#dcf2dc"
            fillOpacity={0.6}
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="payments"
            stroke="#8b5cf6"
            fill="#e9d5ff"
            fillOpacity={0.6}
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-center space-x-6 mt-4">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-caled-green-500 rounded-full mr-2"></div>
          <span className="text-sm text-gray-600">New Loans</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
          <span className="text-sm text-gray-600">Payments</span>
        </div>
      </div>
    </div>
  )
}