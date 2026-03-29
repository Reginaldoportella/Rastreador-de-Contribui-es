// Tipos para transações
export interface Transaction {
  id: string
  date: string
  beneficiary: string
  amount: number
  memo: string
  category: string
  tags: string[]
  notes: string
  isRecurring: boolean
  recurringDay?: number | null
  receiptUrl?: string | null
}

export interface TransactionDB {
  id: string
  user_id: string
  date: string
  beneficiary: string
  amount: number
  memo: string
  category: string
  tags: string[]
  notes: string
  is_recurring: boolean
  recurring_day: number | null
  receipt_url: string | null
}

// Tipos para categorias
export interface Category {
  id: string
  name: string
  icon: string
  color: string
}

// Tipos para tags
export interface Tag {
  id: string
  name: string
  color: string
}

// Tipos para lembretes
export interface Reminder {
  id: string
  beneficiary: string
  amount: number
  frequency: 'monthly' | 'yearly' | 'weekly'
  day: number
  active: boolean
}

// Tipos para metas
export interface Goals {
  monthly: number
  yearly: number
  notifications: boolean
}

// Tipos para notificações
export interface NotificationSettings {
  goalReached: boolean
  reminderAlerts: boolean
  weeklyReport: boolean
}

// Tipos para configurações
export interface Settings {
  goals: Goals
  categories: Category[]
  tags: Tag[]
  favorites: string[]
  reminders: Reminder[]
  notifications: NotificationSettings
}

export interface SettingsDB {
  user_id: string
  goals: Goals
  categories: Category[]
  tags: Tag[]
  favorites: string[]
  reminders: Reminder[]
  notifications: NotificationSettings
}

// Tipos para validação
export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

// Tipos para usuário (do Supabase)
export interface User {
  id: string
  email?: string
  user_metadata?: {
    name?: string
    [key: string]: unknown
  }
}

export interface Session {
  user: User
  access_token: string
  refresh_token: string
}
