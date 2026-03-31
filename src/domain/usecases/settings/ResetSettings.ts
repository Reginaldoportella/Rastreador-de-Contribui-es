/**
 * Use Case: ResetSettings
 * Reseta as configurações do usuário para os valores padrão.
 */

import { Settings } from '../../entities'
import { ISettingsRepository } from '../../repositories'

export class ResetSettingsUseCase {
  constructor(private readonly repository: ISettingsRepository) {}

  async execute(userId: string): Promise<Settings> {
    return this.repository.reset(userId)
  }
}
