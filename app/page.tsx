import StatsCards from './components/Dashboard/StatsCards'
import LoanChart from './components/Dashboard/LoanChart'
import RecentLoans from './components/Dashboard/RecentLoans'
import QuickActions from './components/Dashboard/QuickActions'

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's your loan management overview.</p>
        </div>
        <button className="btn-primary flex items-center space-x-2">
          <span>New Loan</span>
        </button>
      </div>

      <StatsCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LoanChart />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>

      <RecentLoans />
    </div>
  )
}