/**
 * Use Case: GetTransactions
 * Obtém todas as transações do usuário.
 */

import { Transaction } from '../../entities'
import { ITransactionRepository } from '../../repositories'

export class GetTransactionsUseCase {
  constructor(private readonly repository: ITransactionRepository) {}

  async execute(userId: string): Promise<Transaction[]> {
    return this.repository.findAll(userId)
  }
}
