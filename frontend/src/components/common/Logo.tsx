import { cn } from '@/lib/utils'

/** Compact FT monogram — cropped straight from the FlowTist logo artwork and
 *  baked into a rounded cream chip. Used in dense UI (top bars, menus, footer)
 *  and as the favicon source, so the brand mark is identical everywhere. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <img
      src="/ft-mark.png"
      width={size}
      height={size}
      alt=""
      aria-hidden
      draggable={false}
      className={cn(
        'shrink-0 rounded-[22%] object-cover shadow-sm ring-1 ring-primary/10 drag-none',
        className,
      )}
    />
  )
}

/** Icon + serif wordmark. Retro display type for the "FlowTist" name. */
export function Wordmark({
  size = 'md',
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const marks = { sm: 22, md: 28, lg: 40 }
  const text = { sm: 'text-lg', md: 'text-xl', lg: 'text-3xl' }
  return (
    <span className={cn('flex items-center gap-2 font-display font-semibold tracking-tight', className)}>
      <LogoMark size={marks[size]} />
      <span className={text[size]}>
        Flow<span className="text-gradient">Tist</span>
      </span>
    </span>
  )
}

/** Full generated logo lockup (the FlowTist PNG). Used large on marketing /
 *  auth surfaces where the cream artwork background reads as intentional. */
export function LogoImage({ className }: { className?: string }) {
  return (
    <img
      src="/flowtist-logo.png"
      alt="FlowTist"
      className={cn('h-auto w-full select-none object-contain drag-none', className)}
      draggable={false}
    />
  )
}
