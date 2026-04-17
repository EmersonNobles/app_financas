'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Transaction, Category } from '@/types'
import { updateTransaction, updateRecurringTransaction } from '@/services/transactions'
import { getCategories } from '@/services/categories'
import { toast } from 'sonner'

interface Props {
  transaction: Transaction
  onClose: () => void
  onSuccess: () => void
}

export function EditTransactionDialog({ transaction, onClose, onSuccess }: Props) {
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [amount, setAmount] = useState(String(transaction.amount))
  const [description, setDescription] = useState(transaction.description)
  const [date, setDate] = useState(transaction.date)
  const [categoryId, setCategoryId] = useState(transaction.category_id)
  const [scope, setScope] = useState<'single' | 'this_and_next' | 'all'>('single')

  const isRecurring = (transaction.billing_type === 'fixed' || transaction.billing_type === 'recurring') && transaction.recurrence_group_id

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error)
  }, [])

  async function handleSave() {
    setLoading(true)
    try {
      const updates = {
        amount: parseFloat(amount.replace(',', '.')),
        description,
        date,
        category_id: categoryId,
      }

      if (isRecurring) {
        await updateRecurringTransaction(transaction, updates, scope)
      } else {
        await updateTransaction(transaction.id, updates)
      }

      toast.success('Transação atualizada!')
      onSuccess()
    } catch {
      toast.error('Erro ao atualizar transação')
    } finally {
      setLoading(false)
    }
  }

  const filteredCategories = categories.filter((c) => c.type === transaction.type)

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Editar transação</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Valor (R$)</Label>
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div>
            <Label>Data</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <Label>Descrição</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <Label>Categoria</Label>
            <Select value={categoryId} onValueChange={(v) => v && setCategoryId(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isRecurring && (
            <div>
              <Label>Aplicar a</Label>
              <div className="space-y-2 mt-1">
                {[
                  { value: 'single', label: 'Apenas esta ocorrência' },
                  { value: 'this_and_next', label: 'Esta e as próximas' },
                  { value: 'all', label: 'Todas as ocorrências' },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="scope"
                      value={opt.value}
                      checked={scope === opt.value}
                      onChange={() => setScope(opt.value as typeof scope)}
                      className="text-blue-600"
                    />
                    <span className="text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={handleSave} disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
