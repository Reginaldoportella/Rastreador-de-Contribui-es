import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { 
  fetchTransactions as fetchFromSupabase,
  createTransaction as createInSupabase,
  updateTransaction as updateInSupabase,
  deleteTransaction as deleteFromSupabase
} from '@/lib/supabase'
import type { Transaction } from '@/types'

interface Filters {
  startDate: string
  endDate: string
  category: string
  tags: string[]
  beneficiary: string
  minAmount: string
  maxAmount: string
  search: string
}

interface TransactionContextType {
  transactions: Transaction[]
  receipts: Record<string, string>
  filters: Filters
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<Transaction>
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  getTransactionById: (id: string) => Transaction | undefined
  addReceipt: (transactionId: string, base64Data: string) => void
  removeReceipt: (transactionId: string) => void
  getReceipt: (transactionId: string) => string | null
  updateFilters: (newFilters: Partial<Filters>) => void
  clearFilters: () => void
  getFilteredTransactions: () => Transaction[]
  exportData: () => string
  importData: (data: string | { transactions: Transaction[]; receipts?: Record<string, string> }) => boolean
  getUniqueBeneficiaries: () => string[]
  getRecurringTransactions: () => Transaction[]
  isLoaded: boolean
  isSyncing: boolean
  syncError: string | null
  useSupabase: boolean
}

const TransactionContext = createContext<TransactionContextType | null>(null)

const STORAGE_KEY = 'contribution_tracker_transactions'
const RECEIPTS_KEY = 'contribution_tracker_receipts'

const sampleTransactions: Transaction[] = [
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
    recurringDay: 15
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
    isRecurring: false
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
    isRecurring: false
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
    isRecurring: false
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
    recurringDay: 15
  }
]

interface TransactionProviderProps {
  children: ReactNode
}

