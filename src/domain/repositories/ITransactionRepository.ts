/**
 * Domain Repository Interface: ITransactionRepository
 * Define o contrato para operações de transações.
 * Implementações concretas estão na camada de dados.
 */

import { Transaction, TransactionProps } from '../entities/Transaction'

export interface TransactionFilters {
  startDate?: string
  endDate?: string
  category?: string
  tags?: string[]
  beneficiary?: string
  minAmount?: number
  maxAmount?: number
  search?: string
}

export interface ITransactionRepository {
  /**
   * Busca todas as transações do usuário
   */
  findAll(userId: string): Promise<Transaction[]>
  
  /**
   * Busca uma transação específica por ID
   */
  findById(userId: string, id: string): Promise<Transaction | null>
  
  /**
   * Cria uma nova transação
   */
  create(userId: string, data: Omit<TransactionProps, 'id'>): Promise<Transaction>
  
  /**
   * Atualiza uma transação existente
   */
  update(userId: string, id: string, data: Partial<TransactionProps>): Promise<Transaction>
  
  /**
   * Remove uma transação
   */
  delete(userId: string, id: string): Promise<void>
  
  /**
   * Busca transações com filtros aplicados
   */
  findWithFilters(userId: string, filters: TransactionFilters): Promise<Transaction[]>
  
  /**
   * Busca beneficiários únicos
   */
  getUniqueBeneficiaries(userId: string): Promise<string[]>
  
  /**
   * Busca transações recorrentes
   */
  findRecurring(userId: string): Promise<Transaction[]>
}
