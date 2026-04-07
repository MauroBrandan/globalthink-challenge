import Image from 'next/image'
import styles from './EmptyState.module.css'

type Variant = 'search' | 'favorites'

interface EmptyStateProps {
  variant?: Variant
}

const COPY: Record<Variant, { title: string; description: string }> = {
  search: {
    title: 'No se encontraron productos',
    description:
      'Intentá con otros términos de búsqueda o explorá nuestras categorías.',
  },
  favorites: {
    title: 'No tenés favoritos todavía',
    description:
      'Marcá productos con el corazón para que aparezcan acá. Tus favoritos quedan guardados en este navegador.',
  },
}

export default function EmptyState({ variant = 'search' }: EmptyStateProps) {
  const { title, description } = COPY[variant]

  return (
    <div className={styles.container}>
      <div className={styles.imageWrapper}>
        <Image
          src="/images/empty-state.svg"
          alt=""
          width={200}
          height={200}
          aria-hidden="true"
        />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
    </div>
  )
}