export function TransactionProvider({ children }: TransactionProviderProps) {
  const { user, isAuthenticated, isConfigured: supabaseConfigured } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [receipts, setReceipts] = useState<Record<string, string>>({})
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const [filters, setFilters] = useState<Filters>({
    startDate: '',
    endDate: '',
    category: '',
    tags: [],
    beneficiary: '',
    minAmount: '',
    maxAmount: '',
    search: ''
  })

  const useSupabase = supabaseConfigured && isAuthenticated && !!user

  useEffect(() => {
    const loadData = async () => {
      setIsLoaded(false)
      setSyncError(null)

      try {
        if (useSupabase && user) {
          setIsSyncing(true)
          const data = await fetchFromSupabase(user.id)
          setTransactions(data)
          setIsSyncing(false)
        } else {
          const stored = localStorage.getItem(STORAGE_KEY)
          const storedReceipts = localStorage.getItem(RECEIPTS_KEY)
          
          if (stored) {
            const parsed = JSON.parse(stored) as Transaction[]
            const migrated = parsed.map(t => ({
              ...t,
              category: t.category || 'other',
              tags: t.tags || [],
              notes: t.notes || '',
              isRecurring: t.isRecurring || false,
              recurringDay: t.recurringDay || null
            }))
            setTransactions(migrated)
          } else {
            setTransactions(sampleTransactions)
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleTransactions))
          }
          
          if (storedReceipts) {
            setReceipts(JSON.parse(storedReceipts))
          }
        }
      } catch (error) {
        console.error('Erro ao carregar transações:', error)
        setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          setTransactions(JSON.parse(stored))
        } else {
          setTransactions(sampleTransactions)
        }
      }
      
      setIsLoaded(true)
    }

    loadData()
  }, [useSupabase, user?.id])

  useEffect(() => {
    if (isLoaded && !useSupabase) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
      } catch (error) {
        console.error('Erro ao salvar transações:', error)
      }
    }
  }, [transactions, isLoaded, useSupabase])

  useEffect(() => {
    if (isLoaded && !useSupabase) {
      try {
        localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts))
      } catch (error) {
        console.error('Erro ao salvar recibos:', error)
      }
    }
  }, [receipts, isLoaded, useSupabase])

  const generateId = (): string => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  const addTransaction = async (transaction: Omit<Transaction, 'id'>): Promise<Transaction> => {
    const newTransaction: Transaction = {
      ...transaction,
      id: generateId(),
      amount: parseFloat(String(transaction.amount)),
      category: transaction.category || 'other',
      tags: transaction.tags || [],
      notes: transaction.notes || '',
      isRecurring: transaction.isRecurring || false,
      recurringDay: transaction.recurringDay || null
    }
    
    if (useSupabase && user) {
      try {
        setIsSyncing(true)
        const created = await createInSupabase(user.id, newTransaction)
        setTransactions(prev => [...prev, created])
        setIsSyncing(false)
        return created
      } catch (error) {
        setIsSyncing(false)
        setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
        throw error
      }
    } else {
      setTransactions(prev => [...prev, newTransaction])
      return newTransaction
    }
  }

  const updateTransaction = async (id: string, updatedData: Partial<Transaction>): Promise<void> => {
    const transaction: Transaction = {
      id,
      date: updatedData.date || '',
      beneficiary: updatedData.beneficiary || '',
      amount: parseFloat(String(updatedData.amount)),
      memo: updatedData.memo || '',
      category: updatedData.category || 'other',
      tags: updatedData.tags || [],
      notes: updatedData.notes !== undefined ? updatedData.notes : '',
      isRecurring: updatedData.isRecurring || false,
      recurringDay: updatedData.recurringDay
    }
    
    if (useSupabase && user) {
      try {
        setIsSyncing(true)
        await updateInSupabase(user.id, transaction)
        setTransactions(prev => 
          prev.map(t => t.id === id ? { ...t, ...transaction } : t)
        )
        setIsSyncing(false)
      } catch (error) {
        setIsSyncing(false)
        setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
        throw error
      }
    } else {
      setTransactions(prev => 
        prev.map(t => t.id === id ? { ...t, ...transaction } : t)
      )
    }
  }

  const deleteTransaction = async (id: string): Promise<void> => {
    if (useSupabase && user) {
      try {
        setIsSyncing(true)
        await deleteFromSupabase(user.id, id)
        setTransactions(prev => prev.filter(t => t.id !== id))
        setIsSyncing(false)
      } catch (error) {
        setIsSyncing(false)
        setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
        throw error
      }
    } else {
      setTransactions(prev => prev.filter(t => t.id !== id))
    }
    
    setReceipts(prev => {
      const updated = { ...prev }
      delete updated[id]
      return updated
    })
  }

  const getTransactionById = (id: string): Transaction | undefined => {
    return transactions.find(t => t.id === id)
  }

  const addReceipt = (transactionId: string, base64Data: string): void => {
    setReceipts(prev => ({
      ...prev,
      [transactionId]: base64Data
    }))
  }

  const removeReceipt = (transactionId: string): void => {
    setReceipts(prev => {
      const updated = { ...prev }
      delete updated[transactionId]
      return updated
    })
  }

  const getReceipt = (transactionId: string): string | null => {
    return receipts[transactionId] || null
  }

  const updateFilters = (newFilters: Partial<Filters>): void => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const clearFilters = (): void => {
    setFilters({
      startDate: '',
      endDate: '',
      category: '',
      tags: [],
      beneficiary: '',
      minAmount: '',
      maxAmount: '',
      search: ''
    })
  }

  const getFilteredTransactions = useCallback((): Transaction[] => {
    return transactions.filter(t => {
      if (filters.startDate && t.date < filters.startDate) return false
      if (filters.endDate && t.date > filters.endDate) return false
      if (filters.category && t.category !== filters.category) return false
      
      if (filters.tags.length > 0) {
        const hasTag = filters.tags.some(tag => (t.tags || []).includes(tag))
        if (!hasTag) return false
      }
      
      if (filters.beneficiary && t.beneficiary !== filters.beneficiary) return false
      
      const amount = parseFloat(String(t.amount))
      if (filters.minAmount && amount < parseFloat(filters.minAmount)) return false
      if (filters.maxAmount && amount > parseFloat(filters.maxAmount)) return false
      
      if (filters.search) {
        const search = filters.search.toLowerCase()
        const matches = 
          t.beneficiary.toLowerCase().includes(search) ||
          (t.memo || '').toLowerCase().includes(search) ||
          (t.notes || '').toLowerCase().includes(search)
        if (!matches) return false
      }
      
      return true
    })
  }, [transactions, filters])

  const exportData = (): string => {
    return JSON.stringify({
      transactions,
      receipts,
      exportDate: new Date().toISOString(),
      version: '2.0'
    }, null, 2)
  }

  const importData = (data: string | { transactions: Transaction[]; receipts?: Record<string, string> }): boolean => {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data
      
      if (parsed.transactions) {
        const migrated = parsed.transactions.map((t: Transaction) => ({
          ...t,
          category: t.category || 'other',
          tags: t.tags || [],
          notes: t.notes || '',
          isRecurring: t.isRecurring || false
        }))
        setTransactions(migrated)
      }
      
      if (parsed.receipts) {
        setReceipts(parsed.receipts)
      }
      
      return true
    } catch (error) {
      console.error('Erro ao importar dados:', error)
      return false
    }
  }

  const getUniqueBeneficiaries = useCallback((): string[] => {
    return [...new Set(transactions.map(t => t.beneficiary))].sort()
  }, [transactions])

  const getRecurringTransactions = useCallback((): Transaction[] => {
    return transactions.filter(t => t.isRecurring)
  }, [transactions])

  const value: TransactionContextType = {
    transactions,
    receipts,
    filters,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionById,
    addReceipt,
    removeReceipt,
    getReceipt,
    updateFilters,
    clearFilters,
    getFilteredTransactions,
    exportData,
    importData,
    getUniqueBeneficiaries,
    getRecurringTransactions,
    isLoaded,
    isSyncing,
    syncError,
    useSupabase
  }

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  )
}

export function useTransactions(): TransactionContextType {
  const context = useContext(TransactionContext)
  if (!context) {
    throw new Error('useTransactions deve ser usado dentro de TransactionProvider')
  }
  return context
}
