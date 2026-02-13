// app/repayments/layout.tsx
// This layout completely overrides the root layout for the repayments page
// No sidebar, no header - just a clean white screen

export const metadata = {
  title: 'Record Payment - Caled Finance',
  description: 'Record loan repayments and upload receipts',
}

export default function RepaymentsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-white">
      {children}
    </div>
  )
}