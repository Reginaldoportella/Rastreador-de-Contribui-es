/**
 * Presentation Hook: useTransactionsClean
 * Hook para gerenciar transações usando Clean Architecture.
 */

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useDI } from '@/di'
import { useAuth } from '@/context/AuthContext'
import { Transaction, TransactionProps } from '@/domain/entities'
// TransactionFilters from domain is used internally by the repository
import { StatisticsOutput } from '@/domain/usecases'

export interface Filters {
  startDate: string
  endDate: string
  category: string
  tags: string[]
  beneficiary: string
  minAmount: string
  maxAmount: string
  search: string
}

const emptyFilters: Filters = {
  startDate: '',
  endDate: '',
  category: '',
  tags: [],
  beneficiary: '',
  minAmount: '',
  maxAmount: '',
  search: ''
}

export function useTransactionsClean() {
  const di = useDI()
  const { user, isAuthenticated, isConfigured: supabaseConfigured } = useAuth()
  
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)
  const [statistics, setStatistics] = useState<StatisticsOutput | null>(null)

  const useSupabase = supabaseConfigured && isAuthenticated && !!user
  const userId = user?.id || 'local'

  // Configura o repositório para usar Supabase ou localStorage
  useEffect(() => {
    di.setUseSupabase(useSupabase)
  }, [useSupabase, di])

  // Carrega transações
  useEffect(() => {
    const loadData = async () => {
      setIsLoaded(false)
      setSyncError(null)

      try {
        setIsSyncing(true)
        const data = await di.getTransactions.execute(userId)
        setTransactions(data)
        
        // Calcula estatísticas
        const stats = await di.calculateStatistics.execute(userId)
        setStatistics(stats)
      } catch (error) {
        console.error('Erro ao carregar transações:', error)
        setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
      } finally {
        setIsSyncing(false)
        setIsLoaded(true)
      }
    }

    loadData()
  }, [userId, useSupabase, di])

  // Adiciona transação
  const addTransaction = useCallback(async (
    data: Omit<TransactionProps, 'id'>
  ): Promise<Transaction> => {
    setIsSyncing(true)
    setSyncError(null)

    try {
      const result = await di.createTransaction.execute(userId, data)
      setTransactions(prev => [...prev, result.transaction])
      
      // Atualiza estatísticas
      const stats = await di.calculateStatistics.execute(userId)
      setStatistics(stats)
      
      return result.transaction
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido'
      setSyncError(message)
      throw error
    } finally {
      setIsSyncing(false)
    }
  }, [userId, di])

  // Atualiza transação
  const updateTransaction = useCallback(async (
    id: string, 
    data: Partial<TransactionProps>
  ): Promise<void> => {
    setIsSyncing(true)
    setSyncError(null)

    try {
      const result = await di.updateTransaction.execute(userId, { id, ...data })
      setTransactions(prev => 
        prev.map(t => t.id === id ? result.transaction : t)
      )
      
      // Atualiza estatísticas
      const stats = await di.calculateStatistics.execute(userId)
      setStatistics(stats)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido'
      setSyncError(message)
      throw error
    } finally {
      setIsSyncing(false)
    }
  }, [userId, di])

  // Remove transação
  const deleteTransaction = useCallback(async (id: string): Promise<void> => {
    setIsSyncing(true)
    setSyncError(null)

    try {
      await di.deleteTransaction.execute(userId, id)
      setTransactions(prev => prev.filter(t => t.id !== id))
      
      // Atualiza estatísticas
      const stats = await di.calculateStatistics.execute(userId)
      setStatistics(stats)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro desconhecido'
      setSyncError(message)
      throw error
    } finally {
      setIsSyncing(false)
    }
  }, [userId, di])

  // Busca transação por ID
  const getTransactionById = useCallback((id: string): Transaction | undefined => {
    return transactions.find(t => t.id === id)
  }, [transactions])

  // Atualiza filtros
  const updateFilters = useCallback((newFilters: Partial<Filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  // Limpa filtros
  const clearFilters = useCallback(() => {
    setFilters(emptyFilters)
  }, [])

  // Transações filtradas
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (!t.isInDateRange(filters.startDate || undefined, filters.endDate || undefined)) {
        return false
      }
      if (filters.category && !t.hasCategory(filters.category)) {
        return false
      }
      if (filters.tags.length > 0 && !t.hasAnyTag(filters.tags)) {
        return false
      }
      if (filters.beneficiary && t.beneficiary !== filters.beneficiary) {
        return false
      }
      const minAmount = filters.minAmount ? parseFloat(filters.minAmount) : undefined
      const maxAmount = filters.maxAmount ? parseFloat(filters.maxAmount) : undefined
      if (!t.isAmountInRange(minAmount, maxAmount)) {
        return false
      }
      if (filters.search && !t.matchesSearch(filters.search)) {
        return false
      }
      return true
    })
  }, [transactions, filters])

  // Beneficiários únicos
  const uniqueBeneficiaries = useMemo(() => {
    const set = new Set(transactions.map(t => t.beneficiary))
    return Array.from(set).sort()
  }, [transactions])

  // Transações recorrentes
  const recurringTransactions = useMemo(() => {
    return transactions.filter(t => t.isRecurring)
  }, [transactions])

  // Exporta dados
  const exportData = useCallback(async (): Promise<string> => {
    return di.exportTransactions.execute(userId)
  }, [userId, di])

  // Importa dados
  const importData = useCallback(async (
    data: string | { transactions: TransactionProps[] }
  ): Promise<boolean> => {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data
      
      if (parsed.transactions && Array.isArray(parsed.transactions)) {
        for (const t of parsed.transactions) {
          await di.createTransaction.execute(userId, t)
        }
        
        // Recarrega transações
        const fresh = await di.getTransactions.execute(userId)
        setTransactions(fresh)
        
        // Atualiza estatísticas
        const stats = await di.calculateStatistics.execute(userId)
        setStatistics(stats)
        
        return true
      }
      return false
    } catch (error) {
      console.error('Erro ao importar dados:', error)
      return false
    }
  }, [userId, di])

  return {
    // Estado
    transactions,
    filteredTransactions,
    filters,
    isLoaded,
    isSyncing,
    syncError,
    useSupabase,
    statistics,
    
    // Ações
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionById,
    updateFilters,
    clearFilters,
    exportData,
    importData,
    
    // Computed
    uniqueBeneficiaries,
    recurringTransactions
  }
}
