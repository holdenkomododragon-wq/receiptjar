'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, getCategoryInfo } from '@/lib/utils'
import { exportToCSV, exportToPDF } from '@/lib/export'
import { MonthlyChart, CategoryChart } from '@/components/SpendingChart'
import { Download, FileText, Loader2 } from 'lucide-react'
import type { Receipt, MonthlyTotal, CategoryTotal } from '@/lib/types'

export default function ReportsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const mountedRef = useRef(false)

  useEffect(() => {
    if (mountedRef.current) return
    mountedRef.current = true

    const supabase = createClient()
    async function load() {
      const { data } = await supabase
        .from('receipts')
        .select('*')
        .order('date', { ascending: true })
      setReceipts(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const filteredReceipts = receipts.filter((r) => {
    if (filterCategory && r.category !== filterCategory) return false
    if (dateFrom && r.date < dateFrom) return false
    if (dateTo && r.date > dateTo) return false
    return true
  })

  const monthlyMap: Record<string, number> = {}
  const catMap: Record<string, number> = {}

  filteredReceipts.forEach((r) => {
    const monthKey = r.date.substring(0, 7)
    monthlyMap[monthKey] = (monthlyMap[monthKey] ?? 0) + Number(r.amount)
    catMap[r.category] = (catMap[r.category] ?? 0) + Number(r.amount)
  })

  const monthlyData: MonthlyTotal[] = Object.entries(monthlyMap).map(([month, total]) => ({
    month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    total,
  }))

  const categoryData: CategoryTotal[] = Object.entries(catMap)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, total]) => ({
      category: getCategoryInfo(cat).name,
      total,
      color: getCategoryInfo(cat).color,
    }))

  const total = filteredReceipts.reduce((s, r) => s + Number(r.amount), 0)

  const handleExportCSV = () => {
    const label = dateFrom && dateTo ? `${dateFrom}_to_${dateTo}` : 'all'
    exportToCSV(filteredReceipts, `receiptjar-export-${label}`)
  }

  const handleExportPDF = () => {
    const label = dateFrom && dateTo
      ? `${new Date(dateFrom).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${new Date(dateTo).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
      : 'All Time'
    exportToPDF(filteredReceipts, `ReceiptJar Report — ${label}`, `receiptjar-report-${dateFrom || 'all'}`)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">Analyze spending and export data</p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2.5 bg-card border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder="From"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2.5 bg-card border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder="To"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2.5 bg-card border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="">All Categories</option>
          <option value="food">Food & Dining</option>
          <option value="travel">Travel</option>
          <option value="supplies">Office Supplies</option>
          <option value="utilities">Utilities</option>
          <option value="software">Software</option>
          <option value="equipment">Equipment</option>
          <option value="transport">Transportation</option>
          <option value="entertainment">Entertainment</option>
          <option value="healthcare">Healthcare</option>
          <option value="other">Other</option>
        </select>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-card border border-border rounded-xl">
              <p className="text-sm text-muted-foreground mb-1">Total Receipts</p>
              <p className="text-2xl font-bold">{filteredReceipts.length}</p>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
              <p className="text-2xl font-bold">{formatCurrency(total)}</p>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <p className="text-sm text-muted-foreground mb-1">Average per Receipt</p>
              <p className="text-2xl font-bold">
                {filteredReceipts.length > 0 ? formatCurrency(total / filteredReceipts.length) : '$0.00'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 bg-card border border-border rounded-xl">
              <h2 className="text-lg font-semibold mb-4">Monthly Trend</h2>
              {monthlyData.length > 0 ? (
                <MonthlyChart data={monthlyData} />
              ) : (
                <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                  No data for the selected period
                </div>
              )}
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <h2 className="text-lg font-semibold mb-4">Category Breakdown</h2>
              {categoryData.length > 0 ? (
                <CategoryChart data={categoryData} />
              ) : (
                <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                  No data for the selected period
                </div>
              )}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-4">Export</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleExportCSV}
                disabled={filteredReceipts.length === 0}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-muted text-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                Export as CSV
              </button>
              <button
                onClick={handleExportPDF}
                disabled={filteredReceipts.length === 0}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <FileText className="w-4 h-4" />
                Export as PDF
              </button>
            </div>
            {filteredReceipts.length === 0 && (
              <p className="text-xs text-muted-foreground mt-2">Add receipts to enable export.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
