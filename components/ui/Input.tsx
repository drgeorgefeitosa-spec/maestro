import { cn } from '@/lib/utils/cn'
import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'w-full rounded-lg border border-navy-600 bg-navy-800 px-3 py-2 text-sm text-cream-100',
          'placeholder:text-cream-400/50 focus:outline-none focus:border-amber-500',
          'transition-colors duration-150',
          className
        )}
        {...props}
      />
    )
  }
)
Input.displayName = 'Input'
