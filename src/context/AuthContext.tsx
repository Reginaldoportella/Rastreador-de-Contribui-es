import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { User, Session } from '@/types'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  error: string | null
  isConfigured: boolean
  isAuthenticated: boolean
  signIn: (email: string, password: string) => Promise<{ user: User | null; session: Session | null }>
  signUp: (email: string, password: string, metadata?: Record<string, unknown>) => Promise<{ user: User | null; session: Session | null }>
  signOut: () => Promise<void>
  signInWithGoogle: () => Promise<{ url: string | null }>
  signInWithGitHub: () => Promise<{ url: string | null }>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (newPassword: string) => Promise<void>
  updateProfile: (updates: Record<string, unknown>) => Promise<{ user: User | null }>
  clearError: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const isConfigured = isSupabaseConfigured()

  useEffect(() => {
    if (!isConfigured) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession as Session | null)
      setUser((currentSession?.user as User) ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, currentSession) => {
        setSession(currentSession as Session | null)
        setUser((currentSession?.user as User) ?? null)
        setLoading(false)
        
        if (_event === 'SIGNED_OUT') {
          setError(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [isConfigured])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    setLoading(true)
    
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (signInError) throw signInError
      return data as { user: User | null; session: Session | null }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [isConfigured])

  const signUp = useCallback(async (email: string, password: string, metadata: Record<string, unknown> = {}) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    setLoading(true)
    
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      })
      
      if (signUpError) throw signUpError
      return data as { user: User | null; session: Session | null }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [isConfigured])

  const signInWithGoogle = useCallback(async () => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      })
      
      if (oauthError) throw oauthError
      return data as { url: string | null }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    }
  }, [isConfigured])

  const signInWithGitHub = useCallback(async () => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: window.location.origin
        }
      })
      
      if (oauthError) throw oauthError
      return data as { url: string | null }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    }
  }, [isConfigured])

  const signOut = useCallback(async () => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) throw signOutError
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    }
  }, [isConfigured])

  const resetPassword = useCallback(async (email: string) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })
      
      if (resetError) throw resetError
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    }
  }, [isConfigured])

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      })
      
      if (updateError) throw updateError
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    }
  }, [isConfigured])

  const updateProfile = useCallback(async (updates: Record<string, unknown>) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { data, error: updateError } = await supabase.auth.updateUser({
        data: updates
      })
      
      if (updateError) throw updateError
      return data as { user: User | null }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      throw err
    }
  }, [isConfigured])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const value: AuthContextType = {
    user,
    session,
    loading,
    error,
    isConfigured,
    isAuthenticated: !!user,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    signInWithGitHub,
    resetPassword,
    updatePassword,
    updateProfile,
    clearError
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext
