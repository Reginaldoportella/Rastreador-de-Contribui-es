/**
 * Utilitários para manipulação de datas
 */

import type { Transaction } from '@/types'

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
 */
export function isValidDate(dateString: string): boolean {
  if (!dateString || typeof dateString !== 'string') {
    return false
  }

  let date = new Date(dateString + 'T00:00:00')
  
  if (isNaN(date.getTime())) {
    const parts = dateString.split('/')
    if (parts.length === 3) {
      const [day, month, year] = parts
      date = new Date(Number(year), Number(month) - 1, Number(day))
    }
  }

  if (isNaN(date.getTime())) {
    return false
  }

  const maxDate = new Date()
  maxDate.setFullYear(maxDate.getFullYear() + 1)
  
  return date <= maxDate
}

/**
 * Parseia uma string de data para objeto Date
 */
export function parseDate(dateString: string): Date | null {
  if (!dateString) return null
  
  let date = new Date(dateString + 'T00:00:00')
  
  if (isNaN(date.getTime())) {
    const parts = dateString.split('/')
    if (parts.length === 3) {
      const [day, month, year] = parts
      date = new Date(Number(year), Number(month) - 1, Number(day))
    }
  }
  
  return isNaN(date.getTime()) ? null : date
}

/**
 * Formata data no padrão brasileiro (DD/MM/YYYY)
 */
export function formatDateBR(date: string | Date): string {
  const d = typeof date === 'string' ? parseDate(date) : date
  if (!d) return ''
  
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  
  return `${day}/${month}/${year}`
}

/**
 * Formata data no padrão ISO (YYYY-MM-DD)
 */
export function formatDateISO(date: string | Date): string {
  const d = typeof date === 'string' ? parseDate(date) : date
  if (!d) return ''
  
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  
  return `${year}-${month}-${day}`
}

/**
 * Obtém o nome do mês
 */
export function getMonthName(monthIndex: number, short: boolean = false): string {
  const months = short ? MONTHS_SHORT_PT : MONTHS_PT
  return months[monthIndex] || ''
}

/**
 * Obtém o ano de uma data
 */
export function getYear(date: string | Date): number {
  const d = typeof date === 'string' ? parseDate(date) : date
  return d ? d.getFullYear() : 0
}

/**
 * Obtém o mês de uma data (0-11)
 */
export function getMonth(date: string | Date): number {
  const d = typeof date === 'string' ? parseDate(date) : date
  return d ? d.getMonth() : 0
}

/**
 * Obtém o ano atual
 */
export function getCurrentYear(): number {
  return new Date().getFullYear()
}

/**
 * Obtém uma lista de anos únicos de um array de transações
 */
export function getUniqueYears(transactions: Transaction[]): number[] {
  const years = new Set<number>()
  transactions.forEach(t => {
    const year = getYear(t.date)
    if (year) years.add(year)
  })
  return Array.from(years).sort((a, b) => a - b)
}

/**
 * Obtém a data de hoje no formato ISO
 */
export function getTodayISO(): string {
  return formatDateISO(new Date())
}
