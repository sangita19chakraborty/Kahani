import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

const VARIANTS = {
  primary: 'bg-cocoa text-ivory hover:bg-cocoa-soft shadow-soft',
  soft: 'bg-blush text-cocoa hover:bg-blush-deep/70',
  lavender: 'bg-lavender text-cocoa hover:bg-lavender-deep/70',
  outline: 'border border-cocoa/25 text-cocoa hover:bg-ivory-deep',
  ghost: 'text-cocoa-soft hover:bg-ivory-deep hover:text-cocoa',
}

const SIZES = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-7 text-base gap-2',
}

/**
 * Polymorphic button: renders a <Link> when `to` is set, <a> for `href`, else <button>.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  to,
  href,
  className,
  children,
  ...rest
}) {
  const classes = cn(
    'inline-flex shrink-0 items-center justify-center rounded-full font-medium transition-colors duration-200',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  )
  const content = (
    <>
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={1.8} aria-hidden />}
      {children}
      {IconRight && <IconRight size={size === 'sm' ? 15 : 17} strokeWidth={1.8} aria-hidden />}
    </>
  )

  if (to) return <Link to={to} className={classes} {...rest}>{content}</Link>
  if (href) return <a href={href} className={classes} {...rest}>{content}</a>
  return <button type="button" className={classes} {...rest}>{content}</button>
}
