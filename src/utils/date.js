/**
 * Utilitários para manipulação de datas
 */

const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const MONTHS_SHORT_PT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
]

/**
 * Verifica se uma string é uma data válida
 * @param {string} dateString - Data no formato YYYY-MM-DD ou DD/MM/YYYY
 * @returns {boolean} Se a data é válida
 */
export function isValidDate(dateString) {
  if (!dateString || typeof dateString !== 'string') {
    return false
  }

  // Tentar formato YYYY-MM-DD
  let date = new Date(dateString + 'T00:00:00')
  
  // Se inválido, tentar formato DD/MM/YYYY
  if (isNaN(date.getTime())) {
    const parts = dateString.split('/')
    if (parts.length === 3) {
      const [day, month, year] = parts
      date = new Date(year, month - 1, day)
    }
  }

  if (isNaN(date.getTime())) {
    return false
  }

  // Verificar se a data não está no futuro muito distante
  const maxDate = new Date()
  maxDate.setFullYear(maxDate.getFullYear() + 1)
  
  return date <= maxDate
}

/**
 * Parseia uma string de data para objeto Date
 * @param {string} dateString - Data em string
 * @returns {Date|null} Objeto Date ou null se inválido
 */
export function parseDate(dateString) {
  if (!dateString) return null
  
  // Tentar formato YYYY-MM-DD
  let date = new Date(dateString + 'T00:00:00')
  
  // Se inválido, tentar formato DD/MM/YYYY
  if (isNaN(date.getTime())) {
    const parts = dateString.split('/')
    if (parts.length === 3) {
      const [day, month, year] = parts
      date = new Date(year, month - 1, day)
    }
  }
  
  return isNaN(date.getTime()) ? null : date
}

/**
 * Formata data no padrão brasileiro (DD/MM/YYYY)
 * @param {string|Date} date - Data a formatar
 * @returns {string} Data formatada
 */
export function formatDateBR(date) {
  const d = typeof date === 'string' ? parseDate(date) : date
  if (!d) return ''
  
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  
  return `${day}/${month}/${year}`
}

/**
 * Formata data no padrão ISO (YYYY-MM-DD)
 * @param {string|Date} date - Data a formatar
 * @returns {string} Data formatada
 */
export function formatDateISO(date) {
  const d = typeof date === 'string' ? parseDate(date) : date
  if (!d) return ''
  
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  
  return `${year}-${month}-${day}`
}

/**
 * Obtém o nome do mês
 * @param {number} monthIndex - Índice do mês (0-11)
 * @param {boolean} short - Se deve retornar versão abreviada
 * @returns {string} Nome do mês
 */
export function getMonthName(monthIndex, short = false) {
  const months = short ? MONTHS_SHORT_PT : MONTHS_PT
  return months[monthIndex] || ''
}

/**
 * Obtém o ano de uma data
 * @param {string|Date} date - Data
 * @returns {number} Ano
 */
export function getYear(date) {
  const d = typeof date === 'string' ? parseDate(date) : date
  return d ? d.getFullYear() : 0
}

/**
 * Obtém o mês de uma data (0-11)
 * @param {string|Date} date - Data
 * @returns {number} Mês
 */
export function getMonth(date) {
  const d = typeof date === 'string' ? parseDate(date) : date
  return d ? d.getMonth() : 0
}

/**
 * Obtém o ano atual
 * @returns {number} Ano atual
 */
export function getCurrentYear() {
  return new Date().getFullYear()
}

/**
 * Obtém uma lista de anos únicos de um array de transações
 * @param {Array} transactions - Array de transações
 * @returns {number[]} Anos ordenados
 */
export function getUniqueYears(transactions) {
  const years = new Set()
  transactions.forEach(t => {
    const year = getYear(t.date)
    if (year) years.add(year)
  })
  return Array.from(years).sort((a, b) => a - b)
}

/**
 * Obtém a data de hoje no formato ISO
 * @returns {string} Data de hoje
 */
export function getTodayISO() {
  return formatDateISO(new Date())
}
