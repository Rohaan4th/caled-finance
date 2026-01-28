/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/loans/export/route.ts
import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Loan from '@/models/Loan'
import { Parser } from 'json2csv'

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
      const fields = [
        { label: 'Loan ID', value: 'loanId' },
        { label: 'Borrower Name', value: 'borrowerName' },
        { label: 'Borrower Email', value: 'borrowerEmail' },
        { label: 'Loan Amount', value: 'loanAmount' },
        { label: 'Status', value: 'status' },
      ]
      
      const json2csvParser = new Parser({ fields })
      const csv = json2csvParser.parse(loans)
      
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="loans_export.csv"`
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