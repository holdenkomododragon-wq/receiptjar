'use client'

import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { DEFAULT_CATEGORIES, type Receipt } from '@/lib/types'
import { formatCurrency, formatDate, getCategoryInfo } from '@/lib/utils'
import { FormSkeleton } from '@/components/Skeleton'
import { EmptyState } from '@/components/EmptyState'
import { useToast } from '@/components/Toast'
import { ArrowLeft, FileText, Loader2, Trash2, Save, ExternalLink, Tag, X, Receipt as ReceiptIcon } from 'lucide-react'

export default function ReceiptDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { toast } = useToast()
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [vendor, setVendor] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')

  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('receipts')
        .select('*')
        .eq('id', id)
        .single()

      if (data) {
        setReceipt(data)
        setAmount(String(data.amount))
        setDate(data.date)
        setCategory(data.category)
        setDescription(data.description || '')
        setVendor(data.vendor || '')
        setTags(data.tags || [])
      }
      setLoading(false)
    }
    load()
  }, [id, supabase])

  const handleSave = async () => {
    setSaving(true)
    setError(null)

    const { error: updateError } = await supabase
      .from('receipts')
      .update({
        amount: parseFloat(amount),
        date,
        category,
        description,
        vendor: vendor || null,
        tags,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    setEditing(false)
    setSaving(false)
    toast('success', 'Receipt updated')
    const { data } = await supabase.from('receipts').select('*').eq('id', id).single()
    if (data) setReceipt(data)
  }

  const handleDelete = async () => {
    if (!confirm('Delete this receipt permanently?')) return
    await supabase.from('receipts').delete().eq('id', id)
    toast('success', 'Receipt deleted')
    router.push('/dashboard/receipts')
  }

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase()
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag])
    }
    setTagInput('')
  }

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="mb-6">
          <div className="h-4 w-32 bg-muted rounded animate-pulse" />
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <FormSkeleton />
        </div>
      </div>
    )
  }

  if (!receipt) {
    return (
      <div className="max-w-2xl mx-auto">
        <EmptyState
          icon={ReceiptIcon}
          title="Receipt not found"
          description="This receipt may have been deleted or doesn't exist."
          actionLabel="Back to receipts"
          actionHref="/dashboard/receipts"
        />
      </div>
    )
  }

  const cat = getCategoryInfo(receipt.category)

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <Link
        href="/dashboard/receipts"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to receipts
      </Link>

      <div className="bg-card border border-border rounded-xl">
        <div className="p-5 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
              style={{ backgroundColor: cat.color }}
            >
              {cat.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-lg font-bold">{receipt.vendor || receipt.description || 'Untitled Receipt'}</h1>
              <p className="text-sm text-muted-foreground">
                {formatDate(receipt.date)} &middot; {cat.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="px-3 py-1.5 text-sm font-medium bg-muted rounded-xl hover:opacity-90 transition-all"
              >
                Edit
              </button>
            )}
            <button
              onClick={handleDelete}
              className="p-1.5 text-muted-foreground hover:text-destructive rounded-xl hover:bg-muted transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {receipt.file_url && (
          <div className="p-5 border-b border-border">
            {receipt.file_type?.startsWith('image/') ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={receipt.file_url}
                  alt={receipt.file_name || 'Receipt'}
                  className="max-w-full rounded-xl border border-border"
                />
              </div>
            ) : (
              <a
                href={receipt.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-muted rounded-xl hover:bg-accent transition-colors"
              >
                <FileText className="w-8 h-8 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{receipt.file_name || 'Document'}</p>
                  <p className="text-xs text-muted-foreground">Click to open</p>
                </div>
                <ExternalLink className="w-4 h-4 ml-auto text-muted-foreground" />
              </a>
            )}
          </div>
        )}

        <div className="p-5">
          {error && (
            <div className="p-3 mb-4 text-sm text-red-500 bg-red-500/10 rounded-xl border border-red-500/20 animate-scale-in">
              {error}
            </div>
          )}

          {editing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Amount</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full pl-7 pr-3 py-2.5 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {DEFAULT_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Vendor</label>
                <input
                  type="text"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className="w-full px-3 py-2.5 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  placeholder="Store or vendor name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2.5 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary rounded-lg text-xs font-medium"
                    >
                      {tag}
                      <button type="button" onClick={() => setTags(tags.filter((t) => t !== tag))} className="hover:text-destructive">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    className="flex-1 px-3 py-2 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    placeholder="Add a tag"
                  />
                  <button
                    type="button"
                    onClick={handleAddTag}
                    className="px-3 py-2 bg-muted text-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
                  >
                    Add
                  </button>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="px-6 py-2.5 bg-muted text-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Amount</p>
                  <p className="text-lg font-bold">{formatCurrency(Number(receipt.amount))}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Date</p>
                  <p className="text-sm font-medium">{formatDate(receipt.date)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Category</p>
                  <p className="text-sm font-medium">{cat.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Vendor</p>
                  <p className="text-sm font-medium">{receipt.vendor || '—'}</p>
                </div>
              </div>
              {receipt.description && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Description</p>
                  <p className="text-sm">{receipt.description}</p>
                </div>
              )}
              {(receipt.tags || []).length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1.5">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {receipt.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary rounded-lg text-xs font-medium"
                      >
                        <Tag className="w-3 h-3" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="pt-2 text-xs text-muted-foreground">
                Created {formatDate(receipt.created_at)}
                {receipt.updated_at !== receipt.created_at && (
                  <> &middot; Updated {formatDate(receipt.updated_at)}</>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
