import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { TransactionProvider } from './context/TransactionContext'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './context/SettingsContext'
import { DIProvider } from './di'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Settings from './pages/Settings'
import About from './pages/About'
import Login from './pages/Login'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DIProvider>
          <SettingsProvider>
            <TransactionProvider>
            <Routes>
              {/* Rota de login (fora do layout principal) */}
              <Route path="/login" element={<Login />} />
              
              {/* Rotas principais com layout */}
              <Route path="/*" element={
                <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
                  <Navbar />
                  <main className="flex-1 p-4 lg:p-6 max-w-7xl mx-auto w-full">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/transactions" element={<Transactions />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/about" element={<About />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
              } />
            </Routes>
          </TransactionProvider>
        </SettingsProvider>
        </DIProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
