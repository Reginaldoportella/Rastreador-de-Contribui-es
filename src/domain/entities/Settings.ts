/**
 * Domain Entity: Settings
 * Representa as configurações do usuário no domínio da aplicação.
 */

export interface Category {
  id: string
  name: string
  icon: string
  color: string
}

export interface Tag {
  id: string
  name: string
  color: string
}

export interface Reminder {
  id: string
  beneficiary: string
  amount: number
  frequency: 'monthly' | 'yearly' | 'weekly'
  day: number
  active: boolean
}

export interface Goals {
  monthly: number
  yearly: number
  notifications: boolean
}

export interface NotificationSettings {
  goalReached: boolean
  reminderAlerts: boolean
  weeklyReport: boolean
}

export interface SettingsProps {
  goals: Goals
  categories: Category[]
  tags: Tag[]
  favorites: string[]
  reminders: Reminder[]
  notifications: NotificationSettings
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'humanitarian', name: 'Humanitário', icon: 'heart-handshake', color: '#EF4444' },
  { id: 'education', name: 'Educação', icon: 'graduation-cap', color: '#3B82F6' },
  { id: 'environment', name: 'Meio Ambiente', icon: 'leaf', color: '#22C55E' },
  { id: 'animals', name: 'Animais', icon: 'paw-print', color: '#F59E0B' },
  { id: 'health', name: 'Saúde', icon: 'stethoscope', color: '#EC4899' },
  { id: 'social', name: 'Social', icon: 'users', color: '#8B5CF6' },
  { id: 'religious', name: 'Religioso', icon: 'church', color: '#6366F1' },
  { id: 'other', name: 'Outros', icon: 'package', color: '#6B7280' }
]

export const DEFAULT_TAGS: Tag[] = [
  { id: 'mensal', name: 'Mensal', color: '#3B82F6' },
  { id: 'anual', name: 'Anual', color: '#22C55E' },
  { id: 'emergencial', name: 'Emergencial', color: '#EF4444' },
  { id: 'especial', name: 'Especial', color: '#F59E0B' }
]

export const DEFAULT_SETTINGS: SettingsProps = {
  goals: {
    monthly: 0,
    yearly: 0,
    notifications: true
  },
  categories: DEFAULT_CATEGORIES,
  tags: DEFAULT_TAGS,
  favorites: [],
  reminders: [],
  notifications: {
    goalReached: true,
    reminderAlerts: true,
    weeklyReport: false
  }
}

export class Settings {
  readonly goals: Goals
  readonly categories: Category[]
  readonly tags: Tag[]
  readonly favorites: string[]
  readonly reminders: Reminder[]
  readonly notifications: NotificationSettings

  private constructor(props: SettingsProps) {
    this.goals = props.goals
    this.categories = props.categories
    this.tags = props.tags
    this.favorites = props.favorites
    this.reminders = props.reminders
    this.notifications = props.notifications
  }

  static create(props: Partial<SettingsProps> = {}): Settings {
    return new Settings({
      ...DEFAULT_SETTINGS,
      ...props
    })
  }

  static createDefault(): Settings {
    return new Settings(DEFAULT_SETTINGS)
  }

  toPlainObject(): SettingsProps {
    return {
      goals: { ...this.goals },
      categories: [...this.categories],
      tags: [...this.tags],
      favorites: [...this.favorites],
      reminders: [...this.reminders],
      notifications: { ...this.notifications }
    }
  }

  // Goals
  updateGoals(goals: Partial<Goals>): Settings {
    return new Settings({
      ...this.toPlainObject(),
      goals: { ...this.goals, ...goals }
    })
  }

  // Categories
  addCategory(category: Omit<Category, 'id'>): Settings {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    return new Settings({
      ...this.toPlainObject(),
      categories: [...this.categories, { ...category, id }]
    })
  }

  updateCategory(id: string, data: Partial<Category>): Settings {
    return new Settings({
      ...this.toPlainObject(),
      categories: this.categories.map(c => 
        c.id === id ? { ...c, ...data } : c
      )
    })
  }

  deleteCategory(id: string): Settings {
    return new Settings({
      ...this.toPlainObject(),
      categories: this.categories.filter(c => c.id !== id)
    })
  }

  getCategoryById(id: string): Category | undefined {
    return this.categories.find(c => c.id === id)
  }

  // Tags
  addTag(tag: Omit<Tag, 'id'>): Settings {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    return new Settings({
      ...this.toPlainObject(),
      tags: [...this.tags, { ...tag, id }]
    })
  }

  updateTag(id: string, data: Partial<Tag>): Settings {
    return new Settings({
      ...this.toPlainObject(),
      tags: this.tags.map(t => 
        t.id === id ? { ...t, ...data } : t
      )
    })
  }

  deleteTag(id: string): Settings {
    return new Settings({
      ...this.toPlainObject(),
      tags: this.tags.filter(t => t.id !== id)
    })
  }

  getTagById(id: string): Tag | undefined {
    return this.tags.find(t => t.id === id)
  }

  // Favorites
  addFavorite(beneficiary: string): Settings {
    if (this.favorites.includes(beneficiary)) return this
    return new Settings({
      ...this.toPlainObject(),
      favorites: [...this.favorites, beneficiary]
    })
  }

  removeFavorite(beneficiary: string): Settings {
    return new Settings({
      ...this.toPlainObject(),
      favorites: this.favorites.filter(f => f !== beneficiary)
    })
  }

  isFavorite(beneficiary: string): boolean {
    return this.favorites.includes(beneficiary)
  }

  // Reminders
  addReminder(reminder: Omit<Reminder, 'id' | 'active'>): Settings {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    return new Settings({
      ...this.toPlainObject(),
      reminders: [...this.reminders, { ...reminder, id, active: true }]
    })
  }

  updateReminder(id: string, data: Partial<Reminder>): Settings {
    return new Settings({
      ...this.toPlainObject(),
      reminders: this.reminders.map(r => 
        r.id === id ? { ...r, ...data } : r
      )
    })
  }

  deleteReminder(id: string): Settings {
    return new Settings({
      ...this.toPlainObject(),
      reminders: this.reminders.filter(r => r.id !== id)
    })
  }

  toggleReminder(id: string): Settings {
    return new Settings({
      ...this.toPlainObject(),
      reminders: this.reminders.map(r => 
        r.id === id ? { ...r, active: !r.active } : r
      )
    })
  }

  // Notifications
  updateNotifications(data: Partial<NotificationSettings>): Settings {
    return new Settings({
      ...this.toPlainObject(),
      notifications: { ...this.notifications, ...data }
    })
  }
}
