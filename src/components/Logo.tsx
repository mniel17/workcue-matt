// React import not needed with TSX + vite

interface LogoProps {
  className?: string
  title?: string
  width?: number
  height?: number
}

export function Logo({ className, title = 'WorkCue', width = 28, height = 28 }: LogoProps) {
  return (
    <img
      src="/logo.svg"
      alt={title}
      width={width}
      height={height}
      className={className}
      loading="eager"
      decoding="async"
    />
  )
}


