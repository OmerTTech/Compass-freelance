import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'dark' | 'soft' | 'outline'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/20',
  secondary: 'bg-white text-ink border border-line hover:border-brand-300 hover:bg-brand-50/50',
  outline: 'bg-transparent text-brand-700 border border-brand-200 hover:bg-brand-50',
  ghost: 'bg-transparent text-ink-soft hover:bg-ink/5',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  success: 'bg-accent-500 text-ink hover:bg-accent-400 shadow-sm shadow-accent-600/20',
  danger: 'bg-white text-danger border border-danger/30 hover:bg-danger-soft',
  dark: 'bg-ink text-white hover:bg-ink-soft',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-4 text-[15px] gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2 rounded-xl',
}

/** "hidden md:inline-flex" kimi responsiv görünürlük verildikdə baza "inline-flex" ilə ziddiyyət yaranmasın */
const display = (extra?: string) => (extra && /(^|\s)hidden(\s|$)/.test(extra) ? '' : 'inline-flex')

export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string) =>
  cn(
    display(extra),
    'items-center justify-center font-semibold whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] select-none active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100',
    VARIANTS[variant],
    SIZES[size],
    extra,
  )

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
  block?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon, iconRight, block, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass(variant, size, cn(block && 'w-full', className))}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
      {iconRight}
    </button>
  )
})

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  iconRight?: ReactNode
  block?: boolean
}

export function LinkButton({ variant = 'primary', size = 'md', icon, iconRight, block, className, children, ...rest }: LinkButtonProps) {
  return (
    <Link className={buttonClass(variant, size, cn(block && 'w-full', className))} {...rest}>
      {icon}
      {children}
      {iconRight}
    </Link>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  size?: 'sm' | 'md'
  tone?: 'default' | 'light'
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = 'md', tone = 'default', className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        display(className),
        'relative shrink-0 items-center justify-center rounded-xl transition',
        size === 'sm' ? 'size-9' : 'size-11',
        tone === 'light' ? 'bg-white/90 text-ink shadow-sm hover:bg-white backdrop-blur' : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
})

