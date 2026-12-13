import { useState, type ReactNode } from 'react'

type Props = {
  src: string
  alt: string
  className?: string
  /** Rendered when the asset file is missing, so the page works with zero assets. */
  fallback: ReactNode
  loading?: 'lazy' | 'eager'
}

/** Shows an optional asset from /public/assets and quietly swaps to a drawn fallback if it 404s. */
export function Photo({ src, alt, className = '', fallback, loading = 'lazy' }: Props) {
  const [failed, setFailed] = useState(false)
  if (failed) return <>{fallback}</>
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
