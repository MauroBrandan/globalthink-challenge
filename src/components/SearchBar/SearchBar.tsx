'use client'

import styles from './SearchBar.module.css'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  count: number
}

export default function SearchBar({ value, onChange, count }: SearchBarProps) {
  return (
    <div className={styles.container}>
      <div className={styles.inputWrapper}>
        <label htmlFor="search-input" className={styles.label}>
          Buscar
        </label>
        <div className={styles.inputGroup}>
          <svg
            className={styles.searchIcon}
            viewBox="0 0 24 24"
            width={18}
            height={18}
            fill="none"
          >
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M21 21l-4.35-4.35"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            id="search-input"
            type="text"
            className={styles.input}
            placeholder="Ingrese un nombre"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (
            <button
              className={styles.clearBtn}
              onClick={() => onChange('')}
              aria-label="Limpiar búsqueda"
            >
              <svg viewBox="0 0 24 24" width={16} height={16} fill="none">
                <path
                  d="M18 6L6 18M6 6l12 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
      <p className={styles.count}>{count} productos</p>
    </div>
  )
}
