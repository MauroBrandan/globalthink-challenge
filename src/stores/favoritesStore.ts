import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import articles from '@/data/articles.json'

interface FavoritesStore {
  favoriteIds: number[]
  hasHydrated: boolean
  setHasHydrated: (value: boolean) => void
  toggleFavorite: (productId: number) => void
  isFavorite: (productId: number) => boolean
}

const initialFavoriteIds = (articles as { id: number; fav?: boolean }[])
  .filter((p) => p.fav === true)
  .map((p) => p.id)

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      favoriteIds: initialFavoriteIds,
      hasHydrated: false,

      setHasHydrated: (value) => set({ hasHydrated: value }),

      toggleFavorite: (productId) =>
        set((state) => {
          if (state.favoriteIds.includes(productId)) {
            return {
              favoriteIds: state.favoriteIds.filter((id) => id !== productId),
            }
          }
          return { favoriteIds: [...state.favoriteIds, productId] }
        }),

      isFavorite: (productId) => get().favoriteIds.includes(productId),
    }),
    {
      name: 'globalthink-favorites',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ favoriteIds: state.favoriteIds }),
      // Flip hasHydrated only AFTER persist has merged the persisted state
      // back into the store. Components gate their store reads on this flag
      // so that the first client render always matches the server (both see
      // hasHydrated=false → both render "not favorite" for everything).
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
