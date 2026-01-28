import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Loan from '@/models/Loan'
import { Parser } from 'json2csv'
import PDFDocument from 'pdfkit'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'csv'
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    
    // Build query
    const query: any = {}
    if (status && status !== 'all') query.status = status
    if (type && type !== 'all') query.loanType = type
    if (startDate && endDate) {
      query.applicationDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    }
    
    // Fetch loans
    const loans = await Loan.find(query)
      .sort({ applicationDate: -1 })
      .lean()
    
    if (format === 'csv') {
      // Convert to CSV
      const fields = [
        { label: 'Loan ID', value: 'loanId' },
        { label: 'Borrower Name', value: 'borrowerName' },
        { label: 'Borrower Email', value: 'borrowerEmail' },
        { label: 'Loan Amount', value: 'loanAmount' },
        { label: 'Interest Rate', value: 'interestRate' },
        { label: 'Loan Term', value: 'loanTerm' },
        { label: 'Loan Type', value: 'loanType' },
        { label: 'Status', value: 'status' },
        { label: 'Application Date', value: 'applicationDate' },
        { label: 'Due Date', value: 'dueDate' },
        { label: 'Monthly Payment', value: 'monthlyPayment' },
        { label: 'Employment Status', value: 'employmentStatus' },
        { label: 'Monthly Income', value: 'monthlyIncome' },
        { label: 'Purpose', value: 'purpose' },
        { label: 'Created At', value: 'createdAt' }
      ]
      
      const json2csvParser = new Parser({ fields })
      const csv = json2csvParser.parse(loans.map(loan => ({
        ...loan,
        applicationDate: loan.applicationDate ? new Date(loan.applicationDate).toLocaleDateString() : '',
        dueDate: loan.dueDate ? new Date(loan.dueDate).toLocaleDateString() : '',
        createdAt: loan.createdAt ? new Date(loan.createdAt).toLocaleDateString() : ''
      })))
      
      return new Response(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="loans_export_${new Date().toISOString().split('T')[0]}.csv"`
        }
      })
      
    } else if (format === 'pdf') {
      // Generate PDF
      const chunks: Uint8Array[] = []
      const doc = new PDFDocument({ margin: 50 })
      
      doc.on('data', (chunk) => chunks.push(chunk))
      
      // Add header
      doc.fontSize(20).text('Caled Finance - Loans Export', { align: 'center' })
      doc.moveDown()
      doc.fontSize(12).text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' })
      doc.moveDown()
      
      // Add summary
      doc.fontSize(14).text('Summary', { underline: true })
      doc.moveDown(0.5)
      doc.fontSize(12).text(`Total Loans: ${loans.length}`)
      doc.text(`Total Amount: MWK ${loans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0).toLocaleString()}`)
      doc.moveDown()
      
      // Add loans table
      doc.fontSize(14).text('Loan Details', { underline: true })
      doc.moveDown(0.5)
      
      let yPosition = doc.y
      
      // Draw table header
      doc.fontSize(10).font('Helvetica-Bold')
      doc.text('Loan ID', 50, yPosition)
      doc.text('Borrower', 120, yPosition)
      doc.text('Amount', 250, yPosition)
      doc.text('Status', 320, yPosition)
      doc.text('Date', 380, yPosition)
      
      yPosition += 20
      
      // Draw table rows
      doc.font('Helvetica')
      loans.forEach((loan, index) => {
        if (yPosition > doc.page.height - 50) {
          doc.addPage()
          yPosition = 50
        }
        
        doc.fontSize(9)
        doc.text(loan.loanId || '', 50, yPosition, { width: 60 })
        doc.text(loan.borrowerName || '', 120, yPosition, { width: 120 })
        doc.text(`MWK ${(loan.loanAmount || 0).toLocaleString()}`, 250, yPosition, { width: 60 })
        doc.text(loan.status || '', 320, yPosition, { width: 50 })
        doc.text(
          loan.applicationDate ? new Date(loan.applicationDate).toLocaleDateString() : '',
          380,
          yPosition,
          { width: 80 }
        )
        
        yPosition += 15
        
        // Add separator line
        if (index < loans.length - 1) {
          doc.moveTo(50, yPosition)
          doc.lineTo(500, yPosition)
          doc.stroke()
          yPosition += 5
        }
      })
      
      doc.end()
      
      return new Promise((resolve) => {
        doc.on('end', () => {
          const pdfBuffer = Buffer.concat(chunks)
          resolve(
            new Response(pdfBuffer, {
              headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="loans_export_${new Date().toISOString().split('T')[0]}.pdf"`
              }
            })
          )
        })
      })
      
    } else if (format === 'excel') {
      // For Excel, we'll create a CSV with Excel MIME type
      const fields = [
        { label: 'Loan ID', value: 'loanId' },
        { label: 'Borrower Name', value: 'borrowerName' },
        { label: 'Borrower Email', value: 'borrowerEmail' },
        { label: 'Loan Amount', value: 'loanAmount' },
        { label: 'Interest Rate', value: 'interestRate' },
        { label: 'Loan Term', value: 'loanTerm' },
        { label: 'Loan Type', value: 'loanType' },
        { label: 'Status', value: 'status' },
        { label: 'Application Date', value: 'applicationDate' },
        { label: 'Due Date', value: 'dueDate' },
        { label: 'Monthly Payment', value: 'monthlyPayment' },
        { label: 'Employment Status', value: 'employmentStatus' },
        { label: 'Monthly Income', value: 'monthlyIncome' },
        { label: 'Purpose', value: 'purpose' }
      ]
      
      const json2csvParser = new Parser({ fields })
      const csv = json2csvParser.parse(loans)
      
      return new Response(csv, {
        headers: {
          'Content-Type': 'application/vnd.ms-excel',
          'Content-Disposition': `attachment; filename="loans_export_${new Date().toISOString().split('T')[0]}.xls"`
        }
      })
    }
    
    return NextResponse.json(
      { success: false, error: 'Unsupported export format' },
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