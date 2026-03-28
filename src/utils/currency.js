/**
 * Utilitários para manipulação de valores monetários
 * Implementado sem uso de bibliotecas externas conforme requisitos
 */

/**
 * Formata um número como moeda brasileira (BRL)
 * @param {number} value - Valor a ser formatado
 * @returns {string} Valor formatado como moeda
 */
export function formatCurrency(value) {
  if (typeof value !== 'number' || isNaN(value)) {
    return 'R$ 0,00'
  }

  const isNegative = value < 0
  const absoluteValue = Math.abs(value)
  
  // Arredondar para 2 casas decimais
  const rounded = Math.round(absoluteValue * 100) / 100
  
  // Separar parte inteira e decimal
  const parts = rounded.toFixed(2).split('.')
  const integerPart = parts[0]
  const decimalPart = parts[1]
  
  // Adicionar separadores de milhar
  let formattedInteger = ''
  const digits = integerPart.split('').reverse()
  
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && i % 3 === 0) {
      formattedInteger = '.' + formattedInteger
    }
    formattedInteger = digits[i] + formattedInteger
  }
  
  const formatted = `R$ ${formattedInteger},${decimalPart}`
  return isNegative ? `-${formatted}` : formatted
}

/**
 * Converte string para número, tratando formatos brasileiros
 * @param {string} value - Valor em string
 * @returns {number} Valor numérico
 */
export function parseCurrency(value) {
  if (typeof value === 'number') {
    return value
  }
  
  if (typeof value !== 'string') {
    return 0
  }
  
  // Remove R$, espaços e pontos de milhar
  let cleaned = value
    .replace(/R\$\s*/g, '')
    .replace(/\s/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
  
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? 0 : parsed
}

/**
 * Soma valores monetários com precisão
 * @param {...number} values - Valores a serem somados
 * @returns {number} Soma dos valores
 */
export function sumMoney(...values) {
  // Usando centavos para evitar erros de ponto flutuante
  const sumInCents = values.reduce((acc, val) => {
    const cents = Math.round((val || 0) * 100)
    return acc + cents
  }, 0)
  
  return sumInCents / 100
}

/**
 * Subtrai valores monetários com precisão
 * @param {number} a - Valor inicial
 * @param {number} b - Valor a subtrair
 * @returns {number} Diferença
 */
export function subtractMoney(a, b) {
  const aCents = Math.round((a || 0) * 100)
  const bCents = Math.round((b || 0) * 100)
  return (aCents - bCents) / 100
}

/**
 * Multiplica valor monetário com precisão
 * @param {number} value - Valor base
 * @param {number} multiplier - Multiplicador
 * @returns {number} Produto
 */
export function multiplyMoney(value, multiplier) {
  const cents = Math.round((value || 0) * 100)
  const result = Math.round(cents * multiplier)
  return result / 100
}

/**
 * Divide valor monetário com precisão
 * @param {number} value - Valor a dividir
 * @param {number} divisor - Divisor
 * @returns {number} Quociente
 */
export function divideMoney(value, divisor) {
  if (divisor === 0) return 0
  const cents = Math.round((value || 0) * 100)
  return Math.round(cents / divisor) / 100
}

/**
 * Calcula média de valores monetários
 * @param {number[]} values - Array de valores
 * @returns {number} Média
 */
export function averageMoney(values) {
  if (!values || values.length === 0) return 0
  const sum = sumMoney(...values)
  return divideMoney(sum, values.length)
}

/**
 * Calcula variação percentual entre dois valores
 * @param {number} oldValue - Valor antigo
 * @param {number} newValue - Valor novo
 * @returns {number} Variação percentual
 */
export function percentageChange(oldValue, newValue) {
  if (oldValue === 0) {
    return newValue > 0 ? 100 : 0
  }
  return ((newValue - oldValue) / Math.abs(oldValue)) * 100
}

/**
 * Formata número como percentual
 * @param {number} value - Valor percentual
 * @param {number} decimals - Casas decimais
 * @returns {string} Valor formatado
 */
export function formatPercentage(value, decimals = 1) {
  if (typeof value !== 'number' || isNaN(value)) {
    return '0%'
  }
  const rounded = value.toFixed(decimals)
  return `${rounded}%`
}

/**
 * Formata número abreviado (ex: 1.5K, 2.3M)
 * @param {number} value - Valor a formatar
 * @returns {string} Valor abreviado
 */
export function formatCompact(value) {
  if (typeof value !== 'number' || isNaN(value)) {
    return '0'
  }
  
  const absValue = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  
  if (absValue >= 1000000) {
    return sign + (absValue / 1000000).toFixed(1) + 'M'
  }
  if (absValue >= 1000) {
    return sign + (absValue / 1000).toFixed(1) + 'K'
  }
  return sign + absValue.toFixed(0)
}
