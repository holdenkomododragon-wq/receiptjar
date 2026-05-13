'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate, getCategoryInfo } from '@/lib/utils'
import { MonthlyChart, CategoryChart } from '@/components/SpendingChart'
import { DollarSign, TrendingUp, FileText, Plus, Loader2 } from 'lucide-react'
import type { Receipt, MonthlyTotal, CategoryTotal } from '@/lib/types'

export default function DashboardPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [monthlyData, setMonthlyData] = useState<MonthlyTotal[]>([])
  const [categoryData, setCategoryData] = useState<CategoryTotal[]>([])
  const [filterCategory, setFilterCategory] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const mountedRef = useRef(false)

  useEffect(() => {
    if (mountedRef.current) return
    mountedRef.current = true

    const supabase = createClient()

    async function loadChartData() {
      const { data } = await supabase
        .from('receipts')
        .select('amount, date, category')
        .order('date', { ascending: true })

      if (!data) return

      const monthly: Record<string, number> = {}
      const cats: Record<string, number> = {}

      data.forEach((r) => {
        const monthKey = r.date.substring(0, 7)
        monthly[monthKey] = (monthly[monthKey] ?? 0) + Number(r.amount)
        cats[r.category] = (cats[r.category] ?? 0) + Number(r.amount)
      })

      setMonthlyData(
        Object.entries(monthly)
          .slice(-6)
          .map(([month, total]) => ({
            month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
            total,
          }))
      )

      setCategoryData(
        Object.entries(cats)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([cat, total]) => ({
            category: getCategoryInfo(cat).name,
            total,
            color: getCategoryInfo(cat).color,
          }))
      )
    }

    async function loadReceipts() {
      const { data } = await supabase
        .from('receipts')
        .select('*')
        .order('date', { ascending: false })
      setReceipts(data ?? [])
      setLoading(false)
    }

    loadReceipts()
    loadChartData()
  }, [])

  const filteredReceipts = receipts.filter((r) => {
    if (filterCategory && r.category !== filterCategory) return false
    if (filterMonth) {
      const receiptMonth = r.date.substring(0, 7)
      if (receiptMonth !== filterMonth) return false
    }
    return true
  })

  const totalSpent = filteredReceipts.reduce((s, r) => s + Number(r.amount), 0)
  const thisMonth = filteredReceipts.filter((r) => {
    const now = new Date()
    const d = new Date(r.date)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const monthlySpent = thisMonth.reduce((s, r) => s + Number(r.amount), 0)

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of your expenses</p>
        </div>
        <Link
          href="/dashboard/upload"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Receipt
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-card border border-border rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Total Spent</span>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
        </div>
        <div className="p-5 bg-card border border-border rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <span className="text-sm text-muted-foreground">This Month</span>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(monthlySpent)}</p>
        </div>
        <div className="p-5 bg-card border border-border rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-500" />
            </div>
            <span className="text-sm text-muted-foreground">Total Receipts</span>
          </div>
          <p className="text-2xl font-bold">{filteredReceipts.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-card border border-border rounded-xl">
          <h2 className="text-lg font-semibold mb-4">Monthly Spending</h2>
          {monthlyData.length > 0 ? (
            <MonthlyChart data={monthlyData} />
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
              No data yet. Add some receipts to see your spending trends.
            </div>
          )}
        </div>
        <div className="p-5 bg-card border border-border rounded-xl">
          <h2 className="text-lg font-semibold mb-4">By Category</h2>
          {categoryData.length > 0 ? (
            <CategoryChart data={categoryData} />
          ) : (
            <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
              No data yet. Add some receipts to see category breakdown.
            </div>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl">
        <div className="p-5 border-b border-border">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Recent Receipts</h2>
            <div className="flex gap-3">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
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
              <input
                type="month"
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
                className="px-3 py-2 bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>
        </div>
        {loading ? (
          <div className="p-12 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredReceipts.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground text-sm">No receipts found.</p>
            <Link href="/dashboard/upload" className="text-primary text-sm hover:underline mt-1 inline-block">
              Add your first receipt
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredReceipts.slice(0, 10).map((receipt) => {
              const cat = getCategoryInfo(receipt.category)
              return (
                <Link
                  key={receipt.id}
                  href={`/dashboard/receipts/${receipt.id}`}
                  className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: cat.color }}
                    >
                      {cat.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{receipt.description || 'Untitled'}</p>
                      <p className="text-xs text-muted-foreground">
                        {cat.name} &middot; {formatDate(receipt.date)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(Number(receipt.amount))}</span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
