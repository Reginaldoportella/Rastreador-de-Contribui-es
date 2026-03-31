/**
 * Domain Entities
 * Exporta todas as entidades do domínio da aplicação.
 */

export { Transaction, type TransactionProps } from './Transaction'
export { 
  Settings, 
  type SettingsProps,
  type Category,
  type Tag,
  type Reminder,
  type Goals,
  type NotificationSettings,
  DEFAULT_CATEGORIES,
  DEFAULT_TAGS,
  DEFAULT_SETTINGS
} from './Settings'
