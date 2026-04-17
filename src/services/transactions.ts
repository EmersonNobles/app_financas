import { createClient } from '@/lib/supabase/client'
import { Transaction, CreateTransactionInput, TransactionFilters } from '@/types'
import { getMonthDateRange } from '@/utils/format'
import { v4 as uuidv4 } from 'uuid'

export async function getTransactions(filters: TransactionFilters = {}): Promise<Transaction[]> {
  const supabase = createClient()
  let query = supabase
    .from('transactions')
    .select('*, category:categories(*), card:cards(*)')
    .eq('is_projection', false)
    .order('date', { ascending: false })

  if (filters.month && filters.year) {
    const { start, end } = getMonthDateRange(filters.month, filters.year)
    query = query.gte('date', start).lte('date', end)
  }

  if (filters.category_id) {
    query = query.eq('category_id', filters.category_id)
  }

  if (filters.search) {
    query = query.ilike('description', `%${filters.search}%`)
  }

  if (filters.type) {
    query = query.eq('type', filters.type)
  }

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getAllTransactionsIncludingProjections(
  filters: TransactionFilters = {}
): Promise<Transaction[]> {
  const supabase = createClient()
  let query = supabase
    .from('transactions')
    .select('*, category:categories(*), card:cards(*)')
    .order('date', { ascending: true })

  if (filters.month && filters.year) {
    const { start, end } = getMonthDateRange(filters.month, filters.year)
    query = query.gte('date', start).lte('date', end)
  }

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createTransaction(input: CreateTransactionInput): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuário não autenticado')

  if (input.billing_type === 'installment' && input.installment_total) {
    const groupId = uuidv4()
    const installmentAmount = input.amount / input.installment_total
    const baseDate = new Date(input.date + 'T12:00:00')
    const records = []

    for (let i = 0; i < input.installment_total; i++) {
      const installmentDate = new Date(baseDate)
      installmentDate.setMonth(baseDate.getMonth() + i)
      const dateStr = installmentDate.toISOString().split('T')[0]

      records.push({
        user_id: user.id,
        type: input.type,
        amount: Math.round(installmentAmount * 100) / 100,
        date: dateStr,
        description: input.description,
        category_id: input.category_id,
        billing_type: input.billing_type,
        payment_method: input.payment_method,
        card_id: input.card_id ?? null,
        installment_total: input.installment_total,
        installment_current: i + 1,
        installment_group_id: groupId,
        is_projection: i > 0,
        recurrence_group_id: null,
      })
    }

    const { error } = await supabase.from('transactions').insert(records)
    if (error) throw error
  } else if (input.billing_type === 'fixed' || input.billing_type === 'recurring') {
    const groupId = uuidv4()
    const baseDate = new Date(input.date + 'T12:00:00')
    const records = []

    // Create 12 months of projections
    for (let i = 0; i < 13; i++) {
      const projDate = new Date(baseDate)
      projDate.setMonth(baseDate.getMonth() + i)
      const dateStr = projDate.toISOString().split('T')[0]

      records.push({
        user_id: user.id,
        type: input.type,
        amount: input.amount,
        date: dateStr,
        description: input.description,
        category_id: input.category_id,
        billing_type: input.billing_type,
        payment_method: input.payment_method,
        card_id: input.card_id ?? null,
        installment_total: null,
        installment_current: null,
        installment_group_id: null,
        is_projection: i > 0,
        recurrence_group_id: groupId,
      })
    }

    const { error } = await supabase.from('transactions').insert(records)
    if (error) throw error
  } else {
    const { error } = await supabase.from('transactions').insert({
      user_id: user.id,
      type: input.type,
      amount: input.amount,
      date: input.date,
      description: input.description,
      category_id: input.category_id,
      billing_type: input.billing_type,
      payment_method: input.payment_method,
      card_id: input.card_id ?? null,
      installment_total: null,
      installment_current: null,
      installment_group_id: null,
      is_projection: false,
      recurrence_group_id: null,
    })
    if (error) throw error
  }
}

export async function updateTransaction(
  id: string,
  updates: Partial<CreateTransactionInput>
): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase
    .from('transactions')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function updateRecurringTransaction(
  transaction: Transaction,
  updates: Partial<CreateTransactionInput>,
  scope: 'single' | 'this_and_next' | 'all'
): Promise<void> {
  const supabase = createClient()

  if (scope === 'single') {
    await updateTransaction(transaction.id, updates)
  } else if (scope === 'this_and_next' && transaction.recurrence_group_id) {
    const { error } = await supabase
      .from('transactions')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('recurrence_group_id', transaction.recurrence_group_id)
      .gte('date', transaction.date)
    if (error) throw error
  } else if (scope === 'all' && transaction.recurrence_group_id) {
    const { error } = await supabase
      .from('transactions')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('recurrence_group_id', transaction.recurrence_group_id)
    if (error) throw error
  }
}

export async function deleteTransaction(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('transactions').delete().eq('id', id)
  if (error) throw error
}

export async function deleteInstallments(
  transaction: Transaction,
  scope: 'single' | 'all_remaining'
): Promise<void> {
  const supabase = createClient()

  if (scope === 'single') {
    await deleteTransaction(transaction.id)
  } else if (scope === 'all_remaining' && transaction.installment_group_id) {
    const today = new Date().toISOString().split('T')[0]
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('installment_group_id', transaction.installment_group_id)
      .gte('date', today)
    if (error) throw error
  }
}

export async function deleteRecurring(
  transaction: Transaction,
  scope: 'single' | 'this_and_next'
): Promise<void> {
  const supabase = createClient()

  if (scope === 'single') {
    await deleteTransaction(transaction.id)
  } else if (scope === 'this_and_next' && transaction.recurrence_group_id) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('recurrence_group_id', transaction.recurrence_group_id)
      .gte('date', transaction.date)
    if (error) throw error
  }
}

export async function getDashboardData(month: number, year: number) {
  const supabase = createClient()
  const { start, end } = getMonthDateRange(month, year)

  const { data, error } = await supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .eq('is_projection', false)
    .gte('date', start)
    .lte('date', end)

  if (error) throw error
  return data ?? []
}

export async function getProjections(month: number, year: number): Promise<Transaction[]> {
  const supabase = createClient()
  const { start, end } = getMonthDateRange(month, year)

  const { data, error } = await supabase
    .from('transactions')
    .select('*, category:categories(*), card:cards(*)')
    .eq('is_projection', true)
    .gte('date', start)
    .lte('date', end)
    .order('date', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function getInvoiceTransactions(
  cardId: string,
  month: number,
  year: number
): Promise<Transaction[]> {
  const supabase = createClient()
  const { data: cardData } = await supabase
    .from('cards')
    .select('closing_day')
    .eq('id', cardId)
    .single()

  const closingDay = cardData?.closing_day ?? 1

  // Calculate billing period
  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  const startDate = `${prevYear}-${String(prevMonth).padStart(2, '0')}-${String(closingDay + 1).padStart(2, '0')}`
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(closingDay).padStart(2, '0')}`

  const { data, error } = await supabase
    .from('transactions')
    .select('*, category:categories(*)')
    .eq('card_id', cardId)
    .eq('payment_method', 'credit_card')
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: true })

  if (error) throw error
  return data ?? []
}
