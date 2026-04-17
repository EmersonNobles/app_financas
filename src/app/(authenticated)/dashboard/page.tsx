'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Wallet, CreditCard, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SummaryCard } from '@/components/dashboard/SummaryCard'
import { ExpensePieChart } from '@/components/dashboard/ExpensePieChart'
import { PeriodFilter } from '@/components/dashboard/PeriodFilter'
import { TransactionForm } from '@/components/transactions/TransactionForm'
import { getDashboardData } from '@/services/transactions'
import { getCurrentMonthYear, formatCurrency } from '@/utils/format'
import { CATEGORY_COLORS } from '@/utils/constants'
import { Transaction } from '@/types'

export default function DashboardPage() {
  const { month: m, year: y } = getCurrentMonthYear()
  const [month, setMonth] = useState(m)
  const [year, setYear] = useState(y)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const data = await getDashboardData(month, year)
      setTransactions(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [month, year])

  function handlePeriodChange(newMonth: number, newYear: number) {
    setMonth(newMonth)
    setYear(newYear)
  }

  const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const balance = income - expenses
  const creditCardTotal = transactions
    .filter((t) => t.type === 'expense' && t.payment_method === 'credit_card')
    .reduce((s, t) => s + t.amount, 0)

  const expensesByCategory = Object.entries(
    transactions
      .filter((t) => t.type === 'expense')
      .reduce<Record<string, number>>((acc, t) => {
        const name = (t as Transaction & { category?: { name: string } }).category?.name ?? 'Outros'
        acc[name] = (acc[name] ?? 0) + t.amount
        return acc
      }, {})
  )
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="h-9 w-40 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-3 flex-wrap">
          <PeriodFilter month={month} year={year} onChange={handlePeriodChange} />
          <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700 gap-2">
            <Plus className="h-4 w-4" />
            Nova transação
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total de Receitas"
          value={formatCurrency(income)}
          valueColor="text-green-600"
          icon={<TrendingUp className="h-5 w-5 text-green-600" />}
        />
        <SummaryCard
          title="Total de Despesas"
          value={formatCurrency(expenses)}
          valueColor="text-red-600"
          icon={<TrendingDown className="h-5 w-5 text-red-600" />}
        />
        <SummaryCard
          title="Saldo do Período"
          value={formatCurrency(balance)}
          valueColor={balance >= 0 ? 'text-green-600' : 'text-red-600'}
          icon={<Wallet className="h-5 w-5 text-blue-600" />}
          subtitle={balance < 0 ? 'Despesas maiores que receitas' : undefined}
        />
        <SummaryCard
          title="Cartão de Crédito"
          value={formatCurrency(creditCardTotal)}
          valueColor="text-orange-600"
          icon={<CreditCard className="h-5 w-5 text-orange-600" />}
          subtitle="Total do período"
        />
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Despesas por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <ExpensePieChart data={expensesByCategory} />
        </CardContent>
      </Card>

      {/* Recent transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transações do Período</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-center text-gray-400 py-8 text-sm">
              Nenhuma transação encontrada neste período.
            </p>
          ) : (
            <div className="space-y-2">
              {transactions.slice(0, 8).map((t) => (
                <div key={t.id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium">{t.description}</p>
                    <p className="text-xs text-gray-400">{(t as Transaction & { category?: { name: string } }).category?.name} · {t.date}</p>
                  </div>
                  <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Nova Transação</DialogTitle>
          </DialogHeader>
          <TransactionForm
            onSuccess={() => { setShowForm(false); load() }}
            onCancel={() => setShowForm(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
