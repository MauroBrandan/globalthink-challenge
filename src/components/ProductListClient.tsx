'use client'

import { useMemo, useState } from 'react'
import type { Product } from '@/types'
import { useFavoritesStore } from '@/stores/favoritesStore'
import SearchBar from '@/components/SearchBar/SearchBar'
import CategoryFilter from '@/components/CategoryFilter/CategoryFilter'
import SortSelect, { type SortOption } from '@/components/SortSelect/SortSelect'
import FavoritesToggle from '@/components/FavoritesToggle/FavoritesToggle'
import ProductGrid from '@/components/ProductGrid/ProductGrid'
import EmptyState from '@/components/EmptyState/EmptyState'
import styles from './ProductListClient.module.css'

interface ProductListClientProps {
  products: Product[]
}

function applySorting(products: Product[], sort: SortOption): Product[] {
  const sorted = [...products]
  switch (sort) {
    case 'price-asc':  return sorted.sort((a, b) => a.precio - b.precio)
    case 'price-desc': return sorted.sort((a, b) => b.precio - a.precio)
    case 'rating-desc': return sorted.sort((a, b) => b.rating - a.rating)
    default: return sorted
  }
}

export default function ProductListClient({ products }: ProductListClientProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [sortOption, setSortOption] = useState<SortOption>('default')
  const [favoritesOnly, setFavoritesOnly] = useState(false)

  // Read favorites from the persisted store. The hasHydrated gate ensures we
  // do NOT apply the favorites filter during SSR / first client render — the
  // server has no localStorage, so the result would diverge from the client.
  const favoriteIds = useFavoritesStore((s) => s.favoriteIds)
  const hasHydrated = useFavoritesStore((s) => s.hasHydrated)

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.categoria))].sort(),
    [products]
  )

  const filtered = useMemo(() => {
    const result = products.filter((p) => {
      const matchesSearch = searchTerm
        ? p.titulo.toLowerCase().includes(searchTerm.toLowerCase())
        : true
      const matchesCategory = selectedCategory
        ? p.categoria === selectedCategory
        : true
      const matchesFavorites =
        favoritesOnly && hasHydrated ? favoriteIds.includes(p.id) : true
      return matchesSearch && matchesCategory && matchesFavorites
    })
    return applySorting(result, sortOption)
  }, [
    products,
    searchTerm,
    selectedCategory,
    sortOption,
    favoritesOnly,
    hasHydrated,
    favoriteIds,
  ])

  // Distinguish "no favorites yet" from "no search results" for the empty
  // state copy. Only treat it as the favorites case when the favorites filter
  // is the *reason* the list is empty (i.e. it's active and no other filter
  // is narrowing things down).
  const emptyVariant: 'search' | 'favorites' =
    favoritesOnly && !searchTerm && !selectedCategory ? 'favorites' : 'search'

  return (
    <>
      <SearchBar value={searchTerm} onChange={setSearchTerm} count={filtered.length} />
      <div className={styles.toolbar}>
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
        <div className={styles.toolbarRight}>
          <SortSelect value={sortOption} onChange={setSortOption} />
          <FavoritesToggle active={favoritesOnly} onToggle={setFavoritesOnly} />
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState variant={emptyVariant} />
      ) : (
        <ProductGrid products={filtered} />
      )}
    </>
  )
}
