'use client'

import { useCartStore } from '@/stores/cartStore'
import { formatPrice } from '@/utils/formatPrice'
import ImageWithFallback from '@/components/shared/ImageWithFallback'
import type { CartItem as CartItemType } from '@/types'
import styles from './CartItem.module.css'

interface CartItemProps {
  item: CartItemType
}

export default function CartItem({ item }: CartItemProps) {
  const { addItem, removeItem, updateQuantity } = useCartStore()
  const { product, quantity } = item

  const handleDecrease = () => {
    if (quantity === 1) {
      removeItem(product.id)
    } else {
      updateQuantity(product.id, quantity - 1)
    }
  }

  return (
    <div className={styles.item}>
      <div className={styles.thumbnail}>
        <ImageWithFallback
          src={product.imagen}
          alt={product.titulo}
          fill
          sizes="64px"
          className={styles.image}
        />
      </div>

      <div className={styles.info}>
        <p className={styles.name}>{product.titulo}</p>
        <p className={styles.price}>{formatPrice(product.precio)}</p>
      </div>

      <div className={styles.controls}>
        <button className={styles.qtyBtn} onClick={handleDecrease} aria-label="Disminuir cantidad">
          −
        </button>
        <span className={styles.quantity}>{quantity}</span>
        <button
          className={styles.qtyBtn}
          onClick={() => addItem(product)}
          aria-label="Aumentar cantidad"
        >
          +
        </button>
      </div>

      <button
        className={styles.deleteBtn}
        onClick={() => removeItem(product.id)}
        aria-label="Eliminar producto"
      >
        <svg viewBox="0 0 24 24" width={18} height={18} fill="none">
          <path
            d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}
