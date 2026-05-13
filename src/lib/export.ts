import { jsPDF } from 'jspdf'
import type { Receipt } from './types'
import { getCategoryInfo, formatCurrency } from './utils'

export function exportToCSV(receipts: Receipt[], filename: string) {
  const headers = ['Date', 'Amount', 'Category', 'Vendor', 'Description', 'File']
  const rows = receipts.map((r) => [
    r.date,
    String(r.amount),
    getCategoryInfo(r.category).name,
    r.vendor || '',
    r.description || '',
    r.file_url || '',
  ])

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, `${filename}.csv`)
}

export function exportToPDF(receipts: Receipt[], title: string, filename: string) {
  const doc = new jsPDF()

  doc.setFontSize(20)
  doc.text(title, 20, 25)

  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 20, 33)
  doc.text(`Total receipts: ${receipts.length}`, 20, 39)

  const total = receipts.reduce((s, r) => s + Number(r.amount), 0)
  doc.text(`Total amount: ${formatCurrency(total)}`, 20, 45)

  doc.setDrawColor(200)
  doc.line(20, 50, 190, 50)

  const colX = [20, 50, 80, 115, 150]
  const headers = ['Date', 'Amount', 'Category', 'Vendor', 'Description']

  doc.setFontSize(9)
  doc.setTextColor(60)
  doc.setFont('helvetica', 'bold')
  headers.forEach((h, i) => doc.text(h, colX[i], 58))

  doc.setFont('helvetica', 'normal')
  doc.setTextColor(30)

  let y = 66
  receipts.forEach((r) => {
    if (y > 275) {
      doc.addPage()
      y = 25
      doc.setFontSize(9)
      doc.setTextColor(60)
      doc.setFont('helvetica', 'bold')
      headers.forEach((h, i) => doc.text(h, colX[i], y))
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(30)
      y += 8
    }

    doc.text(r.date, colX[0], y)
    doc.text(formatCurrency(Number(r.amount)), colX[1], y)
    doc.text(getCategoryInfo(r.category).name.substring(0, 14), colX[2], y)
    doc.text((r.vendor || '—').substring(0, 14), colX[3], y)
    doc.text((r.description || '—').substring(0, 20), colX[4], y)
    y += 7
  })

  const catTotals: Record<string, number> = {}
  receipts.forEach((r) => {
    const cat = getCategoryInfo(r.category).name
    catTotals[cat] = (catTotals[cat] ?? 0) + Number(r.amount)
  })

  if (y + 40 > 275) {
    doc.addPage()
    y = 25
  } else {
    y += 10
  }

  doc.setDrawColor(200)
  doc.line(20, y, 190, y)
  y += 10

  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('Category Summary', 20, y)
  y += 10

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  Object.entries(catTotals)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, amount]) => {
      if (y > 275) {
        doc.addPage()
        y = 25
      }
      doc.text(cat, 20, y)
      doc.text(formatCurrency(amount), 80, y)
      y += 7
    })

  doc.save(`${filename}.pdf`)
}

function downloadBlob(blob: Blob, filename: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}
