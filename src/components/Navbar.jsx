import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { isDarkMode, toggleTheme } = useTheme()
  const { user, isAuthenticated, signOut, isConfigured } = useAuth()

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      closeMenu()
    } catch (error) {
      console.error('Erro ao sair:', error)
    }
  }

  const isActive = (path) => {
    if (path === '/dashboard' || path === '/') {
      return location.pathname === '/' || location.pathname === '/dashboard'
    }
    return location.pathname === path
  }

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-semibold text-gray-900 dark:text-white no-underline" onClick={closeMenu}>
          <span className="text-2xl">💝</span>
          <span className="text-primary-500 hidden sm:inline">Rastreador de Contribuições</span>
        </Link>

        {/* Theme Toggle & User & Hamburger */}
        <div className="flex items-center gap-3">
          {/* Sync indicator */}
          {isAuthenticated && (
            <span className="hidden sm:flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Sincronizado
            </span>
          )}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            aria-label={isDarkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>

          {/* User menu (desktop) */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-gray-600 dark:text-gray-400 max-w-32 truncate" title={user?.email}>
                  {user?.user_metadata?.name || user?.email?.split('@')[0]}
                </span>
                <button
                  onClick={handleSignOut}
                  className="px-3 py-1.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                >
                  Sair
                </button>
              </>
            ) : isConfigured ? (
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-white bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors no-underline"
              >
                Entrar
              </Link>
            ) : (
              <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                Modo offline
              </span>
            )}
          </div>

          {/* Hamburger Menu */}
          <button 
            className="md:hidden flex flex-col justify-between w-7 h-6 bg-transparent border-none cursor-pointer z-50"
            onClick={toggleMenu}
            aria-label="Menu de navegação"
            aria-expanded={isMenuOpen}
          >
            <span className={`block w-full h-0.5 bg-gray-900 dark:bg-white rounded transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2.5' : ''}`}></span>
            <span className={`block w-full h-0.5 bg-gray-900 dark:bg-white rounded transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
            <span className={`block w-full h-0.5 bg-gray-900 dark:bg-white rounded transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2.5' : ''}`}></span>
          </button>
        </div>

        {/* Navigation Menu */}
        <div className={`
          md:flex md:items-center md:gap-4
          ${isMenuOpen 
            ? 'fixed top-0 right-0 w-72 h-screen bg-white dark:bg-gray-800 flex flex-col items-stretch pt-20 px-6 shadow-xl' 
            : 'hidden'}
        `}>
          <Link 
            to="/dashboard" 
            className={`flex items-center gap-2 px-4 py-3 md:py-2 rounded-lg font-medium transition-all no-underline border-b md:border-b-0 border-gray-200 dark:border-gray-700
              ${isActive('/dashboard') ? 'text-primary-500 bg-primary-100 dark:bg-primary-900/30' : 'text-gray-600 dark:text-gray-300 hover:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-900/30'}`}
            onClick={closeMenu}
          >
            <span className="text-lg">📊</span>
            Painel
          </Link>
          <Link 
            to="/transactions" 
            className={`flex items-center gap-2 px-4 py-3 md:py-2 rounded-lg font-medium transition-all no-underline border-b md:border-b-0 border-gray-200 dark:border-gray-700
              ${isActive('/transactions') ? 'text-primary-500 bg-primary-100 dark:bg-primary-900/30' : 'text-gray-600 dark:text-gray-300 hover:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-900/30'}`}
            onClick={closeMenu}
          >
            <span className="text-lg">💰</span>
            Transações
          </Link>
          <Link 
            to="/settings" 
            className={`flex items-center gap-2 px-4 py-3 md:py-2 rounded-lg font-medium transition-all no-underline border-b md:border-b-0 border-gray-200 dark:border-gray-700
              ${isActive('/settings') ? 'text-primary-500 bg-primary-100 dark:bg-primary-900/30' : 'text-gray-600 dark:text-gray-300 hover:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-900/30'}`}
            onClick={closeMenu}
          >
            <span className="text-lg">⚙️</span>
            Configurações
          </Link>

          {/* User menu (mobile) */}
          <div className="md:hidden mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            {isAuthenticated ? (
              <>
                <div className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    {user?.user_metadata?.name || user?.email}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-2 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors text-left"
                >
                  <span className="text-lg">🚪</span>
                  Sair
                </button>
              </>
            ) : isConfigured ? (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-3 text-white bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors no-underline"
                onClick={closeMenu}
              >
                <span className="text-lg">🔑</span>
                Entrar / Criar conta
              </Link>
            ) : (
              <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded-lg">
                Modo offline (Supabase não configurado)
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
