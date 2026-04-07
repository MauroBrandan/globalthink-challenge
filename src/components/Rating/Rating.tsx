interface RatingProps {
  rating: number
}

export default function Rating({ rating }: RatingProps) {
  const stars = Array.from({ length: 5 }, (_, i) => {
    if (i + 1 <= Math.floor(rating)) return 1
    if (i < rating && i + 1 > rating) return 0.5
    return 0
  })

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
        {stars.map((fill, i) => (
          <svg key={i} viewBox="0 0 24 24" width={16} height={16}>
            <defs>
              <clipPath id={`star-clip-${i}-${rating}`}>
                <rect x="0" y="0" width={`${fill * 100}%`} height="100%" />
              </clipPath>
            </defs>
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              fill="none"
              stroke="var(--color-star)"
              strokeWidth="1.5"
            />
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              fill="var(--color-star)"
              clipPath={`url(#star-clip-${i}-${rating})`}
            />
          </svg>
        ))}
      </div>
      <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
        {rating.toFixed(1)}
      </span>
    </div>
  )
}
