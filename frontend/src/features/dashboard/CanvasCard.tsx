import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MoreVertical,
  Star,
  Pencil,
  Copy,
  Trash2,
  Boxes,
  GitBranch,
  Clock,
  ArrowRight,
} from 'lucide-react'
import type { Canvas } from '@/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { CATEGORIES } from '@/data/categories'
import { NODE_MAP } from '@/data/nodeLibrary'
import { timeAgo, cn } from '@/lib/utils'

function MiniPreview({ canvas }: { canvas: Canvas }) {
  const nodes = canvas.nodes.slice(0, 5)
  if (!nodes.length) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
        <span className="rounded-full bg-foreground/5 px-3 py-1">Empty canvas</span>
      </div>
    )
  }
  // normalize positions into the preview box
  const xs = nodes.map((n) => n.position.x)
  const ys = nodes.map((n) => n.position.y)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const spanX = Math.max(...xs) - minX || 1
  const spanY = Math.max(...ys) - minY || 1
  return (
    <div className="relative h-full w-full">
      {nodes.map((n) => {
        const cat = CATEGORIES[n.data.colorTag ?? 'logic']
        const left = 8 + ((n.position.x - minX) / spanX) * 78
        const top = 12 + ((n.position.y - minY) / spanY) * 62
        return (
          <div
            key={n.id}
            className="absolute flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] font-medium shadow-sm"
            style={{ left: `${left}%`, top: `${top}%`, background: cat.tint, color: cat.text }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.strip }} />
            {NODE_MAP[n.data.type]?.label ?? n.data.label}
          </div>
        )
      })}
    </div>
  )
}

interface Props {
  canvas: Canvas
  view: 'grid' | 'list'
  onRename: (c: Canvas) => void
  onDelete: (c: Canvas) => void
  onDuplicate: (id: string) => void
  onToggleFavorite: (id: string) => void
}

export function CanvasCard({ canvas, view, onRename, onDelete, onDuplicate, onToggleFavorite }: Props) {
  const navigate = useNavigate()
  const open = () => navigate(`/editor/${canvas.id}`)

  const menu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={(e) => e.stopPropagation()}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={open}>
          <ArrowRight /> Open
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onToggleFavorite(canvas.id)}>
          <Star className={cn(canvas.favorite && 'fill-amber-400 text-amber-400')} />
          {canvas.favorite ? 'Unpin' : 'Pin to favorites'}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onRename(canvas)}>
          <Pencil /> Rename
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDuplicate(canvas.id)}>
          <Copy /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onClick={() => onDelete(canvas)}>
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  if (view === 'list') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={open}
        className="group flex cursor-pointer items-center gap-4 rounded-xl glass p-3 lift"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-accent/15">
          <GitBranch className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-semibold">{canvas.title}</p>
            {canvas.favorite && <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />}
          </div>
          <p className="truncate text-sm text-muted-foreground">{canvas.description || 'No description'}</p>
        </div>
        <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
          <Boxes className="h-3.5 w-3.5" /> {canvas.nodeCount}
        </div>
        <div className="hidden w-24 items-center gap-1.5 text-xs text-muted-foreground md:flex">
          <Clock className="h-3.5 w-3.5" /> {timeAgo(canvas.updatedAt)}
        </div>
        {menu}
      </motion.div>
    )
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={open}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl glass lift"
    >
      <div className="relative h-32 overflow-hidden border-b border-border/50 bg-gradient-to-br from-primary/[0.06] to-accent/[0.06]">
        <MiniPreview canvas={canvas} />
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(canvas.id)
          }}
          className="absolute right-2 top-2 rounded-lg bg-background/70 p-1.5 backdrop-blur transition-transform hover:scale-110"
        >
          <Star className={cn('h-4 w-4', canvas.favorite ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground')} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-semibold">{canvas.title}</h3>
          {menu}
        </div>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">
          {canvas.description || 'No description yet.'}
        </p>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Boxes className="h-3.5 w-3.5" /> {canvas.nodeCount} nodes
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {timeAgo(canvas.updatedAt)}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
