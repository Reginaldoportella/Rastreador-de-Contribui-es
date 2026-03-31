/**
 * Use Case: DeleteTransaction
 * Remove uma transação do usuário.
 */

import { ITransactionRepository } from '../../repositories'

export class DeleteTransactionUseCase {
  constructor(private readonly repository: ITransactionRepository) {}

  async execute(userId: string, transactionId: string): Promise<void> {
    const existing = await this.repository.findById(userId, transactionId)
    
    if (!existing) {
      throw new Error('Transação não encontrada')
    }

    await this.repository.delete(userId, transactionId)
  }
}
