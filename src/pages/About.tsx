function About() {
  return (
    <div className="animate-fade-in">
      <header className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Sobre o Projeto</h1>
        <p className="text-lg font-medium text-primary-500">Rastreador de Contribuições</p>
      </header>

      <section className="flex flex-col gap-6 max-w-3xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm">
          <div className="text-4xl mb-4">💝</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">O que é o Rastreador de Contribuições?</h2>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            O Rastreador de Contribuições é uma aplicação desenvolvida para ajudar 
            usuários a monitorar suas doações para instituições de caridade. Com ele, 
            você pode manter um histórico completo de todas as suas contribuições, 
            acompanhar a destinação dos seus fundos e gerar relatórios financeiros 
            para fins como declaração de imposto de renda.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm">
          <div className="text-4xl mb-4">✨</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Funcionalidades</h2>
          <ul className="space-y-2">
            <li className="flex items-center gap-4 text-gray-600 dark:text-gray-300 py-2">
              <span className="text-2xl w-10 h-10 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 rounded-lg">📊</span>
              <span>Painel de controle com gráficos interativos</span>
            </li>
            <li className="flex items-center gap-4 text-gray-600 dark:text-gray-300 py-2">
              <span className="text-2xl w-10 h-10 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 rounded-lg">💰</span>
              <span>Registro de transações com validação de dados</span>
            </li>
            <li className="flex items-center gap-4 text-gray-600 dark:text-gray-300 py-2">
              <span className="text-2xl w-10 h-10 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 rounded-lg">📈</span>
              <span>Análise de contribuições mensais e anuais</span>
            </li>
            <li className="flex items-center gap-4 text-gray-600 dark:text-gray-300 py-2">
              <span className="text-2xl w-10 h-10 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 rounded-lg">📄</span>
              <span>Exportação de relatórios em PDF e Excel</span>
            </li>
            <li className="flex items-center gap-4 text-gray-600 dark:text-gray-300 py-2">
              <span className="text-2xl w-10 h-10 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 rounded-lg">🎯</span>
              <span>Metas de contribuição mensal e anual</span>
            </li>
            <li className="flex items-center gap-4 text-gray-600 dark:text-gray-300 py-2">
              <span className="text-2xl w-10 h-10 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 rounded-lg">🏷️</span>
              <span>Categorias e tags personalizáveis</span>
            </li>
            <li className="flex items-center gap-4 text-gray-600 dark:text-gray-300 py-2">
              <span className="text-2xl w-10 h-10 flex items-center justify-center bg-primary-100 dark:bg-primary-900/30 rounded-lg">🌙</span>
              <span>Tema escuro para conforto visual</span>
            </li>
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm">
          <div className="text-4xl mb-4">🛠️</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Tecnologias Utilizadas</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex flex-col items-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-center">
              <span className="font-semibold text-gray-900 dark:text-white mb-1">React</span>
              <span className="text-sm text-gray-400">Biblioteca UI</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-center">
              <span className="font-semibold text-gray-900 dark:text-white mb-1">Chart.js</span>
              <span className="text-sm text-gray-400">Gráficos</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-center">
              <span className="font-semibold text-gray-900 dark:text-white mb-1">Tailwind</span>
              <span className="text-sm text-gray-400">CSS Framework</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-center">
              <span className="font-semibold text-gray-900 dark:text-white mb-1">Vite</span>
              <span className="text-sm text-gray-400">Build Tool</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm text-center">
          <div className="text-4xl mb-4">👨‍💻</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Desenvolvedor</h2>
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="w-24 h-24 bg-gradient-to-br from-primary-500 to-blue-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
              Dev
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">Seu Nome</h3>
              <p className="text-gray-600 dark:text-gray-400">Desenvolvedor Full Stack</p>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-2 rounded-lg font-medium no-underline transition-all bg-gray-800 dark:bg-gray-700 text-white hover:bg-gray-900 dark:hover:bg-gray-600 hover:-translate-y-0.5"
              aria-label="GitHub"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              <span>GitHub</span>
            </a>
            
            <a 
              href="https://twitter.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-2 rounded-lg font-medium no-underline transition-all bg-sky-500 text-white hover:bg-sky-600 hover:-translate-y-0.5"
              aria-label="Twitter"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
              </svg>
              <span>Twitter</span>
            </a>
            
            <a 
              href="https://linkedin.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-2 rounded-lg font-medium no-underline transition-all bg-blue-600 text-white hover:bg-blue-700 hover:-translate-y-0.5"
              aria-label="LinkedIn"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              <span>LinkedIn</span>
            </a>
            
            <a 
              href="mailto:dev@example.com"
              className="flex items-center gap-2 px-6 py-2 rounded-lg font-medium no-underline transition-all bg-primary-500 text-white hover:bg-primary-700 hover:-translate-y-0.5"
              aria-label="E-mail"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
              <span>E-mail</span>
            </a>
          </div>
        </div>

        <div className="bg-white rounded-xl p-8 shadow-sm">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Aviso de Segurança</h2>
          <p className="text-amber-600 bg-amber-50 p-4 rounded-lg border-l-4 border-amber-500">
            Esta aplicação armazena dados localmente no seu navegador para fins de 
            demonstração. Em um ambiente de produção, dados financeiros sensíveis 
            devem ser armazenados em servidores seguros com criptografia adequada. 
            Nunca compartilhe informações financeiras sensíveis em aplicações web 
            não seguras.
          </p>
        </div>
      </section>

      <footer className="text-center mt-12 text-gray-400 text-sm">
        <p>Versão 1.0.0 | © {new Date().getFullYear()} Rastreador de Contribuições</p>
      </footer>
    </div>
  )
}

export default About
