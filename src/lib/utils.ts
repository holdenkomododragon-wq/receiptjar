import { DEFAULT_CATEGORIES } from './types'

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function getCategoryInfo(categoryId: string) {
  return DEFAULT_CATEGORIES.find((c) => c.id === categoryId) ?? DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1]
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
