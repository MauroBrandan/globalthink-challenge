'use client'

import styles from './CategoryFilter.module.css'

interface CategoryFilterProps {
  categories: string[]
  selected: string | null
  onSelect: (category: string | null) => void
}

export default function CategoryFilter({ categories, selected, onSelect }: CategoryFilterProps) {
  return (
    <div className={styles.wrapper} role="group" aria-label="Filtrar por categoría">
      <button
        className={`${styles.chip} ${selected === null ? styles.active : ''}`}
        onClick={() => onSelect(null)}
      >
        Todos
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          className={`${styles.chip} ${selected === cat ? styles.active : ''}`}
          onClick={() => onSelect(selected === cat ? null : cat)}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}
