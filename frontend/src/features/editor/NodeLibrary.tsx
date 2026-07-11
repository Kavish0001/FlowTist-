import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Star, ChevronRight, Clock, PanelLeftClose } from 'lucide-react'
import { NODE_LIBRARY, NODE_MAP } from '@/data/nodeLibrary'
import { CATEGORIES, CATEGORY_ORDER } from '@/data/categories'
import type { CategoryId, NodeTypeDef } from '@/types'
import { Icon } from '@/components/common/Icon'
import { Input } from '@/components/ui/input'
import { Tip } from '@/components/ui/primitives'
import { useEditorStore } from '@/store/useEditorStore'
import { cn } from '@/lib/utils'

/** A single draggable node chip. */
function NodeChip({ def }: { def: NodeTypeDef }) {
  const cat = CATEGORIES[def.category]
  const favTypes = useEditorStore((s) => s.favTypes)
  const toggleFav = useEditorStore((s) => s.toggleFavType)
  const isFav = favTypes.includes(def.type)

  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/flowtist', def.type)
    e.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="group/chip lift flex cursor-grab items-center gap-2.5 rounded-lg border border-transparent bg-foreground/[0.03] px-2.5 py-2 transition-colors hover:border-border hover:bg-foreground/[0.06] active:cursor-grabbing"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ background: cat.tint, color: cat.text }}
      >
        <Icon name={def.icon} className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{def.label}</p>
        <p className="truncate text-[11px] text-muted-foreground">{def.description}</p>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation()
          toggleFav(def.type)
        }}
        className={cn(
          'shrink-0 rounded p-1 opacity-0 transition-all group-hover/chip:opacity-100',
          isFav && 'opacity-100',
        )}
      >
        <Star className={cn('h-3.5 w-3.5', isFav ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground')} />
      </button>
    </div>
  )
}

function Section({
  title,
  icon,
  color,
  defs,
  defaultOpen = true,
}: {
  title: string
  icon: React.ReactNode
  color?: string
  defs: NodeTypeDef[]
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  if (!defs.length) return null
  return (
    <div className="mb-1">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronRight className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-90')} />
        <span style={{ color }}>{icon}</span>
        {title}
        <span className="ml-auto rounded-full bg-foreground/5 px-1.5 text-[10px]">{defs.length}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-1 pb-2 pl-1 pr-0.5 pt-1">
              {defs.map((d) => (
                <NodeChip key={d.type} def={d} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function NodeLibrary({ onCollapse }: { onCollapse?: () => void }) {
  const [query, setQuery] = useState('')
  const [activeCat, setActiveCat] = useState<CategoryId | 'all'>('all')
  const favTypes = useEditorStore((s) => s.favTypes)
  const recentTypes = useEditorStore((s) => s.recentTypes)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return NODE_LIBRARY.filter((d) => {
      if (activeCat !== 'all' && d.category !== activeCat) return false
      if (!q) return true
      return (
        d.label.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.category.includes(q)
      )
    })
  }, [query, activeCat])

  const favDefs = filtered.filter((d) => favTypes.includes(d.type))
  const recentDefs = recentTypes.map((t) => NODE_MAP[t]).filter(Boolean).filter((d) => filtered.includes(d))

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-3 pt-3">
        <h2 className="text-sm font-semibold">Node Library</h2>
        {onCollapse && (
          <Tip label="Collapse">
            <button onClick={onCollapse} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </Tip>
        )}
      </div>

      <div className="px-3 pt-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search nodes…"
            className="h-9 pl-8"
          />
        </div>
      </div>

      {/* category filters */}
      <div className="flex flex-wrap gap-1.5 px-3 py-2.5">
        <button
          onClick={() => setActiveCat('all')}
          className={cn(
            'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
            activeCat === 'all' ? 'bg-primary text-primary-foreground' : 'bg-foreground/5 hover:bg-foreground/10',
          )}
        >
          All
        </button>
        {CATEGORY_ORDER.map((c) => {
          const meta = CATEGORIES[c]
          const active = activeCat === c
          return (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              className={cn(
                'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                active ? 'text-white' : 'bg-foreground/5 hover:bg-foreground/10',
              )}
              style={active ? { background: meta.strip } : undefined}
            >
              <Icon name={meta.icon} className="h-3 w-3" />
              {meta.label}
            </button>
          )
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-4">
        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
            <Search className="h-8 w-8 opacity-40" />
            No nodes match “{query}”.
          </div>
        ) : (
          <>
            <Section
              title="Favorites"
              icon={<Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
              defs={favDefs}
              defaultOpen
            />
            <Section
              title="Recently Used"
              icon={<Clock className="h-3.5 w-3.5" />}
              defs={recentDefs}
              defaultOpen={recentDefs.length > 0}
            />
            {CATEGORY_ORDER.map((c) => {
              const meta = CATEGORIES[c]
              return (
                <Section
                  key={c}
                  title={meta.label}
                  color={meta.strip}
                  icon={<Icon name={meta.icon} className="h-3.5 w-3.5" />}
                  defs={filtered.filter((d) => d.category === c)}
                />
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}
