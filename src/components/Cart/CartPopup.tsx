'use client'

import { useRef, useEffect } from 'react'
import { useCartStore, getTotalPrice } from '@/stores/cartStore'
import { formatPrice } from '@/utils/formatPrice'
import CartItem from './CartItem'
import EmptyCart from './EmptyCart'
import styles from './CartPopup.module.css'

interface CartPopupProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartPopup({ isOpen, onClose }: CartPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  const items = useCartStore((s) => s.items)
  const clearCart = useCartStore((s) => s.clearCart)
  const total = useCartStore(getTotalPrice)

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className={styles.backdrop}>
      <div ref={popupRef} className={styles.popup}>
        <div className={styles.header}>
          <h2 className={styles.title}>Tu carrito</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Cerrar carrito">
            <svg viewBox="0 0 24 24" width={20} height={20} fill="none">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className={styles.body}>
          {items.length === 0 ? (
            <EmptyCart onClose={onClose} />
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <li key={item.product.id}>
                  <CartItem item={item} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.subtotal}>
              <span className={styles.subtotalLabel}>Subtotal</span>
              <span className={styles.subtotalValue}>{formatPrice(total)}</span>
            </div>
            <button className={styles.checkoutBtn}>
              Finalizar compra
            </button>
            <button className={styles.clearBtn} onClick={clearCart}>
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
