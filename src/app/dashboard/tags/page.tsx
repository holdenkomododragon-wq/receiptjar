'use client'

import { useEffect, useState, useRef } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, getCategoryInfo } from '@/lib/utils'
import { ReceiptListSkeleton } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { Tag, Hash } from 'lucide-react'
import type { Receipt } from '@/lib/types'

export default function TagsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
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

  const tagMap: Record<string, { count: number; total: number }> = {}
  receipts.forEach((r) => {
    ;(r.tags || []).forEach((t) => {
      if (!tagMap[t]) tagMap[t] = { count: 0, total: 0 }
      tagMap[t].count++
      tagMap[t].total += Number(r.amount)
    })
  })

  const tags = Object.entries(tagMap).sort((a, b) => b[1].count - a[1].count)

  const filteredReceipts = selectedTag
    ? receipts.filter((r) => (r.tags || []).includes(selectedTag))
    : []

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Tags</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Organize and filter receipts by tags</p>
      </div>

      {loading ? (
        <ReceiptListSkeleton count={5} />
      ) : tags.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No tags yet"
          description="Add tags to your receipts when uploading or editing them to organize expenses."
          actionLabel="Add Receipt"
          actionHref="/dashboard/upload"
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {tags.map(([tag, info]) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedTag === tag
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-border hover:bg-accent'
                }`}
              >
                <Hash className="w-3.5 h-3.5" />
                {tag}
                <span className={`text-xs px-1.5 py-0.5 rounded-md ${
                  selectedTag === tag
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {info.count}
                </span>
              </button>
            ))}
          </div>

          {!selectedTag && (
            <div className="bg-card border border-border rounded-xl divide-y divide-border">
              {tags.map(([tag, info]) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className="flex items-center justify-between p-4 w-full text-left hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center">
                      <Hash className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{tag}</p>
                      <p className="text-xs text-muted-foreground">{info.count} receipt{info.count !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold">{formatCurrency(info.total)}</span>
                </button>
              ))}
            </div>
          )}

          {selectedTag && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-semibold">
                  Receipts tagged &ldquo;{selectedTag}&rdquo;
                </h2>
                <span className="text-sm text-muted-foreground">
                  {formatCurrency(tagMap[selectedTag]?.total ?? 0)} total
                </span>
              </div>
              <div className="bg-card border border-border rounded-xl divide-y divide-border">
                {filteredReceipts.map((receipt) => {
                  const cat = getCategoryInfo(receipt.category)
                  return (
                    <Link
                      key={receipt.id}
                      href={`/dashboard/receipts/${receipt.id}`}
                      className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors"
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
                          <p className="text-xs text-muted-foreground">{cat.name}</p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold ml-3">{formatCurrency(Number(receipt.amount))}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
