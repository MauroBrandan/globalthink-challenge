import styles from './loading.module.css'

export default function Loading() {
  return (
    <div className={styles.container}>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <div className={`${styles.bone} ${styles.breadcrumbItem}`} />
        <span className={styles.breadcrumbSep}>›</span>
        <div className={`${styles.bone} ${styles.breadcrumbItem}`} />
        <span className={styles.breadcrumbSep}>›</span>
        <div className={`${styles.bone} ${styles.breadcrumbItemLong}`} />
      </div>

      {/* Main layout */}
      <div className={styles.layout}>
        <div className={`${styles.bone} ${styles.imageWrapper}`} />

        <div className={styles.info}>
          <div className={styles.titleBlock}>
            <div className={`${styles.bone} ${styles.titleLine1}`} />
            <div className={`${styles.bone} ${styles.titleLine2}`} />
          </div>

          <div className={`${styles.bone} ${styles.stars}`} />

          <div className={`${styles.bone} ${styles.price}`} />

          <div className={styles.buyRow}>
            <div className={`${styles.bone} ${styles.quantityControl}`} />
            <div className={`${styles.bone} ${styles.buyBtn}`} />
          </div>
        </div>
      </div>

      {/* Description section */}
      <div className={styles.description}>
        <div className={`${styles.bone} ${styles.descTitle}`} />
        <div className={styles.descLines}>
          <div className={`${styles.bone} ${styles.descLine}`} />
          <div className={`${styles.bone} ${styles.descLine}`} />
          <div className={`${styles.bone} ${styles.descLine}`} />
          <div className={`${styles.bone} ${styles.descLineShort}`} />
        </div>
      </div>

      {/* Back link */}
      <div className={`${styles.bone} ${styles.backLink}`} />
    </div>
  )
}
