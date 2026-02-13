// components/ui/Logo.tsx
'use client'

import Image from 'next/image'
import Link from 'next/link'

interface LogoProps {
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export default function Logo({ showText = true, size = 'md' }: LogoProps) {
  const dimensions = {
    sm: { width: 32, height: 32, textSize: 'text-lg' },
    md: { width: 40, height: 40, textSize: 'text-xl' },
    lg: { width: 48, height: 48, textSize: 'text-2xl' }
  }

  const dim = dimensions[size]

  return (
    <Link href="/" className="flex items-center space-x-3 group">
      <div className="relative">
        <Image
          src="/CALED ad.png"
          alt="Caled Finance"
          width={dim.width}
          height={dim.height}
          className="rounded-lg object-contain"
          priority
        />
        <div className="absolute inset-0 bg-emerald-400/0 group-hover:bg-emerald-400/10 rounded-lg transition-all duration-300" />
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold ${dim.textSize} bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent`}>
            Caled Finance
          </span>
          <span className="text-xs text-gray-500">Smart Loan Management</span>
        </div>
      )}
    </Link>
  )
}