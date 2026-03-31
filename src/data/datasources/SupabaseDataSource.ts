/**
 * Data Source: Supabase
 * Implementa acesso direto ao Supabase para transações e configurações.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { TransactionProps } from '@/domain/entities/Transaction'
import { SettingsProps, DEFAULT_SETTINGS } from '@/domain/entities/Settings'

// Interfaces para tipos do banco de dados
interface TransactionDB {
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

interface SettingsDB {
  user_id: string
  goals: SettingsProps['goals']
  categories: SettingsProps['categories']
  tags: SettingsProps['tags']
  favorites: string[]
  reminders: SettingsProps['reminders']
  notifications: SettingsProps['notifications']
}

export class SupabaseDataSource {
  private client: SupabaseClient

  constructor() {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
    
    this.client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    })
  }

  isConfigured(): boolean {
    const url = import.meta.env.VITE_SUPABASE_URL
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY
    return !!url && !!key && url !== 'YOUR_SUPABASE_URL' && key !== 'YOUR_SUPABASE_ANON_KEY'
  }

  getClient(): SupabaseClient {
    return this.client
  }

  // === TRANSAÇÕES ===

  async fetchTransactions(userId: string): Promise<TransactionProps[]> {
    const { data, error } = await this.client
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
    
    if (error) throw error
    return (data as TransactionDB[]).map(this.transformTransactionFromDb)
  }

  async fetchTransactionById(userId: string, id: string): Promise<TransactionProps | null> {
    const { data, error } = await this.client
      .from('transactions')
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single()
    
    if (error && error.code !== 'PGRST116') throw error
    return data ? this.transformTransactionFromDb(data as TransactionDB) : null
  }

  async createTransaction(userId: string, data: Omit<TransactionProps, 'id'>): Promise<TransactionProps> {
    const dbData = this.transformTransactionToDb(userId, { ...data, id: '' } as TransactionProps)
    const { id: _id, ...dbDataWithoutId } = dbData

    const { data: result, error } = await this.client
      .from('transactions')
      .insert([dbDataWithoutId])
      .select()
      .single()
    
    if (error) throw error
    return this.transformTransactionFromDb(result as TransactionDB)
  }

  async updateTransaction(userId: string, id: string, data: Partial<TransactionProps>): Promise<TransactionProps> {
    const updateData: Partial<TransactionDB> = {}
    
    if (data.date !== undefined) updateData.date = data.date
    if (data.beneficiary !== undefined) updateData.beneficiary = data.beneficiary
    if (data.amount !== undefined) updateData.amount = data.amount
    if (data.memo !== undefined) updateData.memo = data.memo
    if (data.category !== undefined) updateData.category = data.category
    if (data.tags !== undefined) updateData.tags = data.tags
    if (data.notes !== undefined) updateData.notes = data.notes
    if (data.isRecurring !== undefined) updateData.is_recurring = data.isRecurring
    if (data.recurringDay !== undefined) updateData.recurring_day = data.recurringDay
    if (data.receiptUrl !== undefined) updateData.receipt_url = data.receiptUrl

    const { data: result, error } = await this.client
      .from('transactions')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()
    
    if (error) throw error
    return this.transformTransactionFromDb(result as TransactionDB)
  }

  async deleteTransaction(userId: string, id: string): Promise<void> {
    const { error } = await this.client
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)
    
    if (error) throw error
  }

  // === CONFIGURAÇÕES ===

  async fetchSettings(userId: string): Promise<SettingsProps | null> {
    const { data, error } = await this.client
      .from('user_settings')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    if (error && error.code !== 'PGRST116') throw error
    return data ? this.transformSettingsFromDb(data as SettingsDB) : null
  }

  async upsertSettings(userId: string, settings: SettingsProps): Promise<SettingsProps> {
    const dbData = this.transformSettingsToDb(userId, settings)

    const { data, error } = await this.client
      .from('user_settings')
      .upsert([dbData], { onConflict: 'user_id' })
      .select()
      .single()
    
    if (error) throw error
    return this.transformSettingsFromDb(data as SettingsDB)
  }

  // === TRANSFORMADORES ===

  private transformTransactionToDb(userId: string, t: TransactionProps): TransactionDB {
    return {
      id: t.id,
      user_id: userId,
      date: t.date,
      beneficiary: t.beneficiary,
      amount: t.amount,
      memo: t.memo || '',
      category: t.category || 'other',
      tags: t.tags || [],
      notes: t.notes || '',
      is_recurring: t.isRecurring || false,
      recurring_day: t.recurringDay ?? null,
      receipt_url: t.receiptUrl ?? null
    }
  }

  private transformTransactionFromDb(row: TransactionDB): TransactionProps {
    return {
      id: row.id,
      date: row.date,
      beneficiary: row.beneficiary,
      amount: parseFloat(String(row.amount)),
      memo: row.memo,
      category: row.category,
      tags: row.tags || [],
      notes: row.notes || '',
      isRecurring: row.is_recurring,
      recurringDay: row.recurring_day,
      receiptUrl: row.receipt_url
    }
  }

  private transformSettingsToDb(userId: string, s: SettingsProps): SettingsDB {
    return {
      user_id: userId,
      goals: s.goals,
      categories: s.categories,
      tags: s.tags,
      favorites: s.favorites || [],
      reminders: s.reminders || [],
      notifications: s.notifications
    }
  }

  private transformSettingsFromDb(row: SettingsDB): SettingsProps {
    return {
      goals: row.goals || DEFAULT_SETTINGS.goals,
      categories: row.categories || DEFAULT_SETTINGS.categories,
      tags: row.tags || DEFAULT_SETTINGS.tags,
      favorites: row.favorites || [],
      reminders: row.reminders || [],
      notifications: row.notifications || DEFAULT_SETTINGS.notifications
    }
  }
}

// Singleton
let instance: SupabaseDataSource | null = null

export function getSupabaseDataSource(): SupabaseDataSource {
  if (!instance) {
    instance = new SupabaseDataSource()
  }
  return instance
}
