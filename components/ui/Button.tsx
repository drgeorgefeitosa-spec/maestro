import { cn } from '@/lib/utils/cn'
import { forwardRef } from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline' | 'icon'
  size?: 'sm' | 'md' | 'lg' | 'icon'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          // base
          'inline-flex items-center justify-center font-medium',
          'transition-colors duration-150',
          'active:scale-95 transition-transform',
          'disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100',
          // focus ring — acessibilidade por teclado
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900',
          // variants
          variant === 'primary' && 'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-navy-950 rounded-lg',
          variant === 'ghost'   && 'hover:bg-navy-700 active:bg-navy-600 text-cream-300 hover:text-cream-100 rounded-lg',
          variant === 'outline' && 'border border-navy-600 hover:border-amber-500 hover:bg-navy-700/30 text-cream-200 hover:text-amber-400 active:bg-navy-700 rounded-lg',
          variant === 'icon'    && 'hover:bg-navy-700 active:bg-navy-600 text-cream-300 hover:text-cream-100 rounded-full',
          // sizes
          size === 'sm'   && 'px-3 py-1.5 text-sm gap-1.5',
          size === 'md'   && 'px-4 py-2 text-sm gap-2',
          size === 'lg'   && 'px-6 py-3 text-base gap-2',
          size === 'icon' && 'p-2 w-9 h-9',
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
