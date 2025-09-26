import { Link, useNavigate } from 'react-router-dom'
import { getSimplePreloader } from '@/lib/simplePreloader'
import { useInstantAuth } from '@/hooks/useInstantAuth'

interface PreloadLinkProps {
  to: string
  children: React.ReactNode
  className?: string
  delay?: number
  onClick?: () => void
}

export function PreloadLink({ to, children, className, delay = 50, onClick }: PreloadLinkProps) {
  const navigate = useNavigate()
  const { user } = useInstantAuth()
  const preloader = getSimplePreloader(to)

  const handleMouseEnter = () => {
    if (preloader && user?.id) {
      // Start preloading after delay
      setTimeout(() => {
        preloader(user.id)
      }, delay)
    }
  }

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    navigate(to)
    onClick?.()
  }

  return (
    <Link
      to={to}
      className={className}
      onMouseEnter={handleMouseEnter}
      onClick={handleClick}
    >
      {children}
    </Link>
  )
}
