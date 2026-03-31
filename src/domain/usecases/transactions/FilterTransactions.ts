/**
 * Use Case: FilterTransactions
 * Filtra transações com base em critérios específicos.
 */

import { Transaction } from '../../entities'
import { ITransactionRepository, TransactionFilters } from '../../repositories'

export interface FilterTransactionsOutput {
  transactions: Transaction[]
  total: number
}

export class FilterTransactionsUseCase {
  constructor(private readonly repository: ITransactionRepository) {}

  async execute(userId: string, filters: TransactionFilters): Promise<FilterTransactionsOutput> {
    const transactions = await this.repository.findWithFilters(userId, filters)
    
    return {
      transactions,
      total: transactions.length
    }
  }
}
