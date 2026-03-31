/**
 * Use Case: UpdateTransaction
 * Atualiza uma transação existente.
 */

import { Transaction, TransactionProps } from '../../entities'
import { ITransactionRepository } from '../../repositories'

export interface UpdateTransactionInput {
  id: string
  date?: string
  beneficiary?: string
  amount?: number
  memo?: string
  category?: string
  tags?: string[]
  notes?: string
  isRecurring?: boolean
  recurringDay?: number | null
  receiptUrl?: string | null
}

export interface UpdateTransactionOutput {
  transaction: Transaction
}

export class UpdateTransactionUseCase {
  constructor(private readonly repository: ITransactionRepository) {}

  async execute(userId: string, input: UpdateTransactionInput): Promise<UpdateTransactionOutput> {
    const existing = await this.repository.findById(userId, input.id)
    
    if (!existing) {
      throw new Error('Transação não encontrada')
    }

    // Validações de domínio
    if (input.beneficiary !== undefined && input.beneficiary.trim() === '') {
      throw new Error('Beneficiário é obrigatório')
    }

    if (input.amount !== undefined && input.amount <= 0) {
      throw new Error('Valor deve ser maior que zero')
    }

    const updateData: Partial<TransactionProps> = {}

    if (input.date !== undefined) updateData.date = input.date
    if (input.beneficiary !== undefined) updateData.beneficiary = input.beneficiary.trim()
    if (input.amount !== undefined) updateData.amount = parseFloat(String(input.amount))
    if (input.memo !== undefined) updateData.memo = input.memo
    if (input.category !== undefined) updateData.category = input.category
    if (input.tags !== undefined) updateData.tags = input.tags
    if (input.notes !== undefined) updateData.notes = input.notes
    if (input.isRecurring !== undefined) updateData.isRecurring = input.isRecurring
    if (input.recurringDay !== undefined) updateData.recurringDay = input.recurringDay
    if (input.receiptUrl !== undefined) updateData.receiptUrl = input.receiptUrl

    const transaction = await this.repository.update(userId, input.id, updateData)

    return { transaction }
  }
}
