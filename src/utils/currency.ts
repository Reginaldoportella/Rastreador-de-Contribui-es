/**
 * Utilitários para manipulação de valores monetários
 */

/**
 * Formata um número como moeda brasileira (BRL)
 */
export function formatCurrency(value: number): string {
  if (typeof value !== 'number' || isNaN(value)) {
    return 'R$ 0,00'
  }

  const isNegative = value < 0
  const absoluteValue = Math.abs(value)
  
  const rounded = Math.round(absoluteValue * 100) / 100
  const parts = rounded.toFixed(2).split('.')
  const integerPart = parts[0]
  const decimalPart = parts[1]
  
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
 */
export function parseCurrency(value: string | number): number {
  if (typeof value === 'number') {
    return value
  }
  
  if (typeof value !== 'string') {
    return 0
  }
  
  const cleaned = value
    .replace(/R\$\s*/g, '')
    .replace(/\s/g, '')
    .replace(/\./g, '')
    .replace(',', '.')
  
  const parsed = parseFloat(cleaned)
  return isNaN(parsed) ? 0 : parsed
}

/**
 * Soma valores monetários com precisão
 */
export function sumMoney(...values: number[]): number {
  const sumInCents = values.reduce((acc, val) => {
    const cents = Math.round((val || 0) * 100)
    return acc + cents
  }, 0)
  
  return sumInCents / 100
}

/**
 * Subtrai valores monetários com precisão
 */
export function subtractMoney(a: number, b: number): number {
  const aCents = Math.round((a || 0) * 100)
  const bCents = Math.round((b || 0) * 100)
  return (aCents - bCents) / 100
}

/**
 * Multiplica valor monetário com precisão
 */
export function multiplyMoney(value: number, multiplier: number): number {
  const cents = Math.round((value || 0) * 100)
  const result = Math.round(cents * multiplier)
  return result / 100
}

/**
 * Divide valor monetário com precisão
 */
export function divideMoney(value: number, divisor: number): number {
  if (divisor === 0) return 0
  const cents = Math.round((value || 0) * 100)
  return Math.round(cents / divisor) / 100
}

/**
 * Calcula média de valores monetários
 */
export function averageMoney(values: number[]): number {
  if (!values || values.length === 0) return 0
  const sum = sumMoney(...values)
  return divideMoney(sum, values.length)
}

/**
 * Calcula variação percentual entre dois valores
 */
export function percentageChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) {
    return newValue > 0 ? 100 : 0
  }
  return ((newValue - oldValue) / Math.abs(oldValue)) * 100
}

/**
 * Formata número como percentual
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  if (typeof value !== 'number' || isNaN(value)) {
    return '0%'
  }
  return `${value.toFixed(decimals)}%`
}
