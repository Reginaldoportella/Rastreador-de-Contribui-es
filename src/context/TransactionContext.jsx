import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { 
  isSupabaseConfigured,
  fetchTransactions as fetchFromSupabase,
  createTransaction as createInSupabase,
  updateTransaction as updateInSupabase,
  deleteTransaction as deleteFromSupabase,
  uploadReceipt as uploadToSupabase,
  deleteReceipt as deleteFromSupabase2
} from '../lib/supabase'

const TransactionContext = createContext()

// Chaves para localStorage (fallback quando Supabase não está configurado)
const STORAGE_KEY = 'contribution_tracker_transactions'
const RECEIPTS_KEY = 'contribution_tracker_receipts'

// Dados de exemplo para demonstração
const sampleTransactions = [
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
  },
  {
    id: '6',
    date: '2025-01-10',
    beneficiary: 'UNICEF',
    amount: 180.00,
    memo: 'Doação anual',
    category: 'education',
    tags: ['anual'],
    notes: '',
    isRecurring: false
  },
  {
    id: '7',
    date: '2025-06-15',
    beneficiary: 'Médicos Sem Fronteiras',
    amount: 250.00,
    memo: 'Emergência médica',
    category: 'health',
    tags: ['emergencial'],
    notes: 'Crise humanitária',
    isRecurring: false
  },
  {
    id: '8',
    date: '2025-12-25',
    beneficiary: 'Cruz Vermelha',
    amount: 500.00,
    memo: 'Doação de Natal',
    category: 'humanitarian',
    tags: ['especial'],
    notes: 'Natal solidário',
    isRecurring: false
  },
  {
    id: '9',
    date: '2024-03-10',
    beneficiary: 'WWF',
    amount: 120.00,
    memo: 'Proteção da vida selvagem',
    category: 'animals',
    tags: [],
    notes: '',
    isRecurring: false
  },
  {
    id: '10',
    date: '2024-07-20',
    beneficiary: 'UNICEF',
    amount: 300.00,
    memo: 'Educação infantil',
    category: 'education',
    tags: ['especial'],
    notes: 'Projeto escolas rurais',
    isRecurring: false
  },
  {
    id: '11',
    date: '2024-11-30',
    beneficiary: 'Greenpeace',
    amount: 200.00,
    memo: 'Campanha climática',
    category: 'environment',
    tags: [],
    notes: '',
    isRecurring: false
  }
]

