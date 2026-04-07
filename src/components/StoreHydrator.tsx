'use client'

import { useEffect } from 'react'
import { useCartStore } from '@/stores/cartStore'
import { useFavoritesStore } from '@/stores/favoritesStore'

/**
 * Triggers manual rehydration of persisted Zustand stores after React has
 * hydrated on the client. Both stores use `skipHydration: true` so that the
 * server HTML and the first client render see the same (empty) state — only
 * after this effect runs does the persisted state from localStorage take over.
 *
 * This component renders nothing. Mount it once near the root of the tree.
 */
export default function StoreHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate()
    void useFavoritesStore.persist.rehydrate()
  }, [])

  return null
}
