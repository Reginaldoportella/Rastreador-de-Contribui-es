/**
 * Use Case: GetSettings
 * Obtém as configurações do usuário.
 */

import { Settings } from '../../entities'
import { ISettingsRepository } from '../../repositories'

export class GetSettingsUseCase {
  constructor(private readonly repository: ISettingsRepository) {}

  async execute(userId: string): Promise<Settings> {
    const settings = await this.repository.get(userId)
    return settings || Settings.createDefault()
  }
}
