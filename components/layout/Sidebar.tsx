// components/Sidebar.tsx
'use client'

import { Home, DollarSign, Clock, CheckCircle, AlertCircle, Users, FileText, Bell, Settings, User, BarChart3, Target, Shield, CreditCard } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const Sidebar = () => {
  const pathname = usePathname()

  const navItems = [
    { icon: <Home size={20} />, label: 'Dashboard', href: '/' },
    { icon: <DollarSign size={20} />, label: 'All Loans', href: '/loans' },
    { icon: <Clock size={20} />, label: 'Pending Loans', href: '/pending' },
    { icon: <CheckCircle size={20} />, label: 'Approved Loans', href: '/approved' },
    { icon: <AlertCircle size={20} />, label: 'Defaulted Loans', href: '/defaulted' },
    { icon: <Users size={20} />, label: 'Borrowers', href: '/borrowers' },
    { icon: <CreditCard size={20} />, label: 'Repayments', href: '/repayments' },
    { icon: <BarChart3 size={20} />, label: 'Analytics', href: '/analytics' },
  ]

  const secondaryItems = [
    { icon: <Bell size={20} />, label: 'Reminders', href: '/reminders' },
    { icon: <FileText size={20} />, label: 'Reports', href: '/reports' },
    { icon: <Shield size={20} />, label: 'Risk Assessment', href: '/risk' },
    { icon: <Settings size={20} />, label: 'Settings', href: '/settings' },
  ]

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 shadow-sm">
      {/* Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-green-300 flex items-center justify-center shadow">
            <DollarSign className="text-white" size={22} />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
              Caled
            </h1>
            <p className="text-xs text-gray-500 font-medium">FINANCE</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
          Loan Management
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-emerald-50 text-emerald-600 border-l-4 border-emerald-500' 
                  : 'text-gray-700 hover:bg-emerald-50 hover:text-emerald-600'
              }`}
            >
              <span className={`mr-3 ${
                isActive ? 'text-emerald-600' : 'text-gray-400'
              }`}>
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 rounded-full bg-emerald-500"></div>
              )}
            </Link>
          )
        })}

        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 mt-8">
          Management
        </div>
        {secondaryItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-emerald-50 text-emerald-600 border-l-4 border-emerald-500' 
                  : 'text-gray-700 hover:bg-emerald-50 hover:text-emerald-600'
              }`}
            >
              <span className="mr-3 text-gray-400">
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User Profile & Stats */}
      <div className="p-4 mt-4">
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-100 rounded-xl p-4 mb-4">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-green-300 flex items-center justify-center">
              <User className="text-white" size={18} />
            </div>
            <div className="ml-3">
              <p className="text-sm font-semibold">Loan Officer</p>
              <p className="text-xs text-emerald-600 font-medium">Caled Finance</p>
            </div>
          </div>
          <div className="text-xs text-gray-600 mb-3">
            <span className="font-semibold text-emerald-600">42</span> loans processed today
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-gradient-to-r from-emerald-400 to-green-300 h-2 rounded-full w-3/4"></div>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar