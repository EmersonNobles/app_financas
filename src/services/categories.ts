import { createClient } from '@/lib/supabase/client'
import { Category } from '@/types'

export async function getCategories(): Promise<Category[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  if (error) throw error
  return data ?? []
}

export async function getCategoriesByType(type: 'income' | 'expense'): Promise<Category[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('type', type)
    .order('name')

  if (error) throw error
  return data ?? []
}
