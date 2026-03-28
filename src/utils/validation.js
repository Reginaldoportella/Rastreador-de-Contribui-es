/**
 * Utilitários para validação de dados
 */

import { isValidDate } from './date'

/**
 * Valida os campos de uma transação
 * @param {object} transaction - Dados da transação
 * @returns {object} { isValid: boolean, errors: string[] }
 */
export function validateTransaction(transaction) {
  const errors = []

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
  if (transaction.amount === undefined || transaction.amount === null || transaction.amount === '') {
    errors.push('O valor da contribuição é obrigatório')
  } else {
    const amount = parseFloat(transaction.amount)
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
 * @param {any} value - Valor a validar
 * @returns {boolean} Se é numérico
 */
export function isNumeric(value) {
  if (typeof value === 'number') {
    return !isNaN(value) && isFinite(value)
  }
  if (typeof value === 'string') {
    // Aceita formatos: 123, 123.45, 123,45
    const cleaned = value.replace(',', '.')
    return !isNaN(parseFloat(cleaned)) && isFinite(parseFloat(cleaned))
  }
  return false
}

/**
 * Valida se uma string não está vazia
 * @param {string} value - Valor a validar
 * @returns {boolean} Se não está vazia
 */
export function isNotEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * Sanitiza uma string removendo caracteres perigosos
 * @param {string} value - Valor a sanitizar
 * @returns {string} Valor sanitizado
 */
export function sanitizeString(value) {
  if (typeof value !== 'string') return ''
  return value
    .replace(/[<>]/g, '')
    .trim()
}

/**
 * Sanitiza um valor numérico
 * @param {any} value - Valor a sanitizar
 * @returns {number} Valor numérico
 */
export function sanitizeNumber(value) {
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
