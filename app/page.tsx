// app/page.tsx
'use client'

import LoanStats from '../components/dashboard/LoanStats'
import RecentLoans from '../components/dashboard/RecentLoans'
import UpcomingRepayments from '../components/dashboard/UpcomingRepayments'

export default function Home() {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Loan Portfolio Dashboard</h1>
        <p className="text-gray-600 mt-2">Monitor all loan activities, repayments, and collections in real-time</p>
      </div>

      {/* Stats Grid */}
      <LoanStats />

      {/* Recent Loans (Full width) */}
      <RecentLoans />

      {/* Upcoming Repayments */}
      <UpcomingRepayments />
    </div>
  )
}