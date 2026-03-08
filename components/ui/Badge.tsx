import { cn } from '@/lib/utils/cn'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  color?: string  // hex color for period badges
  variant?: 'default' | 'outline' | 'period'
}

export function Badge({ children, className, color, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variant === 'default' && 'bg-navy-700 text-cream-200',
        variant === 'outline' && 'border border-navy-600 text-cream-300',
        className
      )}
      style={variant === 'period' && color
        ? { backgroundColor: color + '33', color, border: `1px solid ${color}66` }
        : undefined
      }
    >
      {children}
    </span>
  )
}
