import { createClient } from '@/lib/supabase/client'
import { Card, CreateCardInput } from '@/types'

export async function getCards(): Promise<Card[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .order('name')

  if (error) throw error
  return data ?? []
}

export async function getCreditCards(): Promise<Card[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('cards')
    .select('*')
    .eq('card_type', 'credit')
    .order('name')

  if (error) throw error
  return data ?? []
}

export async function createCard(input: CreateCardInput): Promise<Card> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuário não autenticado')

  const { data, error } = await supabase
    .from('cards')
    .insert({
      user_id: user.id,
      name: input.name,
      bank: input.bank,
      card_type: input.card_type,
      closing_day: input.card_type === 'credit' ? input.closing_day : null,
      due_day: input.card_type === 'credit' ? input.due_day : null,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteCard(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('cards').delete().eq('id', id)
  if (error) throw error
}
