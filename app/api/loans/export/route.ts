/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/export/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import { Loan } from '@/lib/database'

// IMPORTANT: Use dynamic export to prevent static generation
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: NextRequest) {
  try {
    // Don't use request.url during build - parse params differently
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'csv'
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    
    // Connect to database
    await dbConnect()
    
    // Build query
    const query: any = {}
    if (status && status !== 'all') query.status = status
    if (type && type !== 'all') query.loanType = type
    
    // Fetch loans
    const loans = await Loan.find(query)
      .sort({ applicationDate: -1 })
      .lean()
    
    if (format === 'csv') {
      // Create CSV manually
      const headers = [
        'Loan ID',
        'Borrower Name',
        'Borrower Email',
        'Loan Amount',
        'Status',
        'Loan Type',
        'Application Date',
        'Interest Rate',
        'Loan Term'
      ].join(',')
      
      const rows = loans.map(loan => [
        loan.loanId || '',
        loan.borrowerName || '',
        loan.borrowerEmail || '',
        loan.loanAmount?.toString() || '0',
        loan.status || '',
        loan.loanType || '',
        loan.applicationDate ? new Date(loan.applicationDate).toISOString().split('T')[0] : '',
        loan.interestRate?.toString() || '0',
        loan.loanTerm?.toString() || '0'
      ].map(cell => `"${cell}"`).join(','))
      
      const csv = [headers, ...rows].join('\n')
      
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="loans_export_${new Date().toISOString().split('T')[0]}.csv"`
        }
      })
    }
    
    return NextResponse.json(
      { success: false, error: 'Unsupported format' },
      { status: 400 }
    )
  } catch (error: any) {
    console.error('Error exporting loans:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to export loans' },
      { status: 500 }
    )
  }
}