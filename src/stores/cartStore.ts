import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Product, CartItem } from '@/types'

interface CartStore {
  items: CartItem[]
  addItem: (product: Product, qty?: number) => void
  removeItem: (productId: number) => void
  updateQuantity: (productId: number, quantity: number) => void
  clearCart: () => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (product, qty = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.product.id === product.id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + qty }
                  : i
              ),
            }
          }
          return { items: [...state.items, { product, quantity: qty }] }
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.product.id === productId ? { ...i, quantity } : i
          ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: 'globalthink-cart',
      storage: createJSONStorage(() => localStorage),
      // Skip the synchronous hydration that would otherwise read localStorage
      // at store-creation time. We trigger rehydration manually from a client
      // component after React has hydrated — this way the server HTML and the
      // first client render agree (both see the initial empty state), avoiding
      // hydration mismatches.
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    }
  )
)

export const getUniqueCount = (store: CartStore): number => store.items.length

export const getTotalPrice = (store: CartStore): number =>
  store.items.reduce(
    (sum, item) => sum + item.product.precio * item.quantity,
    0
  )
