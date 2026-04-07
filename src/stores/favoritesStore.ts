import { create } from 'zustand'
import articles from '@/data/articles.json'

interface FavoritesStore {
  favoriteIds: number[]
  toggleFavorite: (productId: number) => void
  isFavorite: (productId: number) => boolean
}

const initialFavoriteIds = (articles as { id: number; fav?: boolean }[])
  .filter((p) => p.fav === true)
  .map((p) => p.id)

export const useFavoritesStore = create<FavoritesStore>((set, get) => ({
  favoriteIds: initialFavoriteIds,

  toggleFavorite: (productId) =>
    set((state) => {
      if (state.favoriteIds.includes(productId)) {
        return { favoriteIds: state.favoriteIds.filter((id) => id !== productId) }
      }
      return { favoriteIds: [...state.favoriteIds, productId] }
    }),

  isFavorite: (productId) => get().favoriteIds.includes(productId),
}))
