/**
 * Use Case: UpdateSettings
 * Atualiza as configurações do usuário.
 */

import { Settings, SettingsProps } from '../../entities'
import { ISettingsRepository } from '../../repositories'

export class UpdateSettingsUseCase {
  constructor(private readonly repository: ISettingsRepository) {}

  async execute(userId: string, updates: Partial<SettingsProps>): Promise<Settings> {
    const current = await this.repository.get(userId)
    const baseSettings = current || Settings.createDefault()
    
    const updatedSettings = Settings.create({
      ...baseSettings.toPlainObject(),
      ...updates
    })

    return this.repository.save(userId, updatedSettings)
  }
}
