/**
 * Dependency Injection Container
 * Gerencia instâncias de repositórios e use cases.
 */

import { createContext, useContext, ReactNode, useMemo } from 'react'

// Data Sources
import { 
  SupabaseDataSource, 
  LocalStorageDataSource,
  getSupabaseDataSource,
  getLocalStorageDataSource 
} from '@/data/datasources'

// Repositories
import { TransactionRepositoryImpl, SettingsRepositoryImpl } from '@/data/repositories'

// Use Cases
import {
  GetTransactionsUseCase,
  CreateTransactionUseCase,
  UpdateTransactionUseCase,
  DeleteTransactionUseCase,
  FilterTransactionsUseCase,
  CalculateStatisticsUseCase,
  ExportTransactionsUseCase,
  GetSettingsUseCase,
  UpdateSettingsUseCase,
  ResetSettingsUseCase
} from '@/domain/usecases'

export interface DIContainer {
  // Data Sources
  supabaseDataSource: SupabaseDataSource
  localStorageDataSource: LocalStorageDataSource
  
  // Repositories
  transactionRepository: TransactionRepositoryImpl
  settingsRepository: SettingsRepositoryImpl
  
  // Transaction Use Cases
  getTransactions: GetTransactionsUseCase
  createTransaction: CreateTransactionUseCase
  updateTransaction: UpdateTransactionUseCase
  deleteTransaction: DeleteTransactionUseCase
  filterTransactions: FilterTransactionsUseCase
  calculateStatistics: CalculateStatisticsUseCase
  exportTransactions: ExportTransactionsUseCase
  
  // Settings Use Cases
  getSettings: GetSettingsUseCase
  updateSettings: UpdateSettingsUseCase
  resetSettings: ResetSettingsUseCase
  
  // Helpers
  setUseSupabase: (value: boolean) => void
}

function createContainer(): DIContainer {
  // Data Sources (Singletons)
  const supabaseDataSource = getSupabaseDataSource()
  const localStorageDataSource = getLocalStorageDataSource()
  
  // Repositories
  const transactionRepository = new TransactionRepositoryImpl(
    supabaseDataSource,
    localStorageDataSource
  )
  
  const settingsRepository = new SettingsRepositoryImpl(
    supabaseDataSource,
    localStorageDataSource
  )
  
  // Transaction Use Cases
  const getTransactions = new GetTransactionsUseCase(transactionRepository)
  const createTransaction = new CreateTransactionUseCase(transactionRepository)
  const updateTransaction = new UpdateTransactionUseCase(transactionRepository)
  const deleteTransaction = new DeleteTransactionUseCase(transactionRepository)
  const filterTransactions = new FilterTransactionsUseCase(transactionRepository)
  const calculateStatistics = new CalculateStatisticsUseCase(transactionRepository)
  const exportTransactions = new ExportTransactionsUseCase(transactionRepository)
  
  // Settings Use Cases
  const getSettings = new GetSettingsUseCase(settingsRepository)
  const updateSettings = new UpdateSettingsUseCase(settingsRepository)
  const resetSettings = new ResetSettingsUseCase(settingsRepository)
  
  // Helper para alternar entre Supabase e LocalStorage
  const setUseSupabase = (value: boolean) => {
    transactionRepository.setUseSupabase(value)
    settingsRepository.setUseSupabase(value)
  }
  
  return {
    supabaseDataSource,
    localStorageDataSource,
    transactionRepository,
    settingsRepository,
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    filterTransactions,
    calculateStatistics,
    exportTransactions,
    getSettings,
    updateSettings,
    resetSettings,
    setUseSupabase
  }
}

// Singleton do container
let containerInstance: DIContainer | null = null

export function getContainer(): DIContainer {
  if (!containerInstance) {
    containerInstance = createContainer()
  }
  return containerInstance
}

// Context para React
const DIContext = createContext<DIContainer | null>(null)

interface DIProviderProps {
  children: ReactNode
}

export function DIProvider({ children }: DIProviderProps) {
  const container = useMemo(() => getContainer(), [])
  
  return (
    <DIContext.Provider value={container}>
      {children}
    </DIContext.Provider>
  )
}

export function useDI(): DIContainer {
  const context = useContext(DIContext)
  if (!context) {
    throw new Error('useDI deve ser usado dentro de um DIProvider')
  }
  return context
}
