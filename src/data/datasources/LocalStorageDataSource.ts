/**
 * Data Source: LocalStorage
 * Implementa acesso ao localStorage para transações e configurações.
 * Usado como fallback quando Supabase não está configurado.
 */

import { TransactionProps } from '@/domain/entities/Transaction'
import { SettingsProps, DEFAULT_SETTINGS } from '@/domain/entities/Settings'

const TRANSACTIONS_KEY = 'contribution_tracker_transactions'
const SETTINGS_KEY = 'contribution_tracker_settings'
const RECEIPTS_KEY = 'contribution_tracker_receipts'

// Dados de exemplo para novos usuários
const SAMPLE_TRANSACTIONS: TransactionProps[] = [
  {
    id: '1',
    date: '2026-01-15',
    beneficiary: 'Cruz Vermelha',
    amount: 150.00,
    memo: 'Doação mensal',
    category: 'humanitarian',
    tags: ['mensal'],
    notes: '',
    isRecurring: true,
    recurringDay: 15,
    receiptUrl: null
  },
  {
    id: '2',
    date: '2026-02-10',
    beneficiary: 'UNICEF',
    amount: 200.00,
    memo: 'Campanha de vacinação',
    category: 'education',
    tags: ['especial'],
    notes: 'Campanha de inverno 2026',
    isRecurring: false,
    recurringDay: null,
    receiptUrl: null
  },
  {
    id: '3',
    date: '2026-02-28',
    beneficiary: 'Médicos Sem Fronteiras',
    amount: 100.00,
    memo: 'Apoio humanitário',
    category: 'health',
    tags: ['emergencial'],
    notes: '',
    isRecurring: false,
    recurringDay: null,
    receiptUrl: null
  },
  {
    id: '4',
    date: '2026-03-05',
    beneficiary: 'Greenpeace',
    amount: 75.50,
    memo: 'Preservação ambiental',
    category: 'environment',
    tags: [],
    notes: '',
    isRecurring: false,
    recurringDay: null,
    receiptUrl: null
  },
  {
    id: '5',
    date: '2026-03-20',
    beneficiary: 'Cruz Vermelha',
    amount: 150.00,
    memo: 'Doação mensal',
    category: 'humanitarian',
    tags: ['mensal'],
    notes: '',
    isRecurring: true,
    recurringDay: 15,
    receiptUrl: null
  }
]

export class LocalStorageDataSource {
  // === TRANSAÇÕES ===

  fetchTransactions(): TransactionProps[] {
    try {
      const stored = localStorage.getItem(TRANSACTIONS_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as TransactionProps[]
        return this.migrateTransactions(parsed)
      }
      // Retorna dados de exemplo para novos usuários
      this.saveTransactions(SAMPLE_TRANSACTIONS)
      return SAMPLE_TRANSACTIONS
    } catch (error) {
      console.error('Erro ao carregar transações do localStorage:', error)
      return SAMPLE_TRANSACTIONS
    }
  }

  findTransactionById(id: string): TransactionProps | null {
    const transactions = this.fetchTransactions()
    return transactions.find(t => t.id === id) || null
  }

  saveTransactions(transactions: TransactionProps[]): void {
    try {
      localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions))
    } catch (error) {
      console.error('Erro ao salvar transações no localStorage:', error)
    }
  }

  createTransaction(data: Omit<TransactionProps, 'id'>): TransactionProps {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    const transaction: TransactionProps = {
      ...data,
      id,
      category: data.category || 'other',
      tags: data.tags || [],
      notes: data.notes || '',
      isRecurring: data.isRecurring || false,
      recurringDay: data.recurringDay ?? null,
      receiptUrl: data.receiptUrl ?? null
    }

    const transactions = this.fetchTransactions()
    transactions.push(transaction)
    this.saveTransactions(transactions)
    
    return transaction
  }

  updateTransaction(id: string, data: Partial<TransactionProps>): TransactionProps {
    const transactions = this.fetchTransactions()
    const index = transactions.findIndex(t => t.id === id)
    
    if (index === -1) {
      throw new Error('Transação não encontrada')
    }

    const updated: TransactionProps = {
      ...transactions[index],
      ...data,
      id // Garante que o ID não seja alterado
    }

    transactions[index] = updated
    this.saveTransactions(transactions)
    
    return updated
  }

  deleteTransaction(id: string): void {
    const transactions = this.fetchTransactions()
    const filtered = transactions.filter(t => t.id !== id)
    this.saveTransactions(filtered)
    
    // Remove recibo associado
    this.removeReceipt(id)
  }

  // === CONFIGURAÇÕES ===

  fetchSettings(): SettingsProps {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<SettingsProps>
        return { ...DEFAULT_SETTINGS, ...parsed }
      }
      return DEFAULT_SETTINGS
    } catch (error) {
      console.error('Erro ao carregar configurações do localStorage:', error)
      return DEFAULT_SETTINGS
    }
  }

  saveSettings(settings: SettingsProps): SettingsProps {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
      return settings
    } catch (error) {
      console.error('Erro ao salvar configurações no localStorage:', error)
      return settings
    }
  }

  // === RECIBOS ===

  fetchReceipts(): Record<string, string> {
    try {
      const stored = localStorage.getItem(RECEIPTS_KEY)
      return stored ? JSON.parse(stored) : {}
    } catch (error) {
      return {}
    }
  }

  saveReceipt(transactionId: string, base64Data: string): void {
    const receipts = this.fetchReceipts()
    receipts[transactionId] = base64Data
    localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts))
  }

  removeReceipt(transactionId: string): void {
    const receipts = this.fetchReceipts()
    delete receipts[transactionId]
    localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts))
  }

  getReceipt(transactionId: string): string | null {
    const receipts = this.fetchReceipts()
    return receipts[transactionId] || null
  }

  // === MIGRAÇÃO ===

  private migrateTransactions(transactions: TransactionProps[]): TransactionProps[] {
    return transactions.map(t => ({
      ...t,
      category: t.category || 'other',
      tags: t.tags || [],
      notes: t.notes || '',
      isRecurring: t.isRecurring || false,
      recurringDay: t.recurringDay ?? null,
      receiptUrl: t.receiptUrl ?? null
    }))
  }
}

// Singleton
let instance: LocalStorageDataSource | null = null

export function getLocalStorageDataSource(): LocalStorageDataSource {
  if (!instance) {
    instance = new LocalStorageDataSource()
  }
  return instance
}
