import Image from 'next/image'
import styles from './EmptyState.module.css'

export default function EmptyState() {
  return (
    <div className={styles.container}>
      <div className={styles.imageWrapper}>
        <Image
          src="/images/empty-state.svg"
          alt="Sin resultados"
          width={200}
          height={200}
        />
      </div>
      <h2 className={styles.title}>No se encontraron productos</h2>
      <p className={styles.description}>
        Intentá con otros términos de búsqueda o explorá nuestras categorías.
      </p>
    </div>
  )
}
