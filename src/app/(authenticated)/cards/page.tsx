'use client'

import { useState } from 'react'
import { Plus, CreditCard, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CardForm } from '@/components/cards/CardForm'
import { PeriodFilter } from '@/components/dashboard/PeriodFilter'
import { useCards } from '@/hooks/useCards'
import { deleteCard } from '@/services/cards'
import { getInvoiceTransactions } from '@/services/transactions'
import { formatCurrency, getCurrentMonthYear } from '@/utils/format'
import { Transaction } from '@/types'
import { toast } from 'sonner'

export default function CardsPage() {
  const { month: m, year: y } = getCurrentMonthYear()
  const [month, setMonth] = useState(m)
  const [year, setYear] = useState(y)
  const [showForm, setShowForm] = useState(false)
  const [expandedCard, setExpandedCard] = useState<string | null>(null)
  const [invoiceTransactions, setInvoiceTransactions] = useState<Record<string, Transaction[]>>({})
  const { cards, loading, reload } = useCards()

  async function toggleCard(cardId: string) {
    if (expandedCard === cardId) {
      setExpandedCard(null)
      return
    }
    setExpandedCard(cardId)
    try {
      const txs = await getInvoiceTransactions(cardId, month, year)
      setInvoiceTransactions((prev) => ({ ...prev, [cardId]: txs }))
    } catch {
      toast.error('Erro ao carregar fatura')
    }
  }

  async function handleDeleteCard(id: string) {
    if (!confirm('Tem certeza que deseja excluir este cartão?')) return
    try {
      await deleteCard(id)
      toast.success('Cartão excluído')
      reload()
    } catch {
      toast.error('Erro ao excluir cartão')
    }
  }

  function handlePeriodChange(newMonth: number, newYear: number) {
    setMonth(newMonth)
    setYear(newYear)
    setExpandedCard(null)
    setInvoiceTransactions({})
  }

  const creditCards = cards.filter((c) => c.card_type === 'credit')
  const debitCards = cards.filter((c) => c.card_type === 'debit')

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Cartões & Faturas</h1>
        <Button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700 gap-2">
          <Plus className="h-4 w-4" />
          Novo cartão
        </Button>
      </div>

      {/* Credit Cards & Invoices */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Cartões de Crédito</h2>
          <PeriodFilter month={month} year={year} onChange={handlePeriodChange} />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : creditCards.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-400">
              <CreditCard className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>Nenhum cartão de crédito cadastrado</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {creditCards.map((card) => {
              const txs = invoiceTransactions[card.id] ?? []
              const total = txs.reduce((s, t) => s + t.amount, 0)
              const isExpanded = expandedCard === card.id

              return (
                <Card key={card.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg">
                          <CreditCard className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold">{card.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-500">{card.bank}</span>
                            {card.closing_day && (
                              <span className="text-xs text-gray-400">· Fecha dia {card.closing_day}</span>
                            )}
                            {card.due_day && (
                              <span className="text-xs text-gray-400">· Vence dia {card.due_day}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleCard(card.id)}
                          className="gap-1 text-sm"
                        >
                          {isExpanded ? 'Ocultar' : 'Ver fatura'}
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteCard(card.id)}>
                          <Trash2 className="h-4 w-4 text-gray-400" />
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 border-t pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-sm font-medium text-gray-700">
                            Fatura — {txs.length} transaç{txs.length !== 1 ? 'ões' : 'ão'}
                          </p>
                          <span className="font-bold text-orange-600">{formatCurrency(total)}</span>
                        </div>
                        {txs.length === 0 ? (
                          <p className="text-sm text-gray-400 py-4 text-center">Nenhuma transação neste período</p>
                        ) : (
                          <div className="space-y-2">
                            {txs.map((t) => (
                              <div key={t.id} className="flex items-center justify-between text-sm">
                                <div>
                                  <span className="font-medium">{t.description}</span>
                                  {t.installment_current && t.installment_total && (
                                    <Badge variant="secondary" className="ml-2 text-xs">
                                      {t.installment_current}/{t.installment_total}x
                                    </Badge>
                                  )}
                                  {t.is_projection && (
                                    <Badge variant="outline" className="ml-2 text-xs text-yellow-600 border-yellow-300">
                                      Projeção
                                    </Badge>
                                  )}
                                </div>
                                <span className="text-red-600 font-medium">{formatCurrency(t.amount)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Debit Cards */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Cartões de Débito</h2>
        {debitCards.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-400">
              <CreditCard className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>Nenhum cartão de débito cadastrado</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {debitCards.map((card) => (
              <Card key={card.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-50 rounded-lg">
                      <CreditCard className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold">{card.name}</p>
                      <p className="text-xs text-gray-500">{card.bank}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteCard(card.id)}>
                    <Trash2 className="h-4 w-4 text-gray-400" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Cartão</DialogTitle>
          </DialogHeader>
          <CardForm
            onSuccess={() => { setShowForm(false); reload() }}
            onCancel={() => setShowForm(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
