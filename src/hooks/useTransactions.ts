'use client'

import { useState, useEffect, useCallback } from 'react'
import { Transaction, TransactionFilters } from '@/types'
import { getTransactions } from '@/services/transactions'
import { getCurrentMonthYear } from '@/utils/format'

export function useTransactions(initialFilters?: TransactionFilters) {
  const { month, year } = getCurrentMonthYear()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<TransactionFilters>(
    initialFilters ?? { month, year }
  )

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getTransactions(filters)
      setTransactions(data)
    } catch (err) {
      setError('Erro ao carregar transações')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  return { transactions, loading, error, filters, setFilters, reload: load }
}
