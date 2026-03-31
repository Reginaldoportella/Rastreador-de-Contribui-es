/**
 * Use Case: CalculateStatistics
 * Calcula estatísticas das transações.
 */

import { Transaction } from '../../entities'
import { ITransactionRepository } from '../../repositories'

export interface MonthlyData {
  month: string
  total: number
  count: number
}

export interface YearlyData {
  year: number
  total: number
  count: number
}

export interface CategoryData {
  category: string
  total: number
  count: number
  percentage: number
}

export interface StatisticsOutput {
  totalAmount: number
  totalCount: number
  averageAmount: number
  monthlyData: MonthlyData[]
  yearlyData: YearlyData[]
  categoryData: CategoryData[]
  currentYearTotal: number
  currentMonthTotal: number
  yearOverYearChange: number
}

export class CalculateStatisticsUseCase {
  constructor(private readonly repository: ITransactionRepository) {}

  async execute(userId: string): Promise<StatisticsOutput> {
    const transactions = await this.repository.findAll(userId)
    
    if (transactions.length === 0) {
      return this.emptyStatistics()
    }

    const totalAmount = this.calculateTotal(transactions)
    const totalCount = transactions.length
    const averageAmount = totalAmount / totalCount

    const monthlyData = this.calculateMonthlyData(transactions)
    const yearlyData = this.calculateYearlyData(transactions)
    const categoryData = this.calculateCategoryData(transactions, totalAmount)

    const currentYear = new Date().getFullYear()
    const currentMonth = new Date().getMonth() + 1
    const previousYear = currentYear - 1

    const currentYearTotal = yearlyData.find(y => y.year === currentYear)?.total || 0
    const previousYearTotal = yearlyData.find(y => y.year === previousYear)?.total || 0
    
    const currentMonthTotal = monthlyData.find(m => {
      const [year, month] = m.month.split('-').map(Number)
      return year === currentYear && month === currentMonth
    })?.total || 0

    const yearOverYearChange = previousYearTotal > 0 
      ? ((currentYearTotal - previousYearTotal) / previousYearTotal) * 100 
      : 0

    return {
      totalAmount,
      totalCount,
      averageAmount,
      monthlyData,
      yearlyData,
      categoryData,
      currentYearTotal,
      currentMonthTotal,
      yearOverYearChange
    }
  }

  private emptyStatistics(): StatisticsOutput {
    return {
      totalAmount: 0,
      totalCount: 0,
      averageAmount: 0,
      monthlyData: [],
      yearlyData: [],
      categoryData: [],
      currentYearTotal: 0,
      currentMonthTotal: 0,
      yearOverYearChange: 0
    }
  }

  private calculateTotal(transactions: Transaction[]): number {
    return transactions.reduce((sum, t) => sum + t.amount, 0)
  }

  private calculateMonthlyData(transactions: Transaction[]): MonthlyData[] {
    const byMonth = new Map<string, { total: number; count: number }>()

    transactions.forEach(t => {
      const date = new Date(t.date)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      
      const existing = byMonth.get(key) || { total: 0, count: 0 }
      byMonth.set(key, {
        total: existing.total + t.amount,
        count: existing.count + 1
      })
    })

    return Array.from(byMonth.entries())
      .map(([month, data]) => ({
        month,
        total: data.total,
        count: data.count
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
  }

  private calculateYearlyData(transactions: Transaction[]): YearlyData[] {
    const byYear = new Map<number, { total: number; count: number }>()

    transactions.forEach(t => {
      const year = new Date(t.date).getFullYear()
      
      const existing = byYear.get(year) || { total: 0, count: 0 }
      byYear.set(year, {
        total: existing.total + t.amount,
        count: existing.count + 1
      })
    })

    return Array.from(byYear.entries())
      .map(([year, data]) => ({
        year,
        total: data.total,
        count: data.count
      }))
      .sort((a, b) => a.year - b.year)
  }

  private calculateCategoryData(transactions: Transaction[], total: number): CategoryData[] {
    const byCategory = new Map<string, { total: number; count: number }>()

    transactions.forEach(t => {
      const category = t.category || 'other'
      
      const existing = byCategory.get(category) || { total: 0, count: 0 }
      byCategory.set(category, {
        total: existing.total + t.amount,
        count: existing.count + 1
      })
    })

    return Array.from(byCategory.entries())
      .map(([category, data]) => ({
        category,
        total: data.total,
        count: data.count,
        percentage: total > 0 ? (data.total / total) * 100 : 0
      }))
      .sort((a, b) => b.total - a.total)
  }
}
