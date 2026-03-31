/**
 * Domain Repository Interface: ISettingsRepository
 * Define o contrato para operações de configurações.
 * Implementações concretas estão na camada de dados.
 */

import { Settings, SettingsProps } from '../entities/Settings'

export interface ISettingsRepository {
  /**
   * Busca as configurações do usuário
   */
  get(userId: string): Promise<Settings | null>
  
  /**
   * Salva/atualiza as configurações do usuário
   */
  save(userId: string, settings: Settings): Promise<Settings>
  
  /**
   * Reseta as configurações para o padrão
   */
  reset(userId: string): Promise<Settings>
}
