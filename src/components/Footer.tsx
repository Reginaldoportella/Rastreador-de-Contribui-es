import { Link } from 'react-router-dom'

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 px-6 mt-auto transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          &copy; {currentYear} Rastreador de Contribuições
        </p>
        <Link to="/about" className="text-primary-500 font-medium px-2 py-1 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-all">
          Sobre
        </Link>
      </div>
    </footer>
  )
}

export default Footer
