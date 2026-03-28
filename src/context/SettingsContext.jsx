import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { 
  isSupabaseConfigured,
  fetchSettings as fetchFromSupabase,
  upsertSettings as upsertInSupabase
} from '../lib/supabase'

const SettingsContext = createContext()

const SETTINGS_KEY = 'contribution_tracker_settings'

// Categorias padrão
const defaultCategories = [
  { id: 'humanitarian', name: 'Humanitário', icon: '🏥', color: '#EF4444' },
  { id: 'education', name: 'Educação', icon: '📚', color: '#3B82F6' },
  { id: 'environment', name: 'Meio Ambiente', icon: '🌿', color: '#22C55E' },
  { id: 'animals', name: 'Animais', icon: '🐾', color: '#F59E0B' },
  { id: 'health', name: 'Saúde', icon: '💊', color: '#EC4899' },
  { id: 'social', name: 'Social', icon: '🤝', color: '#8B5CF6' },
  { id: 'religious', name: 'Religioso', icon: '⛪', color: '#6366F1' },
  { id: 'other', name: 'Outros', icon: '📦', color: '#6B7280' }
]

// Tags padrão
const defaultTags = [
  { id: 'mensal', name: 'Mensal', color: '#3B82F6' },
  { id: 'anual', name: 'Anual', color: '#22C55E' },
  { id: 'emergencial', name: 'Emergencial', color: '#EF4444' },
  { id: 'especial', name: 'Especial', color: '#F59E0B' }
]

// Configurações padrão
const defaultSettings = {
  goals: {
    monthly: 0,
    yearly: 0,
    notifications: true
  },
  categories: defaultCategories,
  tags: defaultTags,
  favorites: [], // Lista de beneficiários favoritos
  reminders: [], // { id, beneficiary, amount, frequency, day, active }
  notifications: {
    goalReached: true,
    reminderAlerts: true,
    weeklyReport: false
  }
}

