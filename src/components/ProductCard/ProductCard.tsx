import Link from 'next/link'
import type { Product } from '@/types'
import { formatPrice } from '@/utils/formatPrice'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import Rating from '@/components/Rating/Rating'
import FavoriteButton from './FavoriteButton'
import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <article className={styles.card}>
      <Link href={`/producto/${product.id}`} className={styles.imageLink}>
        <div className={styles.imageWrapper}>
          <ImageWithFallback
            src={product.imagen}
            alt={product.titulo}
            fill
            sizes="(min-width: 1200px) 20vw, (min-width: 768px) 33vw, 100vw"
            className={styles.image}
          />
        </div>
      </Link>

      <div className={styles.body}>
        <span className={styles.category}>{product.categoria}</span>

        <Link href={`/producto/${product.id}`} className={styles.titleLink}>
          <h2 className={styles.title}>{product.titulo}</h2>
        </Link>

        <p className={styles.description}>{product.descripcion}</p>

        <div className={styles.footer}>
          <span className={styles.price}>{formatPrice(product.precio)}</span>
          <div className={styles.actions}>
            <Rating rating={product.rating} />
            <FavoriteButton productId={product.id} />
          </div>
        </div>
      </div>
    </article>
  )
}
