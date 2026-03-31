/**
 * Repository Implementation: TransactionRepository
 * Implementa ITransactionRepository usando data sources.
 * Faz a ponte entre o domínio e as fontes de dados.
 */

import { Transaction, TransactionProps } from '@/domain/entities'
import { ITransactionRepository, TransactionFilters } from '@/domain/repositories'
import { SupabaseDataSource } from '../datasources/SupabaseDataSource'
import { LocalStorageDataSource } from '../datasources/LocalStorageDataSource'

export class TransactionRepositoryImpl implements ITransactionRepository {
  constructor(
    private supabaseDataSource: SupabaseDataSource,
    private localStorageDataSource: LocalStorageDataSource,
    private useSupabase: boolean = false
  ) {}

  setUseSupabase(value: boolean): void {
    this.useSupabase = value
  }

  async findAll(userId: string): Promise<Transaction[]> {
    let data: TransactionProps[]

    if (this.useSupabase) {
      data = await this.supabaseDataSource.fetchTransactions(userId)
    } else {
      data = this.localStorageDataSource.fetchTransactions()
    }

    return data.map(props => Transaction.create(props))
  }

  async findById(userId: string, id: string): Promise<Transaction | null> {
    let data: TransactionProps | null

    if (this.useSupabase) {
      data = await this.supabaseDataSource.fetchTransactionById(userId, id)
    } else {
      data = this.localStorageDataSource.findTransactionById(id)
    }

    return data ? Transaction.create(data) : null
  }

  async create(userId: string, data: Omit<TransactionProps, 'id'>): Promise<Transaction> {
    let props: TransactionProps

    if (this.useSupabase) {
      props = await this.supabaseDataSource.createTransaction(userId, data)
    } else {
      props = this.localStorageDataSource.createTransaction(data)
    }

    return Transaction.create(props)
  }

  async update(userId: string, id: string, data: Partial<TransactionProps>): Promise<Transaction> {
    let props: TransactionProps

    if (this.useSupabase) {
      props = await this.supabaseDataSource.updateTransaction(userId, id, data)
    } else {
      props = this.localStorageDataSource.updateTransaction(id, data)
    }

    return Transaction.create(props)
  }

  async delete(userId: string, id: string): Promise<void> {
    if (this.useSupabase) {
      await this.supabaseDataSource.deleteTransaction(userId, id)
    } else {
      this.localStorageDataSource.deleteTransaction(id)
    }
  }

  async findWithFilters(userId: string, filters: TransactionFilters): Promise<Transaction[]> {
    const all = await this.findAll(userId)
    
    return all.filter(transaction => {
      // Filtro por data
      if (!transaction.isInDateRange(filters.startDate, filters.endDate)) {
        return false
      }

      // Filtro por categoria
      if (filters.category && !transaction.hasCategory(filters.category)) {
        return false
      }

      // Filtro por tags
      if (filters.tags && filters.tags.length > 0 && !transaction.hasAnyTag(filters.tags)) {
        return false
      }

      // Filtro por beneficiário
      if (filters.beneficiary && transaction.beneficiary !== filters.beneficiary) {
        return false
      }

      // Filtro por valor
      if (!transaction.isAmountInRange(filters.minAmount, filters.maxAmount)) {
        return false
      }

      // Filtro por busca textual
      if (filters.search && !transaction.matchesSearch(filters.search)) {
        return false
      }

      return true
    })
  }

  async getUniqueBeneficiaries(userId: string): Promise<string[]> {
    const all = await this.findAll(userId)
    const beneficiaries = new Set(all.map(t => t.beneficiary))
    return Array.from(beneficiaries).sort()
  }

  async findRecurring(userId: string): Promise<Transaction[]> {
    const all = await this.findAll(userId)
    return all.filter(t => t.isRecurring)
  }
}
