/**
 * Utilitários para validação de dados
 */

import { isValidDate } from './date'
import type { Transaction, ValidationResult } from '@/types'

/**
 * Valida os campos de uma transação
 */
export function validateTransaction(transaction: Partial<Transaction>): ValidationResult {
  const errors: string[] = []

  // Validar data
  if (!transaction.date) {
    errors.push('A data da transação é obrigatória')
  } else if (!isValidDate(transaction.date)) {
    errors.push('Data inválida. Use o formato DD/MM/AAAA ou selecione no calendário')
  }

  // Validar beneficiário
  if (!transaction.beneficiary || transaction.beneficiary.trim() === '') {
    errors.push('O nome do beneficiário é obrigatório')
  } else if (transaction.beneficiary.trim().length < 2) {
    errors.push('O nome do beneficiário deve ter pelo menos 2 caracteres')
  }

  // Validar valor
  if (transaction.amount === undefined || transaction.amount === null) {
    errors.push('O valor da contribuição é obrigatório')
  } else {
    const amount = typeof transaction.amount === 'string' 
      ? parseFloat(transaction.amount) 
      : transaction.amount
    if (isNaN(amount)) {
      errors.push('O campo valor deve conter apenas números')
    } else if (amount <= 0) {
      errors.push('O valor da contribuição deve ser maior que zero')
    } else if (amount > 1000000000) {
      errors.push('O valor da contribuição excede o limite máximo')
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Valida se um valor é numérico
 */
export function isNumeric(value: unknown): boolean {
  if (typeof value === 'number') {
    return !isNaN(value) && isFinite(value)
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(',', '.')
    return !isNaN(parseFloat(cleaned)) && isFinite(parseFloat(cleaned))
  }
  return false
}

/**
 * Valida se uma string não está vazia
 */
export function isNotEmpty(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * Sanitiza uma string removendo caracteres perigosos
 */
export function sanitizeString(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[<>]/g, '')
    .trim()
}

/**
 * Sanitiza um valor numérico
 */
export function sanitizeNumber(value: unknown): number {
  if (typeof value === 'number') {
    return isNaN(value) ? 0 : value
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(',', '.').replace(/[^\d.-]/g, '')
    const parsed = parseFloat(cleaned)
    return isNaN(parsed) ? 0 : parsed
  }
  return 0
}