export function TransactionProvider({ children }) {
  const { user, isAuthenticated, isConfigured: supabaseConfigured } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [receipts, setReceipts] = useState({}) // { transactionId: base64String ou URL }
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState(null)
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    category: '',
    tags: [],
    beneficiary: '',
    minAmount: '',
    maxAmount: '',
    search: ''
  })

  // Usar Supabase?
  const useSupabase = supabaseConfigured && isAuthenticated && user

  // Carregar transações do Supabase ou localStorage
  useEffect(() => {
    const loadData = async () => {
      setIsLoaded(false)
      setSyncError(null)

      try {
        if (useSupabase) {
          // Carregar do Supabase
          setIsSyncing(true)
          const data = await fetchFromSupabase(user.id)
          setTransactions(data)
          setIsSyncing(false)
        } else {
          // Fallback para localStorage
          const stored = localStorage.getItem(STORAGE_KEY)
          const storedReceipts = localStorage.getItem(RECEIPTS_KEY)
          
          if (stored) {
            const parsed = JSON.parse(stored)
            // Migrar dados antigos para novo formato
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
        setSyncError(error.message)
        // Fallback para localStorage em caso de erro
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

  // Salvar transações no localStorage quando mudarem (apenas se não usar Supabase)
  useEffect(() => {
    if (isLoaded && !useSupabase) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
      } catch (error) {
        console.error('Erro ao salvar transações:', error)
      }
    }
  }, [transactions, isLoaded, useSupabase])

  // Salvar recibos (localStorage - Supabase usa Storage)
  useEffect(() => {
    if (isLoaded && !useSupabase) {
      try {
        localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts))
      } catch (error) {
        console.error('Erro ao salvar recibos:', error)
      }
    }
  }, [receipts, isLoaded, useSupabase])

  // Gerar ID único (para localStorage)
  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  // Adicionar transação
  const addTransaction = async (transaction) => {
    const newTransaction = {
      ...transaction,
      id: generateId(),
      amount: parseFloat(transaction.amount),
      category: transaction.category || 'other',
      tags: transaction.tags || [],
      notes: transaction.notes || '',
      isRecurring: transaction.isRecurring || false,
      recurringDay: transaction.recurringDay || null
    }
    
    if (useSupabase) {
      try {
        setIsSyncing(true)
        const created = await createInSupabase(user.id, newTransaction)
        setTransactions(prev => [...prev, created])
        setIsSyncing(false)
        return created
      } catch (error) {
        setIsSyncing(false)
        setSyncError(error.message)
        throw error
      }
    } else {
      setTransactions(prev => [...prev, newTransaction])
      return newTransaction
    }
  }

  // Atualizar transação
  const updateTransaction = async (id, updatedData) => {
    const transaction = {
      id,
      ...updatedData,
      amount: parseFloat(updatedData.amount),
      tags: updatedData.tags || [],
      notes: updatedData.notes !== undefined ? updatedData.notes : ''
    }
    
    if (useSupabase) {
      try {
        setIsSyncing(true)
        await updateInSupabase(user.id, transaction)
        setTransactions(prev => 
          prev.map(t => t.id === id ? { ...t, ...transaction } : t)
        )
        setIsSyncing(false)
      } catch (error) {
        setIsSyncing(false)
        setSyncError(error.message)
        throw error
      }
    } else {
      setTransactions(prev => 
        prev.map(t => 
          t.id === id 
            ? { ...t, ...transaction }
            : t
        )
      )
    }
  }

  // Excluir transação
  const deleteTransaction = async (id) => {
    if (useSupabase) {
      try {
        setIsSyncing(true)
        await deleteFromSupabase(user.id, id)
        setTransactions(prev => prev.filter(t => t.id !== id))
        setIsSyncing(false)
      } catch (error) {
        setIsSyncing(false)
        setSyncError(error.message)
        throw error
      }
    } else {
      setTransactions(prev => prev.filter(t => t.id !== id))
    }
    
    // Remover recibo associado
    setReceipts(prev => {
      const updated = { ...prev }
      delete updated[id]
      return updated
    })
  }

  // Obter transação por ID
  const getTransactionById = (id) => {
    return transactions.find(t => t.id === id)
  }

  // === RECIBOS ===
  const addReceipt = (transactionId, base64Data) => {
    setReceipts(prev => ({
      ...prev,
      [transactionId]: base64Data
    }))
  }

  const removeReceipt = (transactionId) => {
    setReceipts(prev => {
      const updated = { ...prev }
      delete updated[transactionId]
      return updated
    })
  }

  const getReceipt = (transactionId) => {
    return receipts[transactionId] || null
  }

  // === FILTROS ===
  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }

  const clearFilters = () => {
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

  // Transações filtradas
  const getFilteredTransactions = useCallback(() => {
    return transactions.filter(t => {
      // Filtro por data
      if (filters.startDate && t.date < filters.startDate) return false
      if (filters.endDate && t.date > filters.endDate) return false
      
      // Filtro por categoria
      if (filters.category && t.category !== filters.category) return false
      
      // Filtro por tags
      if (filters.tags.length > 0) {
        const hasTag = filters.tags.some(tag => (t.tags || []).includes(tag))
        if (!hasTag) return false
      }
      
      // Filtro por beneficiário
      if (filters.beneficiary && t.beneficiary !== filters.beneficiary) return false
      
      // Filtro por valor
      const amount = parseFloat(t.amount)
      if (filters.minAmount && amount < parseFloat(filters.minAmount)) return false
      if (filters.maxAmount && amount > parseFloat(filters.maxAmount)) return false
      
      // Filtro por busca (beneficiário, memo, notes)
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

  // === IMPORTAR/EXPORTAR ===
  const exportData = () => {
    return JSON.stringify({
      transactions,
      receipts,
      exportDate: new Date().toISOString(),
      version: '2.0'
    }, null, 2)
  }

  const importData = (data) => {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data
      
      if (parsed.transactions) {
        // Migrar dados para novo formato
        const migrated = parsed.transactions.map(t => ({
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

  // Obter beneficiários únicos
  const getUniqueBeneficiaries = useCallback(() => {
    return [...new Set(transactions.map(t => t.beneficiary))].sort()
  }, [transactions])

  // Obter transações recorrentes
  const getRecurringTransactions = useCallback(() => {
    return transactions.filter(t => t.isRecurring)
  }, [transactions])

  const value = {
    transactions,
    receipts,
    filters,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionById,
    // Recibos
    addReceipt,
    removeReceipt,
    getReceipt,
    // Filtros
    updateFilters,
    clearFilters,
    getFilteredTransactions,
    // Import/Export
    exportData,
    importData,
    // Utilitários
    getUniqueBeneficiaries,
    getRecurringTransactions,
    isLoaded,
    // Supabase sync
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

export function useTransactions() {
  const context = useContext(TransactionContext)
  if (!context) {
    throw new Error('useTransactions deve ser usado dentro de TransactionProvider')
  }
  return context
}
