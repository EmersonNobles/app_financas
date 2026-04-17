'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PeriodFilter } from '@/components/dashboard/PeriodFilter'
import { getProjections } from '@/services/transactions'
import { Transaction } from '@/types'
import { formatCurrency, getCurrentMonthYear, formatDate } from '@/utils/format'
import { BILLING_TYPE_LABELS } from '@/utils/constants'

export default function ProjectionsPage() {
  const { month: m, year: y } = getCurrentMonthYear()
  const [month, setMonth] = useState(m)
  const [year, setYear] = useState(y)
  const [projections, setProjections] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const data = await getProjections(month, year)
      setProjections(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [month, year])

  const totalProjectedExpenses = projections
    .filter((t) => t.type === 'expense')
    .reduce((s, t) => s + t.amount, 0)

  const totalProjectedIncome = projections
    .filter((t) => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projeções Financeiras</h1>
          <p className="text-sm text-gray-500 mt-1">Estimativas de receitas e despesas futuras</p>
        </div>
        <PeriodFilter month={month} year={year} onChange={(m, y) => { setMonth(m); setYear(y) }} />
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-green-50 rounded-xl">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Receitas Projetadas</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalProjectedIncome)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-red-50 rounded-xl">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Despesas Projetadas</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(totalProjectedExpenses)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projections list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Projeções do período — {projections.length} item{projections.length !== 1 ? 'ns' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : projections.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Calendar className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">Nenhuma projeção neste período</p>
              <p className="text-sm mt-1">Projeções aparecem ao cadastrar transações fixas, recorrentes ou parceladas</p>
            </div>
          ) : (
            <div className="divide-y">
              {projections.map((t) => (
                <div key={t.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${t.type === 'income' ? 'bg-green-50' : 'bg-red-50'}`}>
                      {t.type === 'income'
                        ? <TrendingUp className="h-4 w-4 text-green-600" />
                        : <TrendingDown className="h-4 w-4 text-red-600" />
                      }
                    </div>
                    <div>
                      <p className="font-medium text-sm">{t.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-500">{formatDate(t.date)}</span>
                        <Badge variant="outline" className="text-xs py-0 text-yellow-700 border-yellow-300 bg-yellow-50">
                          Projeção
                        </Badge>
                        <Badge variant="secondary" className="text-xs py-0">
                          {BILLING_TYPE_LABELS[t.billing_type]}
                        </Badge>
                        {t.installment_current && t.installment_total && (
                          <span className="text-xs text-gray-400">
                            {t.installment_current}/{t.installment_total}x
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className={`font-semibold text-sm ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
