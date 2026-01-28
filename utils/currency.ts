// utils/currency.ts

// Define a type for exportable data
export type ExportableData = Record<string, string | number | boolean | null | undefined>[]

export const formatCurrency = (amount: number): string => {
  return `MWK ${amount.toLocaleString('en-MW', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`
}

export const formatCurrencyShort = (amount: number): string => {
  if (amount >= 1000000) {
    return `MWK ${(amount / 1000000).toFixed(1)}M`
  }
  if (amount >= 1000) {
    return `MWK ${(amount / 1000).toFixed(1)}K`
  }
  return `MWK ${amount.toLocaleString('en-MW', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`
}

export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-MW')
}

// Export utility for generating export files
export const generateExportData = (data: ExportableData, type: 'csv' | 'json' | 'pdf'): string => {
  if (type === 'csv') {
    if (data.length === 0) return ''
    // Convert data to CSV format
    const headers = Object.keys(data[0] || {}).join(',')
    const rows = data.map((row) => Object.values(row).map(value => 
      typeof value === 'string' && value.includes(',') ? `"${value}"` : value
    ).join(','))
    return [headers, ...rows].join('\n')
  }
  
  if (type === 'json') {
    return JSON.stringify(data, null, 2)
  }
  
  return '' // PDF generation would require a library
}