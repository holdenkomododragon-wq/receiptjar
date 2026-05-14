'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate, getCategoryInfo } from '@/lib/utils'
import { MonthlyChart, CategoryChart } from '@/components/SpendingChart'
import { CardSkeleton, ChartSkeleton, ReceiptListSkeleton } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { DollarSign, TrendingUp, FileText, Plus, ArrowRight, Receipt } from 'lucide-react'
import type { Receipt as ReceiptType, MonthlyTotal, CategoryTotal } from '@/lib/types'

export default function DashboardPage() {
  const [receipts, setReceipts] = useState<ReceiptType[]>([])
  const [loading, setLoading] = useState(true)
  const [monthlyData, setMonthlyData] = useState<MonthlyTotal[]>([])
  const [categoryData, setCategoryData] = useState<CategoryTotal[]>([])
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
        .limit(10)
      setReceipts(data ?? [])
      setLoading(false)
    }

    loadReceipts()
    loadChartData()
  }, [])

  const totalSpent = receipts.reduce((s, r) => s + Number(r.amount), 0)
  const thisMonth = receipts.filter((r) => {
    const now = new Date()
    const d = new Date(r.date)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const monthlySpent = thisMonth.reduce((s, r) => s + Number(r.amount), 0)

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Overview of your expenses</p>
        </div>
        <Link
          href="/dashboard/upload"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Receipt
        </Link>
      </div>

      {loading ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartSkeleton />
            <ChartSkeleton />
          </div>
          <ReceiptListSkeleton count={5} />
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-card border border-border rounded-xl animate-slide-up">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm text-muted-foreground">Total Spent</span>
              </div>
              <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl animate-slide-up" style={{ animationDelay: '50ms' }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 bg-green-500/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                </div>
                <span className="text-sm text-muted-foreground">This Month</span>
              </div>
              <p className="text-2xl font-bold">{formatCurrency(monthlySpent)}</p>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl animate-slide-up" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 bg-blue-500/10 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-500" />
                </div>
                <span className="text-sm text-muted-foreground">Total Receipts</span>
              </div>
              <p className="text-2xl font-bold">{receipts.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 bg-card border border-border rounded-xl">
              <h2 className="text-base font-semibold mb-4">Monthly Spending</h2>
              {monthlyData.length > 0 ? (
                <MonthlyChart data={monthlyData} />
              ) : (
                <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                  No data yet. Add receipts to see spending trends.
                </div>
              )}
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <h2 className="text-base font-semibold mb-4">By Category</h2>
              {categoryData.length > 0 ? (
                <CategoryChart data={categoryData} />
              ) : (
                <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                  No data yet. Add receipts to see category breakdown.
                </div>
              )}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h2 className="text-base font-semibold">Recent Receipts</h2>
              <Link
                href="/dashboard/receipts"
                className="text-sm text-primary hover:underline inline-flex items-center gap-1"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {receipts.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="No receipts yet"
                description="Start tracking your expenses by adding your first receipt."
                actionLabel="Add Receipt"
                actionHref="/dashboard/upload"
              />
            ) : (
              <div className="divide-y divide-border">
                {receipts.slice(0, 5).map((receipt, i) => {
                  const cat = getCategoryInfo(receipt.category)
                  return (
                    <Link
                      key={receipt.id}
                      href={`/dashboard/receipts/${receipt.id}`}
                      className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors animate-slide-up"
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                          style={{ backgroundColor: cat.color }}
                        >
                          {cat.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{receipt.vendor || receipt.description || 'Untitled'}</p>
                          <p className="text-xs text-muted-foreground">
                            {cat.name} &middot; {formatDate(receipt.date)}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold ml-3 whitespace-nowrap">{formatCurrency(Number(receipt.amount))}</span>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
