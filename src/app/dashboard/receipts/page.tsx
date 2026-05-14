'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatDate, getCategoryInfo } from '@/lib/utils'
import { ReceiptListSkeleton } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { useToast } from '@/components/Toast'
import { Search, Plus, Trash2, Loader2, Receipt, Tag } from 'lucide-react'
import { DEFAULT_CATEGORIES, type Receipt as ReceiptType } from '@/lib/types'

export default function ReceiptsPage() {
  const { toast } = useToast()
  const [receipts, setReceipts] = useState<ReceiptType[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterTag, setFilterTag] = useState('')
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

  const allTags = [...new Set(receipts.flatMap((r) => r.tags || []))]

  const filteredReceipts = receipts
    .filter((r) => {
      if (filterCategory && r.category !== filterCategory) return false
      if (filterTag && !(r.tags || []).includes(filterTag)) return false
      if (search) {
        const q = search.toLowerCase()
        return (
          r.description?.toLowerCase().includes(q) ||
          r.vendor?.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          (r.tags || []).some((t) => t.includes(q))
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
    toast('success', 'Receipt deleted')
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Receipts</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{filteredReceipts.length} total</p>
        </div>
        <Link
          href="/dashboard/upload"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-[0.98]"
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
            className="w-full pl-9 pr-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
          />
        </div>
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
        {allTags.length > 0 && (
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          >
            <option value="">All Tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        )}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'date' | 'amount')}
          className="px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          <option value="date">Sort by Date</option>
          <option value="amount">Sort by Amount</option>
        </select>
      </div>

      {loading ? (
        <ReceiptListSkeleton count={8} />
      ) : filteredReceipts.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={search || filterCategory || filterTag ? 'No matches found' : 'No receipts yet'}
          description={
            search || filterCategory || filterTag
              ? 'Try adjusting your filters or search terms.'
              : 'Start tracking your expenses by adding your first receipt.'
          }
          actionLabel={!(search || filterCategory || filterTag) ? 'Add Receipt' : undefined}
          actionHref={!(search || filterCategory || filterTag) ? '/dashboard/upload' : undefined}
        />
      ) : (
        <div className="bg-card border border-border rounded-xl divide-y divide-border">
          {filteredReceipts.map((receipt, i) => {
            const cat = getCategoryInfo(receipt.category)
            return (
              <div
                key={receipt.id}
                className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors animate-slide-up"
                style={{ animationDelay: `${i * 20}ms` }}
              >
                <Link href={`/dashboard/receipts/${receipt.id}`} className="flex items-center gap-3 flex-1 min-w-0">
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
                        {receipt.tags.length > 3 && (
                          <span className="text-[10px] text-muted-foreground">+{receipt.tags.length - 3}</span>
                        )}
                      </div>
                    )}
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
