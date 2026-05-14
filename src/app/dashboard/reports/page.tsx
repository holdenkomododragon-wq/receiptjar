'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, getCategoryInfo } from '@/lib/utils'
import { exportToCSV, exportToPDF } from '@/lib/export'
import { MonthlyChart, CategoryChart } from '@/components/SpendingChart'
import { CardSkeleton, ChartSkeleton } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { useToast } from '@/components/Toast'
import { Download, FileText, Printer, BarChart3 } from 'lucide-react'
import { DEFAULT_CATEGORIES, type Receipt, type MonthlyTotal, type CategoryTotal } from '@/lib/types'

export default function ReportsPage() {
  const { toast } = useToast()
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
  const avgPerReceipt = filteredReceipts.length > 0 ? total / filteredReceipts.length : 0
  const topCategory = categoryData[0]

  const handleExportCSV = () => {
    const label = dateFrom && dateTo ? `${dateFrom}_to_${dateTo}` : 'all'
    exportToCSV(filteredReceipts, `receiptjar-export-${label}`)
    toast('success', 'CSV exported')
  }

  const handleExportPDF = () => {
    const label = dateFrom && dateTo
      ? `${new Date(dateFrom).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - ${new Date(dateTo).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
      : 'All Time'
    exportToPDF(filteredReceipts, `ReceiptJar Report — ${label}`, `receiptjar-report-${dateFrom || 'all'}`)
    toast('success', 'PDF exported')
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Analyze spending and export data</p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-muted text-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all"
        >
          <Printer className="w-4 h-4" />
          Print
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-3 no-print">
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="">All Categories</option>
          {DEFAULT_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
        </>
      ) : filteredReceipts.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No data to report"
          description="Add receipts or adjust your date range to see reports."
          actionLabel="Add Receipt"
          actionHref="/dashboard/upload"
        />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-card border border-border rounded-xl animate-slide-up">
              <p className="text-xs text-muted-foreground mb-1">Total Receipts</p>
              <p className="text-xl font-bold">{filteredReceipts.length}</p>
            </div>
            <div className="p-4 bg-card border border-border rounded-xl animate-slide-up" style={{ animationDelay: '50ms' }}>
              <p className="text-xs text-muted-foreground mb-1">Total Spent</p>
              <p className="text-xl font-bold">{formatCurrency(total)}</p>
            </div>
            <div className="p-4 bg-card border border-border rounded-xl animate-slide-up" style={{ animationDelay: '100ms' }}>
              <p className="text-xs text-muted-foreground mb-1">Average</p>
              <p className="text-xl font-bold">{formatCurrency(avgPerReceipt)}</p>
            </div>
            <div className="p-4 bg-card border border-border rounded-xl animate-slide-up" style={{ animationDelay: '150ms' }}>
              <p className="text-xs text-muted-foreground mb-1">Top Category</p>
              <p className="text-xl font-bold truncate">{topCategory?.category || '—'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 bg-card border border-border rounded-xl">
              <h2 className="text-base font-semibold mb-4">Monthly Trend</h2>
              <MonthlyChart data={monthlyData} />
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <h2 className="text-base font-semibold mb-4">Category Breakdown</h2>
              <CategoryChart data={categoryData} />
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5">
            <h2 className="text-base font-semibold mb-4">Category Summary</h2>
            <div className="space-y-3">
              {categoryData.map((item) => {
                const pct = total > 0 ? (item.total / total) * 100 : 0
                return (
                  <div key={item.category} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-sm flex-1 min-w-0 truncate">{item.category}</span>
                    <span className="text-xs text-muted-foreground">{pct.toFixed(1)}%</span>
                    <span className="text-sm font-semibold w-24 text-right">{formatCurrency(item.total)}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 no-print">
            <h2 className="text-base font-semibold mb-4">Export</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-muted text-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-[0.98]"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              <button
                onClick={handleExportPDF}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-[0.98]"
              >
                <FileText className="w-4 h-4" />
                Export PDF
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
