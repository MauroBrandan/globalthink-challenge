'use client'

import { useEffect, useId, useRef, type MouseEvent } from 'react'
import { useCartStore, getTotalPrice } from '@/stores/cartStore'
import { useToastStore } from '@/stores/toastStore'
import { formatPrice } from '@/utils/formatPrice'
import CartItem from './CartItem'
import EmptyCart from './EmptyCart'
import styles from './CartPopup.module.css'

interface CartPopupProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartPopup({ isOpen, onClose }: CartPopupProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const items = useCartStore((s) => s.items)
  const clearCart = useCartStore((s) => s.clearCart)
  const total = useCartStore(getTotalPrice)
  const showToast = useToastStore((s) => s.show)

  // Sync React state ↔ native <dialog> open/close
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Lock body scroll while open (belt-and-suspenders — most browsers
  // already block scroll for modal dialogs in the top layer, but this
  // guarantees consistent behavior across older Safari versions)
  useEffect(() => {
    if (!isOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = original
    }
  }, [isOpen])

  // Click on the backdrop (the dialog element itself, not the inner panel)
  // closes the popup
  const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) {
      dialogRef.current?.close()
    }
  }

  const handleCheckout = () => {
    // Close the dialog first — it lives in the top layer, so the Toast
    // (rendered in the normal DOM) would be hidden behind it otherwise.
    dialogRef.current?.close()
    showToast(`¡Gracias por tu compra! Tu pedido ha sido recibido y está siendo procesado.`)
    clearCart()
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            Tu carrito
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => dialogRef.current?.close()}
            aria-label="Cerrar carrito"
          >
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
            <button
              type="button"
              className={styles.checkoutBtn}
              onClick={handleCheckout}
            >
              Finalizar compra
            </button>
            <button
              type="button"
              className={styles.clearBtn}
              onClick={clearCart}
            >
              Vaciar carrito
            </button>
          </div>
        )}
      </div>
    </dialog>
  )
}
