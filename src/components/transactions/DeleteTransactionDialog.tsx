'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Transaction } from '@/types'
import { deleteTransaction, deleteInstallments, deleteRecurring } from '@/services/transactions'
import { toast } from 'sonner'

interface Props {
  transaction: Transaction
  onClose: () => void
  onSuccess: () => void
}

export function DeleteTransactionDialog({ transaction, onClose, onSuccess }: Props) {
  const [loading, setLoading] = useState(false)

  async function handleDelete(scope?: string) {
    setLoading(true)
    try {
      if (transaction.billing_type === 'installment' && transaction.installment_group_id) {
        await deleteInstallments(transaction, scope as 'single' | 'all_remaining')
      } else if ((transaction.billing_type === 'fixed' || transaction.billing_type === 'recurring') && transaction.recurrence_group_id) {
        await deleteRecurring(transaction, scope as 'single' | 'this_and_next')
      } else {
        await deleteTransaction(transaction.id)
      }
      toast.success('Transação excluída com sucesso!')
      onSuccess()
    } catch {
      toast.error('Erro ao excluir transação')
    } finally {
      setLoading(false)
    }
  }

  const isInstallment = transaction.billing_type === 'installment' && transaction.installment_group_id
  const isRecurring = (transaction.billing_type === 'fixed' || transaction.billing_type === 'recurring') && transaction.recurrence_group_id

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir transação</DialogTitle>
          <DialogDescription>
            Tem certeza que deseja excluir <strong>{transaction.description}</strong>?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 pt-2">
          {isInstallment ? (
            <>
              <Button variant="outline" className="w-full" disabled={loading} onClick={() => handleDelete('single')}>
                Apenas esta parcela ({transaction.installment_current}/{transaction.installment_total})
              </Button>
              <Button variant="destructive" className="w-full" disabled={loading} onClick={() => handleDelete('all_remaining')}>
                Esta e todas as parcelas restantes
              </Button>
            </>
          ) : isRecurring ? (
            <>
              <Button variant="outline" className="w-full" disabled={loading} onClick={() => handleDelete('single')}>
                Apenas esta ocorrência
              </Button>
              <Button variant="destructive" className="w-full" disabled={loading} onClick={() => handleDelete('this_and_next')}>
                Esta e as próximas
              </Button>
            </>
          ) : (
            <Button variant="destructive" className="w-full" disabled={loading} onClick={() => handleDelete()}>
              {loading ? 'Excluindo...' : 'Confirmar exclusão'}
            </Button>
          )}
          <Button variant="ghost" className="w-full" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
