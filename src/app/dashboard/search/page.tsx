'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate, getCategoryInfo } from '@/lib/utils'
import { ReceiptListSkeleton } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { Search as SearchIcon, Tag } from 'lucide-react'
import { DEFAULT_CATEGORIES, type Receipt } from '@/lib/types'

export default function SearchPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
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

  const results = receipts.filter((r) => {
    if (filterCategory && r.category !== filterCategory) return false
    if (dateFrom && r.date < dateFrom) return false
    if (dateTo && r.date > dateTo) return false
    if (query) {
      const q = query.toLowerCase()
      return (
        r.vendor?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (r.tags || []).some((t) => t.includes(q)) ||
        String(r.amount).includes(q)
      )
    }
    return true
  })

  const totalAmount = results.reduce((s, r) => s + Number(r.amount), 0)

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Search</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Find receipts by vendor, category, date, or tags</p>
      </div>

      <div className="space-y-4 mb-6">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by vendor, description, tags, or amount..."
            className="w-full pl-11 pr-4 py-3 bg-card border border-input rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            autoFocus
          />
        </div>

        <div className="flex flex-col md:flex-row gap-3">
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
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <span className="text-sm text-muted-foreground">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        {(query || filterCategory || dateFrom || dateTo) && !loading && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{results.length} result{results.length !== 1 ? 's' : ''}</span>
            <span>&middot;</span>
            <span>Total: {formatCurrency(totalAmount)}</span>
          </div>
        )}
      </div>

      {loading ? (
        <ReceiptListSkeleton count={5} />
      ) : results.length === 0 ? (
        <EmptyState
          icon={SearchIcon}
          title={query || filterCategory || dateFrom ? 'No results' : 'Start searching'}
          description={
            query || filterCategory || dateFrom
              ? 'Try different keywords or adjust your filters.'
              : 'Use the search bar above to find receipts by vendor, description, date range, or tags.'
          }
        />
      ) : (
        <div className="bg-card border border-border rounded-xl divide-y divide-border">
          {results.map((receipt, i) => {
            const cat = getCategoryInfo(receipt.category)
            return (
              <Link
                key={receipt.id}
                href={`/dashboard/receipts/${receipt.id}`}
                className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors animate-slide-up"
                style={{ animationDelay: `${i * 20}ms` }}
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
                    {(receipt.tags || []).length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {receipt.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-medium">
                            <Tag className="w-2.5 h-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-sm font-semibold ml-3 whitespace-nowrap">{formatCurrency(Number(receipt.amount))}</span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
