'use client'

import { useState } from 'react'
import { useCartStore, getUniqueCount } from '@/stores/cartStore'
import CartPopup from '@/components/Cart/CartPopup'
import styles from './CartIcon.module.css'

export default function CartIcon() {
  const [isPopupOpen, setIsPopupOpen] = useState(false)
  const hasHydrated = useCartStore((s) => s.hasHydrated)
  const rawCount = useCartStore(getUniqueCount)
  // Same hydration gate as FavoriteButton: render zero until persist has
  // finished, so SSR (no localStorage) and the first client render agree.
  const count = hasHydrated ? rawCount : 0

  const handleClose = () => setIsPopupOpen(false)

  return (
    <div className={styles.wrapper}>
      <button
        className={styles.button}
        onClick={() => setIsPopupOpen((prev) => !prev)}
        aria-label={`Carrito (${count} productos)`}
      >
        <svg viewBox="0 0 24 24" width={24} height={24} fill="none">
          <path
            d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 6h18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M16 10a4 4 0 01-8 0"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {count > 0 && (
          <span className={styles.badge}>{count}</span>
        )}
      </button>

      <CartPopup isOpen={isPopupOpen} onClose={handleClose} />
    </div>
  )
}
