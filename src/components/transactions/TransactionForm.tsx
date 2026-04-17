'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createTransaction } from '@/services/transactions'
import { getCategories } from '@/services/categories'
import { getCards } from '@/services/cards'
import { Category, Card, TransactionType } from '@/types'
import { BILLING_TYPE_LABELS, PAYMENT_METHOD_LABELS } from '@/utils/constants'
import { toast } from 'sonner'

const schema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.string().min(1, 'Valor obrigatório'),
  date: z.string().min(1, 'Data obrigatória'),
  description: z.string().min(1, 'Descrição obrigatória'),
  category_id: z.string().min(1, 'Categoria obrigatória'),
  billing_type: z.enum(['fixed', 'recurring', 'installment', 'one_time']),
  payment_method: z.enum(['credit_card', 'debit_card', 'pix', 'cash', 'bank_transfer', 'boleto']),
  card_id: z.string().optional(),
  installment_total: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  onSuccess?: () => void
  onCancel?: () => void
  defaultType?: TransactionType
}

export function TransactionForm({ onSuccess, onCancel, defaultType = 'expense' }: Props) {
  const [categories, setCategories] = useState<Category[]>([])
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: defaultType,
      billing_type: 'one_time',
      payment_method: 'pix',
      date: new Date().toISOString().split('T')[0],
    },
  })

  const type = watch('type')
  const paymentMethod = watch('payment_method')
  const billingType = watch('billing_type')
  const needsCard = paymentMethod === 'credit_card' || paymentMethod === 'debit_card'

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error)
    getCards().then(setCards).catch(console.error)
  }, [])

  const filteredCategories = categories.filter((c) => c.type === type)

  async function onSubmit(data: FormData) {
    setLoading(true)
    try {
      await createTransaction({
        type: data.type,
        amount: parseFloat(data.amount.replace(',', '.')),
        date: data.date,
        description: data.description,
        category_id: data.category_id,
        billing_type: data.billing_type,
        payment_method: data.payment_method,
        card_id: needsCard ? data.card_id : undefined,
        installment_total: data.billing_type === 'installment' ? parseInt(data.installment_total ?? '2') : undefined,
      })
      toast.success('Transação cadastrada com sucesso!')
      onSuccess?.()
    } catch (err) {
      toast.error('Erro ao cadastrar transação. Tente novamente.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Type */}
      <div>
        <Label>Tipo</Label>
        <div className="flex gap-2 mt-1">
          {(['income', 'expense'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setValue('type', t); setValue('category_id', '') }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                type === t
                  ? t === 'income' ? 'bg-green-100 border-green-500 text-green-700' : 'bg-red-100 border-red-500 text-red-700'
                  : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}
            >
              {t === 'income' ? 'Receita' : 'Despesa'}
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <Label htmlFor="amount">Valor (R$)</Label>
        <Input id="amount" placeholder="0,00" {...register('amount')} />
        {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
      </div>

      {/* Date */}
      <div>
        <Label htmlFor="date">Data</Label>
        <Input id="date" type="date" {...register('date')} />
        {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Descrição</Label>
        <Input id="description" placeholder="Ex: Supermercado" {...register('description')} />
        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
      </div>

      {/* Category */}
      <div>
        <Label>Categoria</Label>
        <Select onValueChange={(v) => { if (v) setValue('category_id', v as string) }}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione..." />
          </SelectTrigger>
          <SelectContent>
            {filteredCategories.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id.message}</p>}
      </div>

      {/* Billing Type */}
      <div>
        <Label>Tipo de Cobrança</Label>
        <Select defaultValue="one_time" onValueChange={(v) => setValue('billing_type', v as FormData['billing_type'])}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(BILLING_TYPE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Installments */}
      {billingType === 'installment' && (
        <div>
          <Label htmlFor="installment_total">Número de Parcelas</Label>
          <Input id="installment_total" type="number" min="2" max="60" placeholder="Ex: 12" {...register('installment_total')} />
        </div>
      )}

      {/* Payment Method */}
      <div>
        <Label>Forma de Pagamento</Label>
        <Select defaultValue="pix" onValueChange={(v) => setValue('payment_method', v as FormData['payment_method'])}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Card selection */}
      {needsCard && (
        <div>
          <Label>Cartão</Label>
          <Select onValueChange={(v) => { if (v) setValue('card_id', v as string) }}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o cartão..." />
            </SelectTrigger>
            <SelectContent>
              {cards
                .filter((c) => paymentMethod === 'credit_card' ? c.card_type === 'credit' : c.card_type === 'debit')
                .map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name} — {c.bank}</SelectItem>
                ))}
            </SelectContent>
          </Select>
          {errors.card_id && <p className="text-red-500 text-xs mt-1">Cartão obrigatório</p>}
        </div>
      )}

      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700">
          {loading ? 'Salvando...' : 'Salvar'}
        </Button>
      </div>
    </form>
  )
}
