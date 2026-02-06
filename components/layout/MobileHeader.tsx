// components/layout/MobileHeader.tsx
'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from '../../components/ui/Logo'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function MobileHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()

  const navItems = [
    { label: 'Dashboard', href: '/' },
    { label: 'All Loans', href: '/loans' },
    { label: 'Pending', href: '/pending' },
    { label: 'Approved', href: '/approved' },
    { label: 'Defaulted', href: '/defaulted' },
    { label: 'Borrowers', href: '/borrowers' },
    { label: 'Repayments', href: '/repayments' },
    { label: 'Analytics', href: '/analytics' },
  ]

  return (
    <div className="md:hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200">
        <Logo showText={true} size="sm" />
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 text-gray-600 hover:text-gray-900"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-lg z-50">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}