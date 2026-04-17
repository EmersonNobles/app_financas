'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card } from '@/types'
import { getCards } from '@/services/cards'

export function useCards() {
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getCards()
      setCards(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return { cards, loading, reload: load }
}
