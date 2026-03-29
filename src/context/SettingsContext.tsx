import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { 
  fetchSettings as fetchFromSupabase,
  upsertSettings as upsertInSupabase
} from '@/lib/supabase'
import type { Settings, Category, Tag, Reminder, NotificationSettings } from '@/types'

interface SettingsContextType {
  settings: Settings
  isLoaded: boolean
  isSyncing: boolean
  useSupabase: boolean
  setMonthlyGoal: (amount: number) => void
  setYearlyGoal: (amount: number) => void
  addCategory: (category: Omit<Category, 'id'>) => Category
  updateCategory: (id: string, data: Partial<Category>) => void
  deleteCategory: (id: string) => void
  addTag: (tag: Omit<Tag, 'id'>) => Tag
  updateTag: (id: string, data: Partial<Tag>) => void
  deleteTag: (id: string) => void
  addFavorite: (beneficiary: string) => void
  removeFavorite: (beneficiary: string) => void
  isFavorite: (beneficiary: string) => boolean
  addReminder: (reminder: Omit<Reminder, 'id' | 'active'>) => Reminder
  updateReminder: (id: string, data: Partial<Reminder>) => void
  deleteReminder: (id: string) => void
  toggleReminder: (id: string) => void
  updateNotificationSettings: (data: Partial<NotificationSettings>) => void
  exportSettings: () => string
  importSettings: (data: string | Settings) => boolean
  resetToDefaults: () => void
}

const SettingsContext = createContext<SettingsContextType | null>(null)

const SETTINGS_KEY = 'contribution_tracker_settings'

const defaultCategories: Category[] = [
  { id: 'humanitarian', name: 'Humanitário', icon: 'heart-handshake', color: '#EF4444' },
  { id: 'education', name: 'Educação', icon: 'graduation-cap', color: '#3B82F6' },
  { id: 'environment', name: 'Meio Ambiente', icon: 'leaf', color: '#22C55E' },
  { id: 'animals', name: 'Animais', icon: 'paw-print', color: '#F59E0B' },
  { id: 'health', name: 'Saúde', icon: 'stethoscope', color: '#EC4899' },
  { id: 'social', name: 'Social', icon: 'users', color: '#8B5CF6' },
  { id: 'religious', name: 'Religioso', icon: 'church', color: '#6366F1' },
  { id: 'other', name: 'Outros', icon: 'package', color: '#6B7280' }
]

const defaultTags: Tag[] = [
  { id: 'mensal', name: 'Mensal', color: '#3B82F6' },
  { id: 'anual', name: 'Anual', color: '#22C55E' },
  { id: 'emergencial', name: 'Emergencial', color: '#EF4444' },
  { id: 'especial', name: 'Especial', color: '#F59E0B' }
]

const defaultSettings: Settings = {
  goals: {
    monthly: 0,
    yearly: 0,
    notifications: true
  },
  categories: defaultCategories,
  tags: defaultTags,
  favorites: [],
  reminders: [],
  notifications: {
    goalReached: true,
    reminderAlerts: true,
    weeklyReport: false
  }
}

interface SettingsProviderProps {
  children: ReactNode
}

