/**
 * Use Case: ExportTransactions
 * Exporta transações em formato JSON.
 */

import { Transaction } from '../../entities'
import { ITransactionRepository } from '../../repositories'

export interface ExportData {
  transactions: ReturnType<Transaction['toPlainObject']>[]
  exportDate: string
  version: string
}

export class ExportTransactionsUseCase {
  constructor(private readonly repository: ITransactionRepository) {}

  async execute(userId: string): Promise<string> {
    const transactions = await this.repository.findAll(userId)
    
    const exportData: ExportData = {
      transactions: transactions.map(t => t.toPlainObject()),
      exportDate: new Date().toISOString(),
      version: '2.0'
    }

    return JSON.stringify(exportData, null, 2)
  }
}
