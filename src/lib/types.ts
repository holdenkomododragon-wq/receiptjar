export interface Receipt {
  id: string
  user_id: string
  file_url: string | null
  file_name: string | null
  file_type: string | null
  amount: number
  date: string
  category: string
  description: string
  vendor: string | null
  tags: string[]
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  icon: string
  color: string
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', icon: 'UtensilsCrossed', color: '#f97316' },
  { id: 'travel', name: 'Travel', icon: 'Plane', color: '#3b82f6' },
  { id: 'supplies', name: 'Office Supplies', icon: 'Package', color: '#8b5cf6' },
  { id: 'utilities', name: 'Utilities', icon: 'Zap', color: '#eab308' },
  { id: 'software', name: 'Software', icon: 'Monitor', color: '#06b6d4' },
  { id: 'equipment', name: 'Equipment', icon: 'Wrench', color: '#ec4899' },
  { id: 'transport', name: 'Transportation', icon: 'Car', color: '#10b981' },
  { id: 'entertainment', name: 'Entertainment', icon: 'Music', color: '#f43f5e' },
  { id: 'healthcare', name: 'Healthcare', icon: 'Heart', color: '#ef4444' },
  { id: 'other', name: 'Other', icon: 'MoreHorizontal', color: '#6b7280' },
]

export interface MonthlyTotal {
  month: string
  total: number
}

export interface CategoryTotal {
  category: string
  total: number
  color: string
}
