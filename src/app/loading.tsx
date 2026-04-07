import styles from './loading.module.css'

function SkeletonCard() {
  return (
    <div className={styles.card}>
      <div className={styles.imageWrapper} />

      <div className={styles.body}>
        <div className={`${styles.bone} ${styles.category}`} />

        <div className={styles.titleBlock}>
          <div className={`${styles.bone} ${styles.titleLine1}`} />
          <div className={`${styles.bone} ${styles.titleLine2}`} />
        </div>

        <div className={styles.descBlock}>
          <div className={`${styles.bone} ${styles.descLine}`} />
          <div className={`${styles.bone} ${styles.descLine}`} />
          <div className={`${styles.bone} ${styles.descLineShort}`} />
        </div>

        <div className={styles.footer}>
          <div className={`${styles.bone} ${styles.price}`} />
          <div className={styles.actions}>
            <div className={`${styles.bone} ${styles.stars}`} />
            <div className={`${styles.bone} ${styles.favBtn}`} />
          </div>
        </div>
      </div>
    </div>
  )
}

const SKELETON_COUNT = 10

export default function Loading() {
  return (
    <div className={styles.wrapper}>
      <div className={`${styles.bone} ${styles.searchbar}`} />

      <div className={styles.toolbar}>
        <div className={styles.pills}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={`${styles.bone} ${styles.pill}`} />
          ))}
        </div>
        <div className={`${styles.bone} ${styles.sortSelect}`} />
      </div>

      <div className={styles.grid}>
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  )
}
