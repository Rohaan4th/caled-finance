// components/ui/Logo.tsx
import Image from 'next/image'

interface LogoProps {
  className?: string
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export default function Logo({ className = '', showText = true, size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  }

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <div className={`relative ${sizeClasses[size]}`}>
        <Image
          src="/CALED ad.png"
          alt="Caled Finance Logo"
          fill
          className="object-contain"
          priority
          sizes="(max-width: 768px) 40px, 50px"
        />
      </div>
      {showText && (
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
            Caled
          </h1>
          <p className="text-xs text-gray-500 font-medium tracking-wider">FINANCE</p>
        </div>
      )}
    </div>
  )
}