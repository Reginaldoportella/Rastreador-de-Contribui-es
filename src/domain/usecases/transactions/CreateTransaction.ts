/**
 * Use Case: CreateTransaction
 * Cria uma nova transação para o usuário.
 */

import { Transaction } from '../../entities'
import { ITransactionRepository } from '../../repositories'

export interface CreateTransactionInput {
  date: string
  beneficiary: string
  amount: number
  memo: string
  category: string
  tags: string[]
  notes: string
  isRecurring: boolean
  recurringDay?: number | null
  receiptUrl?: string | null
}

export interface CreateTransactionOutput {
  transaction: Transaction
}

export class CreateTransactionUseCase {
  constructor(private readonly repository: ITransactionRepository) {}

  async execute(userId: string, input: CreateTransactionInput): Promise<CreateTransactionOutput> {
    // Validações de domínio
    if (!input.beneficiary || input.beneficiary.trim() === '') {
      throw new Error('Beneficiário é obrigatório')
    }

    if (!input.date) {
      throw new Error('Data é obrigatória')
    }

    if (input.amount <= 0) {
      throw new Error('Valor deve ser maior que zero')
    }

    const transaction = await this.repository.create(userId, {
      date: input.date,
      beneficiary: input.beneficiary.trim(),
      amount: parseFloat(String(input.amount)),
      memo: input.memo || '',
      category: input.category || 'other',
      tags: input.tags || [],
      notes: input.notes || '',
      isRecurring: input.isRecurring || false,
      recurringDay: input.recurringDay ?? null,
      receiptUrl: input.receiptUrl ?? null
    })

    return { transaction }
  }
}
