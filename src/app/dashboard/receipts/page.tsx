'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate, getCategoryInfo } from '@/lib/utils'
import { Loader2, Search, Plus, Trash2 } from 'lucide-react'
import type { Receipt } from '@/lib/types'

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const mountedRef = useRef(false)

  useEffect(() => {
    if (mountedRef.current) return
    mountedRef.current = true

    const supabase = createClient()
    async function load() {
      const { data } = await supabase
        .from('receipts')
        .select('*')
        .order('date', { ascending: false })
      setReceipts(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const filteredReceipts = receipts
    .filter((r) => {
      if (filterCategory && r.category !== filterCategory) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          r.description?.toLowerCase().includes(q) ||
          r.vendor?.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'amount') return Number(b.amount) - Number(a.amount)
      return new Date(b.date).getTime() - new Date(a.date).getTime()
    })

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this receipt?')) return
    setDeletingId(id)
    const supabase = createClient()
    await supabase.from('receipts').delete().eq('id', id)
    setReceipts((prev) => prev.filter((r) => r.id !== id))
    setDeletingId(null)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Receipts</h1>
          <p className="text-sm text-muted-foreground mt-1">{filteredReceipts.length} total receipts</p>
        </div>
        <Link
          href="/dashboard/upload"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Receipt
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search receipts..."
            className="w-full pl-9 pr-3 py-2.5 bg-card border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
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
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
          className="px-3 py-2.5 bg-card border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="date">Sort by Date</option>
          <option value="amount">Sort by Amount</option>
        </select>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : filteredReceipts.length === 0 ? (
        <div className="p-12 text-center bg-card border border-border rounded-xl">
          <p className="text-muted-foreground text-sm">No receipts found.</p>
          <Link href="/dashboard/upload" className="text-primary text-sm hover:underline mt-1 inline-block">
            Add your first receipt
          </Link>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl divide-y divide-border">
          {filteredReceipts.map((receipt) => {
            const cat = getCategoryInfo(receipt.category)
            return (
              <div
                key={receipt.id}
                className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors"
              >
                <Link href={`/dashboard/receipts/${receipt.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: cat.color }}
                  >
                    {cat.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{receipt.description || 'Untitled'}</p>
                    <p className="text-xs text-muted-foreground">
                      {cat.name} &middot; {formatDate(receipt.date)}
                      {receipt.vendor && <> &middot; {receipt.vendor}</>}
                    </p>
                  </div>
                </Link>
                <div className="flex items-center gap-3 ml-3">
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {formatCurrency(Number(receipt.amount))}
                  </span>
                  <button
                    onClick={() => handleDelete(receipt.id)}
                    disabled={deletingId === receipt.id}
                    className="p-1.5 text-muted-foreground hover:text-destructive rounded-lg hover:bg-muted transition-colors"
                  >
                    {deletingId === receipt.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
