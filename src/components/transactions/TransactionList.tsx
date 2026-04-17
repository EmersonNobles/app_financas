'use client'

import { useState } from 'react'
import { Transaction } from '@/types'
import { formatCurrency, formatDate } from '@/utils/format'
import { BILLING_TYPE_LABELS, PAYMENT_METHOD_LABELS } from '@/utils/constants'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pencil, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { DeleteTransactionDialog } from './DeleteTransactionDialog'
import { EditTransactionDialog } from './EditTransactionDialog'

interface Props {
  transactions: Transaction[]
  onRefresh: () => void
}

export function TransactionList({ transactions, onRefresh }: Props) {
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null)
  const [editTarget, setEditTarget] = useState<Transaction | null>(null)

  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <ArrowUpCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p className="font-medium">Nenhuma transação encontrada</p>
        <p className="text-sm mt-1">Que tal cadastrar a primeira?</p>
      </div>
    )
  }

  return (
    <>
      <div className="divide-y">
        {transactions.map((t) => (
          <div key={t.id} className="flex items-center justify-between py-3 px-1 hover:bg-gray-50 rounded-lg transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`p-2 rounded-full flex-shrink-0 ${t.type === 'income' ? 'bg-green-50' : 'bg-red-50'}`}>
                {t.type === 'income'
                  ? <ArrowUpCircle className="h-4 w-4 text-green-600" />
                  : <ArrowDownCircle className="h-4 w-4 text-red-600" />
                }
              </div>
              <div className="min-w-0">
                <p className="font-medium text-sm text-gray-900 truncate">{t.description}</p>
                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                  <span className="text-xs text-gray-500">{formatDate(t.date)}</span>
                  {t.category && (
                    <Badge variant="secondary" className="text-xs py-0">{t.category.name}</Badge>
                  )}
                  <Badge variant="outline" className="text-xs py-0">{BILLING_TYPE_LABELS[t.billing_type]}</Badge>
                  {t.billing_type === 'installment' && t.installment_current && t.installment_total && (
                    <span className="text-xs text-gray-400">{t.installment_current}/{t.installment_total}x</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-2 flex-shrink-0">
              <span className={`font-semibold text-sm ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
              </span>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditTarget(t)}>
                <Pencil className="h-3.5 w-3.5 text-gray-400" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(t)}>
                <Trash2 className="h-3.5 w-3.5 text-gray-400" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {deleteTarget && (
        <DeleteTransactionDialog
          transaction={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onSuccess={() => { setDeleteTarget(null); onRefresh() }}
        />
      )}

      {editTarget && (
        <EditTransactionDialog
          transaction={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={() => { setEditTarget(null); onRefresh() }}
        />
      )}
    </>
  )
}
