import { beforeEach, describe, expect, it } from 'vitest'
import { useFavoritesStore } from './favoritesStore'

describe('favoritesStore', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ favoriteIds: [] })
  })

  it('toggleFavorite agrega y luego quita el producto', () => {
    const { toggleFavorite, isFavorite } = useFavoritesStore.getState()

    toggleFavorite(42)
    expect(useFavoritesStore.getState().isFavorite(42)).toBe(true)

    toggleFavorite(42)
    expect(useFavoritesStore.getState().isFavorite(42)).toBe(false)

    // sanity: el isFavorite inicial reportaba false
    expect(isFavorite(999)).toBe(false)
  })
})
