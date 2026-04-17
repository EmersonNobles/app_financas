export type TransactionType = 'income' | 'expense'
export type BillingType = 'fixed' | 'recurring' | 'installment' | 'one_time'
export type PaymentMethod = 'credit_card' | 'debit_card' | 'pix' | 'cash' | 'bank_transfer' | 'boleto'
export type CardType = 'credit' | 'debit'
export type CategoryType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  type: CategoryType
  created_at: string
}

export interface Card {
  id: string
  user_id: string
  name: string
  bank: string
  card_type: CardType
  closing_day: number | null
  due_day: number | null
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  amount: number
  date: string
  description: string
  category_id: string
  billing_type: BillingType
  payment_method: PaymentMethod
  card_id: string | null
  installment_total: number | null
  installment_current: number | null
  installment_group_id: string | null
  is_projection: boolean
  recurrence_group_id: string | null
  created_at: string
  updated_at: string
  category?: Category
  card?: Card
}

export interface Invoice {
  id: string
  user_id: string
  card_id: string
  reference_month: number
  reference_year: number
  due_date: string
  total_amount: number
  created_at: string
  card?: Card
  transactions?: Transaction[]
}

export interface DashboardSummary {
  totalIncome: number
  totalExpenses: number
  balance: number
  expensesByCategory: { category: string; amount: number; color: string }[]
}

export interface TransactionFilters {
  month?: number
  year?: number
  category_id?: string
  search?: string
  type?: TransactionType
}

export interface CreateTransactionInput {
  type: TransactionType
  amount: number
  date: string
  description: string
  category_id: string
  billing_type: BillingType
  payment_method: PaymentMethod
  card_id?: string
  installment_total?: number
}

export interface CreateCardInput {
  name: string
  bank: string
  card_type: CardType
  closing_day?: number
  due_day?: number
}
