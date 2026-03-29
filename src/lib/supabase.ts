import { createClient } from '@supabase/supabase-js'
import type { Transaction, TransactionDB, Settings, SettingsDB } from '@/types'

// Configuração do Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'

// Verificar se as credenciais estão configuradas
export const isSupabaseConfigured = (): boolean => {
  return supabaseUrl !== 'YOUR_SUPABASE_URL' && 
         supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY' &&
         !!supabaseUrl && !!supabaseAnonKey
}

// Criar cliente Supabase
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// === FUNÇÕES DE TRANSAÇÕES ===

export async function fetchTransactions(userId: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
  
  if (error) throw error
  return (data as TransactionDB[]).map(transformFromDb)
}

export async function createTransaction(userId: string, transaction: Omit<Transaction, 'id'> & { id?: string }): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .insert([transformToDb(userId, transaction as Transaction)])
    .select()
    .single()
  
  if (error) throw error
  return transformFromDb(data as TransactionDB)
}

export async function updateTransaction(userId: string, transaction: Transaction): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .update(transformToDb(userId, transaction))
    .eq('id', transaction.id)
    .eq('user_id', userId)
    .select()
    .single()
  
  if (error) throw error
  return transformFromDb(data as TransactionDB)
}

export async function deleteTransaction(userId: string, transactionId: string): Promise<void> {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', transactionId)
    .eq('user_id', userId)
  
  if (error) throw error
}

// === FUNÇÕES DE CONFIGURAÇÕES ===

export async function fetchSettings(userId: string): Promise<Settings | null> {
  const { data, error } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error // PGRST116 = not found
  return data ? transformSettingsFromDb(data as SettingsDB) : null
}

export async function upsertSettings(userId: string, settings: Settings): Promise<Settings> {
  const { data, error } = await supabase
    .from('user_settings')
    .upsert([transformSettingsToDb(userId, settings)], { 
      onConflict: 'user_id' 
    })
    .select()
    .single()
  
  if (error) throw error
  return transformSettingsFromDb(data as SettingsDB)
}

// === FUNÇÕES DE RECIBOS ===

export async function uploadReceipt(userId: string, transactionId: string, file: File): Promise<string> {
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}/${transactionId}.${fileExt}`
  
  const { error: uploadError } = await supabase.storage
    .from('receipts')
    .upload(fileName, file, { upsert: true })
  
  if (uploadError) throw uploadError
  
  const { data } = supabase.storage
    .from('receipts')
    .getPublicUrl(fileName)
  
  return data.publicUrl
}

export async function deleteReceipt(userId: string, transactionId: string): Promise<void> {
  const { data: files } = await supabase.storage
    .from('receipts')
    .list(userId, { search: transactionId })
  
  if (files && files.length > 0) {
    const filesToDelete = files.map(f => `${userId}/${f.name}`)
    await supabase.storage.from('receipts').remove(filesToDelete)
  }
}

// === TRANSFORMADORES (DB <-> App) ===

function transformToDb(userId: string, transaction: Transaction): TransactionDB {
  return {
    id: transaction.id,
    user_id: userId,
    date: transaction.date,
    beneficiary: transaction.beneficiary,
    amount: transaction.amount,
    memo: transaction.memo || '',
    category: transaction.category || 'other',
    tags: transaction.tags || [],
    notes: transaction.notes || '',
    is_recurring: transaction.isRecurring || false,
    recurring_day: transaction.recurringDay || null,
    receipt_url: transaction.receiptUrl || null
  }
}

function transformFromDb(row: TransactionDB): Transaction {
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

function transformSettingsToDb(userId: string, settings: Settings): SettingsDB {
  return {
    user_id: userId,
    goals: settings.goals,
    categories: settings.categories,
    tags: settings.tags,
    favorites: settings.favorites || [],
    reminders: settings.reminders || [],
    notifications: settings.notifications
  }
}

function transformSettingsFromDb(row: SettingsDB): Settings {
  return {
    goals: row.goals,
    categories: row.categories,
    tags: row.tags,
    favorites: row.favorites || [],
    reminders: row.reminders || [],
    notifications: row.notifications
  }
}

export default supabase
