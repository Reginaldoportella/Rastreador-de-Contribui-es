/**
 * Repository Implementation: SettingsRepository
 * Implementa ISettingsRepository usando data sources.
 */

import { Settings } from '@/domain/entities'
import { ISettingsRepository } from '@/domain/repositories'
import { SupabaseDataSource } from '../datasources/SupabaseDataSource'
import { LocalStorageDataSource } from '../datasources/LocalStorageDataSource'

export class SettingsRepositoryImpl implements ISettingsRepository {
  constructor(
    private supabaseDataSource: SupabaseDataSource,
    private localStorageDataSource: LocalStorageDataSource,
    private useSupabase: boolean = false
  ) {}

  setUseSupabase(value: boolean): void {
    this.useSupabase = value
  }

  async get(userId: string): Promise<Settings | null> {
    if (this.useSupabase) {
      const data = await this.supabaseDataSource.fetchSettings(userId)
      return data ? Settings.create(data) : null
    } else {
      const data = this.localStorageDataSource.fetchSettings()
      return Settings.create(data)
    }
  }

  async save(userId: string, settings: Settings): Promise<Settings> {
    const props = settings.toPlainObject()

    if (this.useSupabase) {
      const saved = await this.supabaseDataSource.upsertSettings(userId, props)
      return Settings.create(saved)
    } else {
      const saved = this.localStorageDataSource.saveSettings(props)
      return Settings.create(saved)
    }
  }

  async reset(userId: string): Promise<Settings> {
    const defaultSettings = Settings.createDefault()
    return this.save(userId, defaultSettings)
  }
}