export function SettingsProvider({ children }) {
  const { user, isAuthenticated, isConfigured: supabaseConfigured } = useAuth()
  const [settings, setSettings] = useState(defaultSettings)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)

  // Usar Supabase?
  const useSupabase = supabaseConfigured && isAuthenticated && user

  // Carregar configurações
  useEffect(() => {
    const loadSettings = async () => {
      setIsLoaded(false)
      
      try {
        if (useSupabase) {
          setIsSyncing(true)
          const data = await fetchFromSupabase(user.id)
          if (data) {
            setSettings({ ...defaultSettings, ...data })
          }
          setIsSyncing(false)
        } else {
          const stored = localStorage.getItem(SETTINGS_KEY)
          if (stored) {
            const parsed = JSON.parse(stored)
            setSettings({ ...defaultSettings, ...parsed })
          }
        }
      } catch (error) {
        console.error('Erro ao carregar configurações:', error)
        // Fallback para localStorage
        const stored = localStorage.getItem(SETTINGS_KEY)
        if (stored) {
          setSettings({ ...defaultSettings, ...JSON.parse(stored) })
        }
      }
      
      setIsLoaded(true)
    }

    loadSettings()
  }, [useSupabase, user?.id])

  // Salvar configurações
  useEffect(() => {
    const saveSettings = async () => {
      if (!isLoaded) return
      
      try {
        if (useSupabase) {
          setIsSyncing(true)
          await upsertInSupabase(user.id, settings)
          setIsSyncing(false)
        } else {
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
        }
      } catch (error) {
        console.error('Erro ao salvar configurações:', error)
        // Fallback: salvar no localStorage
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
        setIsSyncing(false)
      }
    }

    saveSettings()
  }, [settings, isLoaded, useSupabase, user?.id])

  // === METAS ===
  const setMonthlyGoal = useCallback((amount) => {
    setSettings(prev => ({
      ...prev,
      goals: { ...prev.goals, monthly: parseFloat(amount) || 0 }
    }))
  }, [])

  const setYearlyGoal = useCallback((amount) => {
    setSettings(prev => ({
      ...prev,
      goals: { ...prev.goals, yearly: parseFloat(amount) || 0 }
    }))
  }, [])

  // === CATEGORIAS ===
  const addCategory = useCallback((category) => {
    const newCategory = {
      ...category,
      id: Date.now().toString(36) + Math.random().toString(36).substr(2)
    }
    setSettings(prev => ({
      ...prev,
      categories: [...prev.categories, newCategory]
    }))
    return newCategory
  }, [])

  const updateCategory = useCallback((id, data) => {
    setSettings(prev => ({
      ...prev,
      categories: prev.categories.map(c => c.id === id ? { ...c, ...data } : c)
    }))
  }, [])

  const deleteCategory = useCallback((id) => {
    setSettings(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id)
    }))
  }, [])

  // === TAGS ===
  const addTag = useCallback((tag) => {
    const newTag = {
      ...tag,
      id: Date.now().toString(36) + Math.random().toString(36).substr(2)
    }
    setSettings(prev => ({
      ...prev,
      tags: [...prev.tags, newTag]
    }))
    return newTag
  }, [])

  const updateTag = useCallback((id, data) => {
    setSettings(prev => ({
      ...prev,
      tags: prev.tags.map(t => t.id === id ? { ...t, ...data } : t)
    }))
  }, [])

  const deleteTag = useCallback((id) => {
    setSettings(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t.id !== id)
    }))
  }, [])

  // === FAVORITOS ===
  const addFavorite = useCallback((beneficiary) => {
    setSettings(prev => {
      if (prev.favorites.includes(beneficiary)) return prev
      return {
        ...prev,
        favorites: [...prev.favorites, beneficiary]
      }
    })
  }, [])

  const removeFavorite = useCallback((beneficiary) => {
    setSettings(prev => ({
      ...prev,
      favorites: prev.favorites.filter(f => f !== beneficiary)
    }))
  }, [])

  const isFavorite = useCallback((beneficiary) => {
    return settings.favorites.includes(beneficiary)
  }, [settings.favorites])

  // === LEMBRETES ===
  const addReminder = useCallback((reminder) => {
    const newReminder = {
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

  const updateReminder = useCallback((id, data) => {
    setSettings(prev => ({
      ...prev,
      reminders: prev.reminders.map(r => r.id === id ? { ...r, ...data } : r)
    }))
  }, [])

  const deleteReminder = useCallback((id) => {
    setSettings(prev => ({
      ...prev,
      reminders: prev.reminders.filter(r => r.id !== id)
    }))
  }, [])

  const toggleReminder = useCallback((id) => {
    setSettings(prev => ({
      ...prev,
      reminders: prev.reminders.map(r => 
        r.id === id ? { ...r, active: !r.active } : r
      )
    }))
  }, [])

  // === NOTIFICAÇÕES ===
  const updateNotificationSettings = useCallback((data) => {
    setSettings(prev => ({
      ...prev,
      notifications: { ...prev.notifications, ...data }
    }))
  }, [])

  // === IMPORTAR/EXPORTAR ===
  const exportSettings = useCallback(() => {
    return JSON.stringify(settings, null, 2)
  }, [settings])

  const importSettings = useCallback((data) => {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data
      setSettings({ ...defaultSettings, ...parsed })
      return true
    } catch (error) {
      console.error('Erro ao importar configurações:', error)
      return false
    }
  }, [])

  // Resetar para padrão
  const resetToDefaults = useCallback(() => {
    setSettings(defaultSettings)
  }, [])

  const value = {
    settings,
    isLoaded,
    isSyncing,
    useSupabase,
    // Metas
    setMonthlyGoal,
    setYearlyGoal,
    // Categorias
    addCategory,
    updateCategory,
    deleteCategory,
    // Tags
    addTag,
    updateTag,
    deleteTag,
    // Favoritos
    addFavorite,
    removeFavorite,
    isFavorite,
    // Lembretes
    addReminder,
    updateReminder,
    deleteReminder,
    toggleReminder,
    // Notificações
    updateNotificationSettings,
    // Import/Export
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

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings deve ser usado dentro de SettingsProvider')
  }
  return context
}
