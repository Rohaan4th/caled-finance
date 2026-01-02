'use client'

import { Home, DollarSign, Users, FileText, Settings, BarChart, Bell, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Loans', href: '/loans', icon: DollarSign },
  { name: 'Customers', href: '/customers', icon: Users },
  { name: 'Payments', href: '/payments', icon: FileText },
  { name: 'Reports', href: '/reports', icon: BarChart },
  { name: 'Settings', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
      <div className="flex flex-col flex-grow pt-5 bg-caled-green-50 overflow-y-auto border-r border-caled-green-100">
        <div className="flex items-center flex-shrink-0 px-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-caled-green-500 rounded-lg flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-caled-green-700">Caled Finance</span>
          </div>
        </div>
        <div className="mt-8 flex-1 flex flex-col">
          <nav className="flex-1 px-2 pb-4 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                    isActive 
                      ? 'text-caled-green-700 bg-caled-green-100' 
                      : 'text-gray-700 hover:text-caled-green-600 hover:bg-caled-green-100'
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${
                    isActive 
                      ? 'text-caled-green-500' 
                      : 'text-gray-500 group-hover:text-caled-green-500'
                  }`} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
          <div className="flex-shrink-0 flex border-t border-caled-green-200 p-4">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-caled-green-100 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-caled-green-600" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-700">Admin User</p>
                <p className="text-xs text-gray-500">admin@caledfinance.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}