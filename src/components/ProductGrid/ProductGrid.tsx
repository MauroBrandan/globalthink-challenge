import type { Product } from '@/types'
import ProductCard from '@/components/ProductCard/ProductCard'
import EmptyState from '@/components/EmptyState/EmptyState'
import styles from './ProductGrid.module.css'

interface ProductGridProps {
  products: Product[]
}

export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return <EmptyState />
  }

  return (
    <div className={styles.grid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
