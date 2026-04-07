import styles from './EmptyCart.module.css'

interface EmptyCartProps {
  onClose: () => void
}

export default function EmptyCart({ onClose }: EmptyCartProps) {
  return (
    <div className={styles.container}>
      <svg
        className={styles.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="32" cy="32" r="30" stroke="var(--color-border)" strokeWidth="2" />
        <path
          d="M20 24h3l3 14h14l3-10H25"
          stroke="var(--color-text-muted)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="41" r="2" fill="var(--color-text-muted)" />
        <circle cx="37" cy="41" r="2" fill="var(--color-text-muted)" />
      </svg>
      <h3 className={styles.title}>Tu carrito está vacío</h3>
      <p className={styles.subtitle}>Agregá productos para comenzar tu compra.</p>
      <button className={styles.button} onClick={onClose}>
        Seguí comprando
      </button>
    </div>
  )
}
