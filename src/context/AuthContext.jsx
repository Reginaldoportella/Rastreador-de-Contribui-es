import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Verificar se Supabase está configurado
  const isConfigured = isSupabaseConfigured()

  // Inicializar autenticação
  useEffect(() => {
    if (!isConfigured) {
      setLoading(false)
      return
    }

    // Obter sessão atual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
        
        if (event === 'SIGNED_OUT') {
          setError(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [isConfigured])

  // Login com email/senha
  const signIn = useCallback(async (email, password) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    setLoading(true)
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) throw error
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [isConfigured])

  // Registro com email/senha
  const signUp = useCallback(async (email, password, metadata = {}) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    setLoading(true)
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      })
      
      if (error) throw error
      return data
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [isConfigured])

  // Login com Google
  const signInWithGoogle = useCallback(async () => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      })
      
      if (error) throw error
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [isConfigured])

  // Login com GitHub
  const signInWithGitHub = useCallback(async () => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: window.location.origin
        }
      })
      
      if (error) throw error
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [isConfigured])

  // Logout
  const signOut = useCallback(async () => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [isConfigured])

  // Recuperar senha
  const resetPassword = useCallback(async (email) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })
      
      if (error) throw error
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [isConfigured])

  // Atualizar senha
  const updatePassword = useCallback(async (newPassword) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })
      
      if (error) throw error
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [isConfigured])

  // Atualizar perfil
  const updateProfile = useCallback(async (updates) => {
    if (!isConfigured) {
      throw new Error('Supabase não está configurado')
    }
    
    setError(null)
    
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: updates
      })
      
      if (error) throw error
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [isConfigured])

  // Limpar erro
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const value = {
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
