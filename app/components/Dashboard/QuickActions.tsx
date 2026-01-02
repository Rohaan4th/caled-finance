import { Plus, FileText, Download, Send, Filter, RefreshCw, Calculator, UserPlus } from 'lucide-react'

const quickActions = [
  {
    title: 'New Loan Application',
    description: 'Create a new loan application for a customer',
    icon: Plus,
    color: 'bg-caled-green-500',
    href: '/loans/new'
  },
  {
    title: 'Generate Report',
    description: 'Create financial reports and statements',
    icon: FileText,
    color: 'bg-blue-500',
    href: '/reports/generate'
  },
  {
    title: 'Export Data',
    description: 'Export loan data to CSV or Excel',
    icon: Download,
    color: 'bg-purple-500',
    href: '/export'
  },
  {
    title: 'Send Reminders',
    description: 'Send payment reminders to customers',
    icon: Send,
    color: 'bg-yellow-500',
    href: '/reminders'
  },
  {
    title: 'Calculate EMI',
    description: 'Calculate Equated Monthly Installment',
    icon: Calculator,
    color: 'bg-indigo-500',
    href: '/tools/emi-calculator'
  },
  {
    title: 'New Customer',
    description: 'Add a new customer to the system',
    icon: UserPlus,
    color: 'bg-pink-500',
    href: '/customers/new'
  },
]

const recentTasks = [
  { id: 1, task: 'Review pending applications', priority: 'high', time: '10 mins' },
  { id: 2, task: 'Follow up on overdue payments', priority: 'medium', time: '30 mins' },
  { id: 3, task: 'Update interest rates', priority: 'low', time: '1 hour' },
  { id: 4, task: 'Monthly audit report', priority: 'medium', time: '2 hours' },
]

const priorityColors = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-blue-100 text-blue-800',
}

export default function QuickActions() {
  return (
    <div className="space-y-6">
      {/* Quick Actions Section */}
      <div className="card animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
          <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-150">
            <RefreshCw className="h-4 w-4 text-gray-500" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <a
                key={action.title}
                href={action.href}
                className="group p-4 bg-gray-50 hover:bg-caled-green-50 rounded-xl border border-gray-200 hover:border-caled-green-300 transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="flex items-start space-x-3">
                  <div className={`${action.color} p-2.5 rounded-lg`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 group-hover:text-caled-green-700 transition-colors">
                      {action.title}
                    </h4>
                    <p className="text-sm text-gray-500 mt-0.5">{action.description}</p>
                  </div>
                </div>
              </a>
            )
          })}
        </div>
      </div>

      {/* Recent Tasks Section */}
      <div className="card animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Tasks</h3>
          <div className="flex items-center space-x-2">
            <button className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-150">
              <Filter className="h-4 w-4 text-gray-500" />
            </button>
            <button className="btn-secondary text-xs py-1.5 px-3">View All</button>
          </div>
        </div>
        <div className="space-y-4">
          {recentTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between p-3 bg-gray-50 hover:bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all duration-150 group"
            >
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center h-8 w-8 bg-white border border-gray-300 rounded-lg group-hover:border-caled-green-300 transition-colors">
                  <div className="h-2 w-2 bg-caled-green-500 rounded-full"></div>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{task.task}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                  </span>
                </div>
              </div>
              <div className="text-sm text-gray-500">{task.time}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Weekly Performance</p>
              <p className="text-xs text-gray-500">Tasks completed this week</p>
            </div>
            <div className="flex items-center">
              <div className="relative h-2 w-32 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="absolute inset-y-0 left-0 bg-caled-green-500 rounded-full"
                  style={{ width: '75%' }}
                ></div>
              </div>
              <span className="ml-3 text-sm font-medium text-gray-900">75%</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Status Section */}
      <div className="card animate-slide-up">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Database Connection</span>
            </div>
            <span className="text-sm font-medium text-green-600">Active</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-3 w-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-700">API Services</span>
            </div>
            <span className="text-sm font-medium text-green-600">Normal</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-3 w-3 bg-yellow-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Storage Usage</span>
            </div>
            <span className="text-sm font-medium text-yellow-600">65% Used</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="h-3 w-3 bg-caled-green-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Last Backup</span>
            </div>
            <span className="text-sm font-medium text-gray-600">2 hours ago</span>
          </div>
        </div>
        <button className="w-full mt-6 py-2.5 bg-caled-green-50 hover:bg-caled-green-100 text-caled-green-700 font-medium rounded-lg border border-caled-green-200 transition-colors duration-200">
          Run System Check
        </button>
      </div>
    </div>
  )
}