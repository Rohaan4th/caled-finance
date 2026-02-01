import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import { SpeedInsights } from "@vercel/speed-insights/next"

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Caled Finance | Smart Loan Management',
  description: 'Professional loan management platform for tracking loans, repayments, and collections',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <SpeedInsights />
        <div className="flex min-h-screen bg-gray-50">
          <Sidebar />
          <div className="flex-1 relative overflow-hidden">
            {/* Clean background */}
            <div className="absolute inset-0 bg-linear-to-br from-blue-50/30 via-transparent to-emerald-50/20"></div>
            
            <div className="relative">
              <Header />
              <main className="p-6 lg:p-8">{children}</main>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}