import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { Menu, Sun, Moon, LogOut, User, LayoutDashboard, Wallet, Settings, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { LucideIcon } from 'lucide-react'

interface NavLinkItem {
  to: string
  icon: LucideIcon
  label: string
}

interface NavLinkProps {
  to: string
  icon: LucideIcon
  label: string
  onClick?: () => void
}

function Navbar() {
  const location = useLocation()
  const { isDarkMode, toggleTheme } = useTheme()
  const { user, isAuthenticated, signOut, isConfigured } = useAuth()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Erro ao sair:', error)
    }
  }

  const isActive = (path: string): boolean => {
    if (path === '/dashboard' || path === '/') {
      return location.pathname === '/' || location.pathname === '/dashboard'
    }
    return location.pathname === path
  }

  const navLinks: NavLinkItem[] = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Painel' },
    { to: '/transactions', icon: Wallet, label: 'Transações' },
    { to: '/settings', icon: Settings, label: 'Configurações' },
  ]

  const NavLink = ({ to, icon: IconComponent, label, onClick }: NavLinkProps) => (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all no-underline
        ${isActive(to) 
          ? 'text-primary-500 bg-primary-100 dark:bg-primary-900/30' 
          : 'text-gray-600 dark:text-gray-300 hover:text-primary-500 hover:bg-primary-100 dark:hover:bg-primary-900/30'
        }`}
    >
      <IconComponent className="h-5 w-5" />
      {label}
    </Link>
  )

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-semibold text-gray-900 dark:text-white no-underline">
          <Heart className="h-7 w-7 text-primary-500" />
          <span className="text-primary-500 hidden sm:inline">Rastreador de Contribuições</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => (
            <NavLink key={link.to} {...link} />
          ))}
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Sync indicator */}
          {isAuthenticated && (
            <span className="hidden sm:flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Sincronizado
            </span>
          )}

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={isDarkMode ? 'Ativar modo claro' : 'Ativar modo escuro'}
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {/* User menu (desktop) */}
          <div className="hidden md:flex items-center">
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2">
                    <User className="h-4 w-4" />
                    <span className="max-w-32 truncate">
                      {user?.user_metadata?.name || user?.email?.split('@')[0]}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user?.user_metadata?.name || 'Usuário'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-red-600 dark:text-red-400 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : isConfigured ? (
              <Button asChild>
                <Link to="/login">Entrar</Link>
              </Button>
            ) : (
              <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                Modo offline
              </span>
            )}
          </div>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Menu de navegação</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary-500" />
                  Menu
                </SheetTitle>
              </SheetHeader>
              
              <div className="flex flex-col gap-2 mt-6">
                {navLinks.map((link) => (
                  <NavLink key={link.to} {...link} />
                ))}
              </div>

              {/* User menu (mobile) */}
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        {user?.user_metadata?.name || user?.email}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-red-600 dark:text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30"
                      onClick={handleSignOut}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sair
                    </Button>
                  </>
                ) : isConfigured ? (
                  <Button asChild className="w-full">
                    <Link to="/login">
                      Entrar / Criar conta
                    </Link>
                  </Button>
                ) : (
                  <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    Modo offline (Supabase não configurado)
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
