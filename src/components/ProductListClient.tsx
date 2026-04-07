'use client'

import { useMemo, useState } from 'react'
import type { Product } from '@/types'
import SearchBar from '@/components/SearchBar/SearchBar'
import CategoryFilter from '@/components/CategoryFilter/CategoryFilter'
import SortSelect, { type SortOption } from '@/components/SortSelect/SortSelect'
import ProductGrid from '@/components/ProductGrid/ProductGrid'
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
      return matchesSearch && matchesCategory
    })
    return applySorting(result, sortOption)
  }, [products, searchTerm, selectedCategory, sortOption])

  return (
    <>
      <SearchBar value={searchTerm} onChange={setSearchTerm} count={filtered.length} />
      <div className={styles.toolbar}>
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
        <SortSelect value={sortOption} onChange={setSortOption} />
      </div>
      <ProductGrid products={filtered} />
    </>
  )
}