export function SettingsProvider({ children }: SettingsProviderProps) {
  const { user, isAuthenticated, isConfigured: supabaseConfigured } = useAuth()
  const [settings, setSettings] = useState<Settings>(defaultSettings)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)

  const useSupabase = supabaseConfigured && isAuthenticated && !!user

  useEffect(() => {
    const loadSettings = async () => {
      setIsLoaded(false)
      
      try {
        if (useSupabase && user) {
          setIsSyncing(true)
          const data = await fetchFromSupabase(user.id)
          if (data) {
            setSettings({ ...defaultSettings, ...data })
          }
          setIsSyncing(false)
        } else {
          const stored = localStorage.getItem(SETTINGS_KEY)
          if (stored) {
            const parsed = JSON.parse(stored) as Partial<Settings>
            setSettings({ ...defaultSettings, ...parsed })
          }
        }
      } catch (error) {
        console.error('Erro ao carregar configurações:', error)
        const stored = localStorage.getItem(SETTINGS_KEY)
        if (stored) {
          setSettings({ ...defaultSettings, ...JSON.parse(stored) })
        }
      }
      
      setIsLoaded(true)
    }

    loadSettings()
  }, [useSupabase, user?.id])

  useEffect(() => {
    const saveSettings = async () => {
      if (!isLoaded) return
      
      try {
        if (useSupabase && user) {
          setIsSyncing(true)
          await upsertInSupabase(user.id, settings)
          setIsSyncing(false)
        } else {
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
        }
      } catch (error) {
        console.error('Erro ao salvar configurações:', error)
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
        setIsSyncing(false)
      }
    }

    saveSettings()
  }, [settings, isLoaded, useSupabase, user?.id])

  const setMonthlyGoal = useCallback((amount: number) => {
    setSettings(prev => ({
      ...prev,
      goals: { ...prev.goals, monthly: parseFloat(String(amount)) || 0 }
    }))
  }, [])

  const setYearlyGoal = useCallback((amount: number) => {
    setSettings(prev => ({
      ...prev,
      goals: { ...prev.goals, yearly: parseFloat(String(amount)) || 0 }
    }))
  }, [])

  const addCategory = useCallback((category: Omit<Category, 'id'>): Category => {
    const newCategory: Category = {
      ...category,
      id: Date.now().toString(36) + Math.random().toString(36).substr(2)
    }
    setSettings(prev => ({
      ...prev,
      categories: [...prev.categories, newCategory]
    }))
    return newCategory
  }, [])

  const updateCategory = useCallback((id: string, data: Partial<Category>) => {
    setSettings(prev => ({
      ...prev,
      categories: prev.categories.map(c => c.id === id ? { ...c, ...data } : c)
    }))
  }, [])

  const deleteCategory = useCallback((id: string) => {
    setSettings(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id)
    }))
  }, [])

  const addTag = useCallback((tag: Omit<Tag, 'id'>): Tag => {
    const newTag: Tag = {
      ...tag,
      id: Date.now().toString(36) + Math.random().toString(36).substr(2)
    }
    setSettings(prev => ({
      ...prev,
      tags: [...prev.tags, newTag]
    }))
    return newTag
  }, [])

  const updateTag = useCallback((id: string, data: Partial<Tag>) => {
    setSettings(prev => ({
      ...prev,
      tags: prev.tags.map(t => t.id === id ? { ...t, ...data } : t)
    }))
  }, [])

  const deleteTag = useCallback((id: string) => {
    setSettings(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t.id !== id)
    }))
  }, [])

  const addFavorite = useCallback((beneficiary: string) => {
    setSettings(prev => {
      if (prev.favorites.includes(beneficiary)) return prev
      return {
        ...prev,
        favorites: [...prev.favorites, beneficiary]
      }
    })
  }, [])

  const removeFavorite = useCallback((beneficiary: string) => {
    setSettings(prev => ({
      ...prev,
      favorites: prev.favorites.filter(f => f !== beneficiary)
    }))
  }, [])

  const isFavorite = useCallback((beneficiary: string): boolean => {
    return settings.favorites.includes(beneficiary)
  }, [settings.favorites])

  const addReminder = useCallback((reminder: Omit<Reminder, 'id' | 'active'>): Reminder => {
    const newReminder: Reminder = {
      ...reminder,
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      active: true
    }
    setSettings(prev => ({
      ...prev,
      reminders: [...prev.reminders, newReminder]
    }))
    return newReminder
  }, [])

  const updateReminder = useCallback((id: string, data: Partial<Reminder>) => {
    setSettings(prev => ({
      ...prev,
      reminders: prev.reminders.map(r => r.id === id ? { ...r, ...data } : r)
    }))
  }, [])

  const deleteReminder = useCallback((id: string) => {
    setSettings(prev => ({
      ...prev,
      reminders: prev.reminders.filter(r => r.id !== id)
    }))
  }, [])

  const toggleReminder = useCallback((id: string) => {
    setSettings(prev => ({
      ...prev,
      reminders: prev.reminders.map(r => 
        r.id === id ? { ...r, active: !r.active } : r
      )
    }))
  }, [])

  const updateNotificationSettings = useCallback((data: Partial<NotificationSettings>) => {
    setSettings(prev => ({
      ...prev,
      notifications: { ...prev.notifications, ...data }
    }))
  }, [])

  const exportSettings = useCallback((): string => {
    return JSON.stringify(settings, null, 2)
  }, [settings])

  const importSettings = useCallback((data: string | Settings): boolean => {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) as Partial<Settings> : data
      setSettings({ ...defaultSettings, ...parsed })
      return true
    } catch (error) {
      console.error('Erro ao importar configurações:', error)
      return false
    }
  }, [])

  const resetToDefaults = useCallback(() => {
    setSettings(defaultSettings)
  }, [])

  const value: SettingsContextType = {
    settings,
    isLoaded,
    isSyncing,
    useSupabase,
    setMonthlyGoal,
    setYearlyGoal,
    addCategory,
    updateCategory,
    deleteCategory,
    addTag,
    updateTag,
    deleteTag,
    addFavorite,
    removeFavorite,
    isFavorite,
    addReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
    updateNotificationSettings,
    exportSettings,
    importSettings,
    resetToDefaults
  }

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings(): SettingsContextType {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings deve ser usado dentro de SettingsProvider')
  }
  return context
}
