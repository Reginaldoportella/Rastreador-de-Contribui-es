/**
 * Presentation Hook: useSettingsClean
 * Hook para gerenciar configurações usando Clean Architecture.
 */

import { useState, useEffect, useCallback } from 'react'
import { useDI } from '@/di'
import { useAuth } from '@/context/AuthContext'
import { 
  Settings, 
  Category, 
  Tag, 
  Reminder,
  NotificationSettings 
} from '@/domain/entities'

export function useSettingsClean() {
  const di = useDI()
  const { user, isAuthenticated, isConfigured: supabaseConfigured } = useAuth()
  
  const [settings, setSettings] = useState<Settings>(Settings.createDefault())
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState<string | null>(null)

  const useSupabase = supabaseConfigured && isAuthenticated && !!user
  const userId = user?.id || 'local'

  // Configura o repositório para usar Supabase ou localStorage
  useEffect(() => {
    di.setUseSupabase(useSupabase)
  }, [useSupabase, di])

  // Carrega configurações
  useEffect(() => {
    const loadSettings = async () => {
      setIsLoaded(false)
      setSyncError(null)

      try {
        setIsSyncing(true)
        const data = await di.getSettings.execute(userId)
        setSettings(data)
      } catch (error) {
        console.error('Erro ao carregar configurações:', error)
        setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
      } finally {
        setIsSyncing(false)
        setIsLoaded(true)
      }
    }

    loadSettings()
  }, [userId, useSupabase, di])

  // Salva alterações automaticamente
  const saveSettings = useCallback(async (newSettings: Settings) => {
    setSettings(newSettings)
    
    try {
      setIsSyncing(true)
      await di.updateSettings.execute(userId, newSettings.toPlainObject())
    } catch (error) {
      console.error('Erro ao salvar configurações:', error)
      setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
    } finally {
      setIsSyncing(false)
    }
  }, [userId, di])

  // === GOALS ===

  const setMonthlyGoal = useCallback((amount: number) => {
    const updated = settings.updateGoals({ monthly: parseFloat(String(amount)) || 0 })
    saveSettings(updated)
  }, [settings, saveSettings])

  const setYearlyGoal = useCallback((amount: number) => {
    const updated = settings.updateGoals({ yearly: parseFloat(String(amount)) || 0 })
    saveSettings(updated)
  }, [settings, saveSettings])

  const toggleGoalNotifications = useCallback((enabled: boolean) => {
    const updated = settings.updateGoals({ notifications: enabled })
    saveSettings(updated)
  }, [settings, saveSettings])

  // === CATEGORIES ===

  const addCategory = useCallback((category: Omit<Category, 'id'>): Category => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    const newCategory = { ...category, id }
    const updated = settings.addCategory(category)
    saveSettings(updated)
    return newCategory
  }, [settings, saveSettings])

  const updateCategory = useCallback((id: string, data: Partial<Category>) => {
    const updated = settings.updateCategory(id, data)
    saveSettings(updated)
  }, [settings, saveSettings])

  const deleteCategory = useCallback((id: string) => {
    const updated = settings.deleteCategory(id)
    saveSettings(updated)
  }, [settings, saveSettings])

  // === TAGS ===

  const addTag = useCallback((tag: Omit<Tag, 'id'>): Tag => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    const newTag = { ...tag, id }
    const updated = settings.addTag(tag)
    saveSettings(updated)
    return newTag
  }, [settings, saveSettings])

  const updateTag = useCallback((id: string, data: Partial<Tag>) => {
    const updated = settings.updateTag(id, data)
    saveSettings(updated)
  }, [settings, saveSettings])

  const deleteTag = useCallback((id: string) => {
    const updated = settings.deleteTag(id)
    saveSettings(updated)
  }, [settings, saveSettings])

  // === FAVORITES ===

  const addFavorite = useCallback((beneficiary: string) => {
    const updated = settings.addFavorite(beneficiary)
    saveSettings(updated)
  }, [settings, saveSettings])

  const removeFavorite = useCallback((beneficiary: string) => {
    const updated = settings.removeFavorite(beneficiary)
    saveSettings(updated)
  }, [settings, saveSettings])

  const isFavorite = useCallback((beneficiary: string): boolean => {
    return settings.isFavorite(beneficiary)
  }, [settings])

  // === REMINDERS ===

  const addReminder = useCallback((reminder: Omit<Reminder, 'id' | 'active'>): Reminder => {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    const newReminder = { ...reminder, id, active: true }
    const updated = settings.addReminder(reminder)
    saveSettings(updated)
    return newReminder
  }, [settings, saveSettings])

  const updateReminder = useCallback((id: string, data: Partial<Reminder>) => {
    const updated = settings.updateReminder(id, data)
    saveSettings(updated)
  }, [settings, saveSettings])

  const deleteReminder = useCallback((id: string) => {
    const updated = settings.deleteReminder(id)
    saveSettings(updated)
  }, [settings, saveSettings])

  const toggleReminder = useCallback((id: string) => {
    const updated = settings.toggleReminder(id)
    saveSettings(updated)
  }, [settings, saveSettings])

  // === NOTIFICATIONS ===

  const updateNotificationSettings = useCallback((data: Partial<NotificationSettings>) => {
    const updated = settings.updateNotifications(data)
    saveSettings(updated)
  }, [settings, saveSettings])

  // === EXPORT/IMPORT ===

  const exportSettings = useCallback((): string => {
    return JSON.stringify(settings.toPlainObject(), null, 2)
  }, [settings])

  const importSettings = useCallback((data: string | object): boolean => {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data
      const imported = Settings.create(parsed)
      saveSettings(imported)
      return true
    } catch (error) {
      console.error('Erro ao importar configurações:', error)
      return false
    }
  }, [saveSettings])

  // === RESET ===

  const resetToDefaults = useCallback(async () => {
    try {
      setIsSyncing(true)
      const defaultSettings = await di.resetSettings.execute(userId)
      setSettings(defaultSettings)
    } catch (error) {
      console.error('Erro ao resetar configurações:', error)
      setSyncError(error instanceof Error ? error.message : 'Erro desconhecido')
    } finally {
      setIsSyncing(false)
    }
  }, [userId, di])

  return {
    // Estado
    settings,
    goals: settings.goals,
    categories: settings.categories,
    tags: settings.tags,
    favorites: settings.favorites,
    reminders: settings.reminders,
    notificationSettings: settings.notifications,
    isLoaded,
    isSyncing,
    syncError,
    useSupabase,
    
    // Goals
    setMonthlyGoal,
    setYearlyGoal,
    toggleGoalNotifications,
    
    // Categories
    addCategory,
    updateCategory,
    deleteCategory,
    
    // Tags
    addTag,
    updateTag,
    deleteTag,
    
    // Favorites
    addFavorite,
    removeFavorite,
    isFavorite,
    
    // Reminders
    addReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
    
    // Notifications
    updateNotificationSettings,
    
    // Export/Import/Reset
    exportSettings,
    importSettings,
    resetToDefaults
  }
}
