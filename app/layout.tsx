// app/layout.tsx - UPDATED WITH FAVICON
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import { SpeedInsights } from "@vercel/speed-insights/next"
import { LoanFormProvider } from '../components/providers/LoanFormProvider'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Caled Finance | Smart Loan Management',
  description: 'Professional loan management platform for tracking loans, repayments, and collections',
  icons: {
    icon: [
      { url: '/CALED ad.png', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' }
    ],
    apple: [
      { url: '/apple-icon.png', type: 'image/png' }
    ],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/CALED ad.png" type="image/png" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <SpeedInsights />
        <LoanFormProvider>
          <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar with proper z-index */}
            <div className="relative z-20">
              <Sidebar />
            </div>
            
            {/* Main content area */}
            <div className="flex-1 relative">
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-emerald-50/20" />
              
              {/* Content with proper stacking */}
              <div className="relative z-10">
                <Header />
                <main className="p-6 lg:p-8 relative z-10">{children}</main>
              </div>
            </div>
          </div>
        </LoanFormProvider>
      </body>
    </html>
  )
}