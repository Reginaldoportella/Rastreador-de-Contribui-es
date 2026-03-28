import { createClient } from '@supabase/supabase-js'

// Configuração do Supabase
// Substitua estas variáveis pelas suas credenciais do projeto Supabase
// ou configure via variáveis de ambiente (.env)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'

// Verificar se as credenciais estão configuradas
export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'YOUR_SUPABASE_URL' && 
         supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY' &&
         supabaseUrl && supabaseAnonKey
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

export async function fetchTransactions(userId) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
  
  if (error) throw error
  return data.map(transformFromDb)
}

export async function createTransaction(userId, transaction) {
  const { data, error } = await supabase
    .from('transactions')
    .insert([transformToDb(userId, transaction)])
    .select()
    .single()
  
  if (error) throw error
  return transformFromDb(data)
}

export async function updateTransaction(userId, transaction) {
  const { data, error } = await supabase
    .from('transactions')
    .update(transformToDb(userId, transaction))
    .eq('id', transaction.id)
    .eq('user_id', userId)
    .select()
    .single()
  
  if (error) throw error
  return transformFromDb(data)
}

export async function deleteTransaction(userId, transactionId) {
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', transactionId)
    .eq('user_id', userId)
  
  if (error) throw error
}

// === FUNÇÕES DE CONFIGURAÇÕES ===

export async function fetchSettings(userId) {
  const { data, error } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', userId)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error // PGRST116 = not found
  return data ? transformSettingsFromDb(data) : null
}

export async function upsertSettings(userId, settings) {
  const { data, error } = await supabase
    .from('user_settings')
    .upsert([transformSettingsToDb(userId, settings)], { 
      onConflict: 'user_id' 
    })
    .select()
    .single()
  
  if (error) throw error
  return transformSettingsFromDb(data)
}

// === FUNÇÕES DE RECIBOS ===

export async function uploadReceipt(userId, transactionId, file) {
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

export async function deleteReceipt(userId, transactionId) {
  const { data: files } = await supabase.storage
    .from('receipts')
    .list(userId, { search: transactionId })
  
  if (files && files.length > 0) {
    const filesToDelete = files.map(f => `${userId}/${f.name}`)
    await supabase.storage.from('receipts').remove(filesToDelete)
  }
}

// === TRANSFORMADORES (DB <-> App) ===

function transformToDb(userId, transaction) {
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

function transformFromDb(row) {
  return {
    id: row.id,
    date: row.date,
    beneficiary: row.beneficiary,
    amount: parseFloat(row.amount),
    memo: row.memo,
    category: row.category,
    tags: row.tags || [],
    notes: row.notes || '',
    isRecurring: row.is_recurring,
    recurringDay: row.recurring_day,
    receiptUrl: row.receipt_url
  }
}

function transformSettingsToDb(userId, settings) {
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

function transformSettingsFromDb(row) {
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
