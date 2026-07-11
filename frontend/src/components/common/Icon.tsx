import * as Lucide from 'lucide-react'
import type { LucideProps } from 'lucide-react'

/** Render a Lucide icon by its string name (used by data-driven node defs). */
export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Cmp = (Lucide as unknown as Record<string, React.ComponentType<LucideProps>>)[name]
  const Fallback = Lucide.Box
  const Resolved = Cmp ?? Fallback
  return <Resolved {...props} />
}
