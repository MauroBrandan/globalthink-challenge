import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import articles from '@/data/articles.json'

interface FavoritesStore {
  favoriteIds: number[]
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
    }
  )
)
