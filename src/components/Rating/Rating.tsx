import { useId } from 'react'
import styles from './Rating.module.css'

interface RatingProps {
  rating: number
}

const STAR_PATH =
  'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'

export default function Rating({ rating }: RatingProps) {
  const baseId = useId()

  const stars = Array.from({ length: 5 }, (_, i) => {
    if (i + 1 <= Math.floor(rating)) return 1
    if (i < rating && i + 1 > rating) return 0.5
    return 0
  })

  return (
    <div
      className={styles.rating}
      role="img"
      aria-label={`Rating ${rating.toFixed(1)} de 5`}
    >
      <div className={styles.stars} aria-hidden="true">
        {stars.map((fill, i) => {
          const clipId = `${baseId}-star-${i}`
          return (
            <svg key={i} viewBox="0 0 24 24" className={styles.star}>
              <defs>
                <clipPath id={clipId}>
                  <rect x="0" y="0" width={`${fill * 100}%`} height="100%" />
                </clipPath>
              </defs>
              <path d={STAR_PATH} className={styles.starOutline} />
              <path
                d={STAR_PATH}
                className={styles.starFill}
                clipPath={`url(#${clipId})`}
              />
            </svg>
          )
        })}
      </div>
      <span className={styles.value}>{rating.toFixed(1)}</span>
    </div>
  )
}
