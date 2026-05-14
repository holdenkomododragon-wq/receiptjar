'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DEFAULT_CATEGORIES } from '@/lib/types'
import { suggestCategory } from '@/lib/categorize'
import { useToast } from '@/components/Toast'
import { Upload, FileText, X, Loader2, Sparkles, Image as ImageIcon, Tag } from 'lucide-react'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf']
const MAX_FILE_SIZE = 10 * 1024 * 1024

export default function UploadPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [category, setCategory] = useState('other')
  const [description, setDescription] = useState('')
  const [vendor, setVendor] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const [categorySuggested, setCategorySuggested] = useState(false)

  const handleFile = (f: File) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      setError('Only JPG, PNG, and PDF files are allowed')
      return
    }
    if (f.size > MAX_FILE_SIZE) {
      setError('File must be under 10MB')
      return
    }
    setError(null)
    setFile(f)
    if (f.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target?.result as string)
      reader.readAsDataURL(f)
    } else {
      setPreview(null)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) handleFile(droppedFile)
  }

  const handleVendorBlur = useCallback(() => {
    if (!categorySuggested && (vendor || description)) {
      const suggested = suggestCategory(vendor, description)
      if (suggested !== 'other') {
        setCategory(suggested)
        setCategorySuggested(true)
        toast('info', `Auto-categorized as "${DEFAULT_CATEGORIES.find(c => c.id === suggested)?.name}"`)
      }
    }
  }, [vendor, description, categorySuggested, toast])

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

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || !date || !category) {
      setError('Please fill in amount, date, and category')
      return
    }
    setError(null)
    setLoading(true)
    setUploadProgress(10)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError('You must be logged in')
      setLoading(false)
      return
    }

    setUploadProgress(20)

    let fileUrl: string | null = null
    let fileName: string | null = null
    let fileType: string | null = null

    if (file) {
      setUploadProgress(30)
      const ext = file.name.split('.').pop()
      const path = `${user.id}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('receipts')
        .upload(path, file, { contentType: file.type })

      if (uploadError) {
        setError(`Upload failed: ${uploadError.message}`)
        setLoading(false)
        setUploadProgress(0)
        return
      }

      setUploadProgress(70)
      const { data: urlData } = supabase.storage
        .from('receipts')
        .getPublicUrl(path)
      fileUrl = urlData.publicUrl
      fileName = file.name
      fileType = file.type
    }

    setUploadProgress(80)

    const { error: insertError } = await supabase.from('receipts').insert({
      user_id: user.id,
      file_url: fileUrl,
      file_name: fileName,
      file_type: fileType,
      amount: parseFloat(amount),
      date,
      category,
      description,
      vendor: vendor || null,
      tags,
    })

    if (insertError) {
      setError(`Save failed: ${insertError.message}`)
      setLoading(false)
      setUploadProgress(0)
      return
    }

    setUploadProgress(100)
    toast('success', 'Receipt saved successfully!')
    router.push('/dashboard')
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold tracking-tight mb-1">Add Receipt</h1>
      <p className="text-sm text-muted-foreground mb-8">Upload a receipt or enter expense details manually</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 text-sm text-red-500 bg-red-500/10 rounded-xl border border-red-500/20 animate-scale-in">
            {error}
          </div>
        )}

        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl transition-all ${
            dragActive ? 'border-primary bg-primary/5 scale-[1.01]' : file ? 'border-primary/30 bg-primary/5' : 'border-border hover:border-muted-foreground/50'
          }`}
        >
          {file ? (
            <div className="p-6">
              <div className="flex items-center gap-4">
                {preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Preview" className="w-20 h-20 object-cover rounded-xl border border-border" />
                ) : (
                  <div className="w-20 h-20 bg-muted rounded-xl flex items-center justify-center">
                    <FileText className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    {file.type.startsWith('image/') ? (
                      <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                    <span className="text-xs text-muted-foreground">{file.type.split('/')[1].toUpperCase()}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => { setFile(null); setPreview(null) }}
                  className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-10 text-center">
              <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium mb-1">
                Drag & drop a receipt here
              </p>
              <p className="text-xs text-muted-foreground">JPG, PNG, or PDF up to 10MB</p>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          )}
        </div>

        {loading && uploadProgress > 0 && (
          <div className="space-y-1.5 animate-fade-in">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="amount" className="block text-sm font-medium mb-1.5">
              Amount *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
              <input
                id="amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full pl-7 pr-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
                placeholder="0.00"
              />
            </div>
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium mb-1.5">
              Date *
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            />
          </div>
        </div>

        <div>
          <label htmlFor="vendor" className="block text-sm font-medium mb-1.5">
            Vendor
            <span className="text-xs text-muted-foreground ml-1.5 font-normal inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> auto-categorizes
            </span>
          </label>
          <input
            id="vendor"
            type="text"
            value={vendor}
            onChange={(e) => { setVendor(e.target.value); setCategorySuggested(false) }}
            onBlur={handleVendorBlur}
            className="w-full px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
            placeholder="e.g. Starbucks, Uber, Amazon"
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium mb-1.5">
            Category *
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className="w-full px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
          >
            {DEFAULT_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-1.5">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleVendorBlur}
            rows={3}
            className="w-full px-3 py-2.5 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none transition-shadow"
            placeholder="What was this expense for?"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">
            <Tag className="w-3.5 h-3.5 inline mr-1" />
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary/10 text-primary rounded-lg text-xs font-medium animate-scale-in"
              >
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="hover:text-destructive">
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
              className="flex-1 px-3 py-2 bg-card border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
              placeholder="Type a tag and press Enter"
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

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Receipt
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 bg-muted text-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
