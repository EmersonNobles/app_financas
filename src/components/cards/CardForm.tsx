'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createCard } from '@/services/cards'
import { toast } from 'sonner'

const schema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  bank: z.string().min(1, 'Banco obrigatório'),
  card_type: z.enum(['credit', 'debit']),
  closing_day: z.string().optional(),
  due_day: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  onSuccess?: () => void
  onCancel?: () => void
}

export function CardForm({ onSuccess, onCancel }: Props) {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { card_type: 'credit' },
  })

  const cardType = watch('card_type')

  async function onSubmit(data: FormData) {
    setLoading(true)
    try {
      await createCard({
        name: data.name,
        bank: data.bank,
        card_type: data.card_type,
        closing_day: data.closing_day ? parseInt(data.closing_day) : undefined,
        due_day: data.due_day ? parseInt(data.due_day) : undefined,
      })
      toast.success('Cartão cadastrado com sucesso!')
      onSuccess?.()
    } catch {
      toast.error('Erro ao cadastrar cartão')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label>Tipo de cartão</Label>
        <div className="flex gap-2 mt-1">
          {(['credit', 'debit'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setValue('card_type', t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                cardType === t ? 'bg-blue-100 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-500'
              }`}
            >
              {t === 'credit' ? 'Crédito' : 'Débito'}
            </button>
          ))}
        </div>
      </div>
      <div>
        <Label htmlFor="name">Nome do cartão</Label>
        <Input id="name" placeholder="Ex: Nubank Roxinho" {...register('name')} />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
      </div>
      <div>
        <Label htmlFor="bank">Banco</Label>
        <Input id="bank" placeholder="Ex: Nubank" {...register('bank')} />
        {errors.bank && <p className="text-red-500 text-xs mt-1">{errors.bank.message}</p>}
      </div>
      {cardType === 'credit' && (
        <>
          <div>
            <Label htmlFor="closing_day">Dia de fechamento</Label>
            <Input id="closing_day" type="number" min="1" max="31" placeholder="Ex: 10" {...register('closing_day')} />
          </div>
          <div>
            <Label htmlFor="due_day">Dia de vencimento</Label>
            <Input id="due_day" type="number" min="1" max="31" placeholder="Ex: 17" {...register('due_day')} />
          </div>
        </>
      )}
      <div className="flex gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancelar</Button>
        )}
        <Button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700">
          {loading ? 'Salvando...' : 'Salvar'}
        </Button>
      </div>
    </form>
  )
}
