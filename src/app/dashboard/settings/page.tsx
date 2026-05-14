'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTheme } from '@/components/ThemeProvider'
import { useToast } from '@/components/Toast'
import { DEFAULT_CATEGORIES } from '@/lib/types'
import { Moon, Sun, User, Loader2, Tag, Download, Palette } from 'lucide-react'

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [passwordNew, setPasswordNew] = useState('')
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [changingPassword, setChangingPassword] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setEmail(user.email ?? '')
      setLoading(false)
    }
    loadUser()
  }, [supabase])

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordMsg(null)

    if (passwordNew.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters' })
      return
    }

    setChangingPassword(true)
    const { error } = await supabase.auth.updateUser({ password: passwordNew })

    if (error) {
      setPasswordMsg({ type: 'error', text: error.message })
    } else {
      setPasswordMsg({ type: 'success', text: 'Password updated successfully' })
      setPasswordNew('')
      toast('success', 'Password updated')
    }
    setChangingPassword(false)
  }

  const handleExportAll = async () => {
    const { data } = await supabase
      .from('receipts')
      .select('*')
      .order('date', { ascending: false })

    if (!data || data.length === 0) {
      toast('warning', 'No receipts to export')
      return
    }

    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `receiptjar-backup-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(link.href)
    toast('success', 'Data exported as JSON')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account and preferences</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold flex items-center gap-2">
          <User className="w-4 h-4" />
          Account
        </h2>
        <div>
          <label className="block text-sm font-medium mb-1.5">Email</label>
          <input
            type="email"
            value={email}
            disabled
            className="w-full px-3 py-2.5 bg-muted border border-input rounded-xl text-sm opacity-75"
          />
          <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Dark Mode</p>
            <p className="text-xs text-muted-foreground">Toggle between light and dark themes</p>
          </div>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-2 px-4 py-2 bg-muted rounded-xl text-sm font-medium hover:opacity-90 transition-all"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold flex items-center gap-2">
          <Tag className="w-4 h-4" />
          Categories
        </h2>
        <p className="text-sm text-muted-foreground">Default categories used for organizing receipts</p>
        <div className="grid grid-cols-2 gap-2">
          {DEFAULT_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-2.5 px-3 py-2 bg-muted/50 rounded-xl"
            >
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
              <span className="text-sm">{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold">Change Password</h2>
        {passwordMsg && (
          <div
            className={`p-3 text-sm rounded-xl border animate-scale-in ${
              passwordMsg.type === 'success'
                ? 'text-green-500 bg-green-500/10 border-green-500/20'
                : 'text-red-500 bg-red-500/10 border-red-500/20'
            }`}
          >
            {passwordMsg.text}
          </div>
        )}
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">New Password</label>
            <input
              type="password"
              value={passwordNew}
              onChange={(e) => setPasswordNew(e.target.value)}
              className="w-full px-3 py-2.5 bg-background border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Enter new password"
            />
          </div>
          <button
            type="submit"
            disabled={changingPassword || !passwordNew}
            className="px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {changingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Password
          </button>
        </form>
      </div>

      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h2 className="text-base font-semibold flex items-center gap-2">
          <Download className="w-4 h-4" />
          Data Export
        </h2>
        <p className="text-sm text-muted-foreground">Download a complete backup of all your receipt data</p>
        <button
          onClick={handleExportAll}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-muted text-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-all active:scale-[0.98]"
        >
          <Download className="w-4 h-4" />
          Export All Data (JSON)
        </button>
      </div>
    </div>
  )
}
