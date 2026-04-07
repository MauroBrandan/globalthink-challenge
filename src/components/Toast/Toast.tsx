'use client'

import { useToastStore } from '@/stores/toastStore'
import styles from './Toast.module.css'

export default function Toast() {
  const { message, hide } = useToastStore()

  if (!message) return null

  return (
    <div className={styles.toast} role="status" aria-live="polite">
      <svg viewBox="0 0 24 24" width={18} height={18} fill="none" aria-hidden="true" className={styles.icon}>
        <circle cx="12" cy="12" r="10" fill="var(--color-success)" />
        <path d="M8 12l3 3 5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={styles.message}>{message}</span>
      <button className={styles.close} onClick={hide} aria-label="Cerrar notificación">
        <svg viewBox="0 0 24 24" width={14} height={14} fill="none" aria-hidden="true">
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
