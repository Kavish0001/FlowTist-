import { useMemo, useState } from 'react'
import { useReactFlow } from 'reactflow'
import { Search, CornerDownLeft } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { NODE_LIBRARY } from '@/data/nodeLibrary'
import { CATEGORIES } from '@/data/categories'
import { Icon } from '@/components/common/Icon'
import { useEditorStore } from '@/store/useEditorStore'
import { cn } from '@/lib/utils'

/** Ctrl/⌘+K command palette: fuzzy search the library, Enter to drop a node
 *  in the center of the current viewport. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const addNode = useEditorStore((s) => s.addNode)
  const { screenToFlowPosition } = useReactFlow()

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = NODE_LIBRARY.filter(
      (d) => !q || d.label.toLowerCase().includes(q) || d.description.toLowerCase().includes(q) || d.category.includes(q),
    )
    return list.slice(0, 8)
  }, [query])

  const choose = (type: string) => {
    const center = screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
    addNode(type, center)
    onOpenChange(false)
    setQuery('')
    setActive(0)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="max-w-xl gap-0 overflow-hidden p-0">
        <div className="flex items-center gap-2 border-b border-border/60 px-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, results.length - 1))
              if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0))
              if (e.key === 'Enter' && results[active]) choose(results[active].type)
            }}
            placeholder="Search nodes to add…"
            className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No nodes found.</p>
          ) : (
            results.map((d, i) => {
              const cat = CATEGORIES[d.category]
              return (
                <button
                  key={d.type}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(d.type)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                    i === active ? 'bg-foreground/10' : 'hover:bg-foreground/5',
                  )}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: cat.tint, color: cat.text }}>
                    <Icon name={d.icon} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{d.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{d.description}</p>
                  </div>
                  <span className="rounded px-1.5 py-0.5 text-[10px] font-medium" style={{ background: cat.tint, color: cat.text }}>
                    {cat.label}
                  </span>
                  {i === active && <CornerDownLeft className="h-3.5 w-3.5 text-muted-foreground" />}
                </button>
              )
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
