import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  ArrowUpDown,
  Sun,
  Moon,
  Bell,
  Settings,
  LogOut,
  Star,
  Sparkles,
  Boxes,
  FolderOpen,
} from 'lucide-react'
import type { Canvas } from '@/types'
import { PageTransition } from '@/components/common/PageTransition'
import { GradientBlobs } from '@/components/common/Ambient'
import { Particles } from '@/components/common/Particles'
import { Wordmark } from '@/components/common/Logo'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, Tip, Skeleton } from '@/components/ui/primitives'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu'
import { CanvasCard } from './CanvasCard'
import { CanvasFormDialog, ConfirmDeleteDialog, LogoutDialog } from './dialogs'
import { SettingsDialog } from '@/features/editor/SettingsDialog'
import { NotificationsDialog } from '@/features/editor/NotificationsDialog'
import { useCanvasStore } from '@/store/useCanvasStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

type SortKey = 'updated' | 'name' | 'nodes'
const SORT_LABELS: Record<SortKey, string> = {
  updated: 'Last edited',
  name: 'Name',
  nodes: 'Node count',
}

export function DashboardPage() {
  const navigate = useNavigate()
  const canvases = useCanvasStore((s) => s.canvases)
  const createCanvas = useCanvasStore((s) => s.createCanvas)
  const renameCanvas = useCanvasStore((s) => s.renameCanvas)
  const duplicateCanvas = useCanvasStore((s) => s.duplicateCanvas)
  const deleteCanvas = useCanvasStore((s) => s.deleteCanvas)
  const toggleFavorite = useCanvasStore((s) => s.toggleFavorite)
  const recentIds = useCanvasStore((s) => s.recentIds)

  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const theme = useSettingsStore((s) => s.theme)
  const toggleTheme = useSettingsStore((s) => s.toggleTheme)

  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('updated')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [loading, setLoading] = useState(true)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Canvas | null>(null)
  const [deleting, setDeleting] = useState<Canvas | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 550)
    return () => clearTimeout(t)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = canvases.filter(
      (c) => !q || c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
    )
    return [...list].sort((a, b) => {
      if (sort === 'name') return a.title.localeCompare(b.title)
      if (sort === 'nodes') return b.nodeCount - a.nodeCount
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  }, [canvases, query, sort])

  const favorites = filtered.filter((c) => c.favorite)
  const recentSet = recentIds()
  const recent = recentSet.map((id) => filtered.find((c) => c.id === id)).filter(Boolean) as Canvas[]

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const handleSubmit = (title: string, description: string) => {
    if (editing) {
      renameCanvas(editing.id, title, description)
      toast.success('Canvas updated')
      setFormOpen(false)
    } else {
      const c = createCanvas({ title, description })
      toast.success('Canvas created', 'Opening the editor…')
      setFormOpen(false)
      navigate(`/editor/${c.id}`)
    }
  }

  const totalNodes = canvases.reduce((sum, c) => sum + c.nodeCount, 0)

  return (
    <PageTransition className="relative min-h-screen bg-background">
      <GradientBlobs className="opacity-50" />
      <Particles density={0.00003} />

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/60 glass">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Wordmark size="sm" />
          <div className="relative ml-2 hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search canvases…"
              className="h-9 pl-9"
            />
          </div>
          <div className="flex-1 md:hidden" />
          <Tip label={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
            <Button variant="ghost" size="icon-sm" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </Tip>
          <Tip label="Notifications">
            <Button variant="ghost" size="icon-sm" onClick={() => setNotifOpen(true)}>
              <span className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-primary" />
              </span>
            </Button>
          </Tip>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="rounded-full outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring">
                <Avatar name={user?.name ?? 'User'} color={user?.avatarColor ?? '#6366f1'} size={32} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold normal-case text-foreground">{user?.name}</span>
                  <span className="text-xs font-normal normal-case text-muted-foreground">{user?.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
                <Settings /> Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive onClick={() => setLogoutOpen(true)}>
                <LogOut /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-bold tracking-tight"
            >
              {greeting()}, {user?.name?.split(' ')[0] ?? 'there'}.
            </motion.h1>
            <p className="mt-1 text-muted-foreground">
              {canvases.length} canvas{canvases.length === 1 ? '' : 'es'} · {totalNodes} nodes across your workspace.
            </p>
          </div>
          <Button variant="gradient" size="lg" onClick={openCreate}>
            <Plus className="h-4 w-4" /> New Canvas
          </Button>
        </div>

        {/* mobile search */}
        <div className="relative mb-4 md:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search canvases…" className="pl-9" />
        </div>

        {/* Favorites */}
        {!loading && favorites.length > 0 && (
          <section className="mb-8">
            <SectionHeading icon={<Star className="h-4 w-4 fill-amber-400 text-amber-400" />} title="Favorites" />
            <div className={gridClass(view)}>
              {favorites.map((c) => (
                <CanvasCard
                  key={c.id}
                  canvas={c}
                  view={view}
                  onRename={(x) => {
                    setEditing(x)
                    setFormOpen(true)
                  }}
                  onDelete={setDeleting}
                  onDuplicate={(id) => {
                    duplicateCanvas(id)
                    toast.success('Canvas duplicated')
                  }}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* Recent */}
        {!loading && recent.length > 0 && (
          <section className="mb-8">
            <SectionHeading icon={<Sparkles className="h-4 w-4 text-primary" />} title="Recent" />
            <div className={gridClass(view)}>
              {recent.slice(0, view === 'grid' ? 3 : 4).map((c) => (
                <CanvasCard
                  key={c.id}
                  canvas={c}
                  view={view}
                  onRename={(x) => {
                    setEditing(x)
                    setFormOpen(true)
                  }}
                  onDelete={setDeleting}
                  onDuplicate={(id) => {
                    duplicateCanvas(id)
                    toast.success('Canvas duplicated')
                  }}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* All canvases + controls */}
        <div className="mb-4 flex items-center justify-between">
          <SectionHeading icon={<FolderOpen className="h-4 w-4 text-muted-foreground" />} title="All canvases" count={filtered.length} />
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <ArrowUpDown className="h-3.5 w-3.5" /> {SORT_LABELS[sort]}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                  <DropdownMenuCheckboxItem key={k} checked={sort === k} onCheckedChange={() => setSort(k)}>
                    {SORT_LABELS[k]}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="flex overflow-hidden rounded-lg border border-border">
              <button
                onClick={() => setView('grid')}
                className={cn('p-2 transition-colors', view === 'grid' ? 'bg-primary text-primary-foreground' : 'hover:bg-foreground/5')}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView('list')}
                className={cn('p-2 transition-colors', view === 'list' ? 'bg-primary text-primary-foreground' : 'hover:bg-foreground/5')}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className={gridClass('grid')}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl glass p-4">
                <Skeleton className="mb-4 h-28 w-full" />
                <Skeleton className="mb-2 h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState hasQuery={Boolean(query)} onCreate={openCreate} />
        ) : (
          <AnimatePresence mode="popLayout">
            <div className={gridClass(view)}>
              {filtered.map((c) => (
                <CanvasCard
                  key={c.id}
                  canvas={c}
                  view={view}
                  onRename={(x) => {
                    setEditing(x)
                    setFormOpen(true)
                  }}
                  onDelete={setDeleting}
                  onDuplicate={(id) => {
                    duplicateCanvas(id)
                    toast.success('Canvas duplicated')
                  }}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </main>

      {/* Dialogs */}
      <CanvasFormDialog open={formOpen} onOpenChange={setFormOpen} initial={editing} onSubmit={handleSubmit} />
      <ConfirmDeleteDialog
        canvas={deleting}
        onOpenChange={(v) => !v && setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            deleteCanvas(deleting.id)
            toast.success('Canvas deleted')
          }
          setDeleting(null)
        }}
      />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <NotificationsDialog open={notifOpen} onOpenChange={setNotifOpen} />
      <LogoutDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        onConfirm={() => {
          logout()
          navigate('/login')
        }}
      />
    </PageTransition>
  )
}

function gridClass(view: 'grid' | 'list') {
  return view === 'grid'
    ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
    : 'flex flex-col gap-2.5'
}

function SectionHeading({ icon, title, count }: { icon: React.ReactNode; title: string; count?: number }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      {icon}
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      {count !== undefined && (
        <span className="rounded-full bg-foreground/5 px-2 py-0.5 text-xs text-muted-foreground">{count}</span>
      )}
    </div>
  )
}

function EmptyState({ hasQuery, onCreate }: { hasQuery: boolean; onCreate: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center gap-4 rounded-2xl glass py-16 text-center"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/15">
        <Boxes className="h-8 w-8 text-primary" />
      </div>
      <div>
        <p className="text-lg font-semibold">{hasQuery ? 'No matching canvases' : 'No canvases yet'}</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {hasQuery ? 'Try a different search term.' : 'Create your first pipeline and start connecting nodes.'}
        </p>
      </div>
      {!hasQuery && (
        <Button variant="gradient" onClick={onCreate}>
          <Plus className="h-4 w-4" /> Create your first canvas
        </Button>
      )}
    </motion.div>
  )
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}
