/**
 * Domain Entity: Transaction
 * Representa uma transação/contribuição no domínio da aplicação.
 * Esta entidade é independente de frameworks e infraestrutura.
 */

export interface TransactionProps {
  id: string
  date: string
  beneficiary: string
  amount: number
  memo: string
  category: string
  tags: string[]
  notes: string
  isRecurring: boolean
  recurringDay?: number | null
  receiptUrl?: string | null
}

export class Transaction {
  readonly id: string
  readonly date: string
  readonly beneficiary: string
  readonly amount: number
  readonly memo: string
  readonly category: string
  readonly tags: string[]
  readonly notes: string
  readonly isRecurring: boolean
  readonly recurringDay: number | null
  readonly receiptUrl: string | null

  private constructor(props: TransactionProps) {
    this.id = props.id
    this.date = props.date
    this.beneficiary = props.beneficiary
    this.amount = props.amount
    this.memo = props.memo
    this.category = props.category || 'other'
    this.tags = props.tags || []
    this.notes = props.notes || ''
    this.isRecurring = props.isRecurring || false
    this.recurringDay = props.recurringDay ?? null
    this.receiptUrl = props.receiptUrl ?? null
  }

  static create(props: TransactionProps): Transaction {
    return new Transaction(props)
  }

  static createNew(props: Omit<TransactionProps, 'id'>): Transaction {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2)
    return new Transaction({ ...props, id })
  }

  update(props: Partial<Omit<TransactionProps, 'id'>>): Transaction {
    return new Transaction({
      id: this.id,
      date: props.date ?? this.date,
      beneficiary: props.beneficiary ?? this.beneficiary,
      amount: props.amount ?? this.amount,
      memo: props.memo ?? this.memo,
      category: props.category ?? this.category,
      tags: props.tags ?? this.tags,
      notes: props.notes ?? this.notes,
      isRecurring: props.isRecurring ?? this.isRecurring,
      recurringDay: props.recurringDay !== undefined ? props.recurringDay : this.recurringDay,
      receiptUrl: props.receiptUrl !== undefined ? props.receiptUrl : this.receiptUrl
    })
  }

  toPlainObject(): TransactionProps {
    return {
      id: this.id,
      date: this.date,
      beneficiary: this.beneficiary,
      amount: this.amount,
      memo: this.memo,
      category: this.category,
      tags: this.tags,
      notes: this.notes,
      isRecurring: this.isRecurring,
      recurringDay: this.recurringDay,
      receiptUrl: this.receiptUrl
    }
  }

  // Métodos de domínio
  get year(): number {
    return new Date(this.date).getFullYear()
  }

  get month(): number {
    return new Date(this.date).getMonth() + 1
  }

  isInDateRange(startDate?: string, endDate?: string): boolean {
    if (startDate && this.date < startDate) return false
    if (endDate && this.date > endDate) return false
    return true
  }

  hasCategory(category: string): boolean {
    return this.category === category
  }

  hasAnyTag(tags: string[]): boolean {
    if (tags.length === 0) return true
    return tags.some(tag => this.tags.includes(tag))
  }

  matchesSearch(search: string): boolean {
    if (!search) return true
    const lowerSearch = search.toLowerCase()
    return (
      this.beneficiary.toLowerCase().includes(lowerSearch) ||
      this.memo.toLowerCase().includes(lowerSearch) ||
      this.notes.toLowerCase().includes(lowerSearch)
    )
  }

  isAmountInRange(min?: number, max?: number): boolean {
    if (min !== undefined && this.amount < min) return false
    if (max !== undefined && this.amount > max) return false
    return true
  }
}
