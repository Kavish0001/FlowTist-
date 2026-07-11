import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Undo2,
  Redo2,
  Play,
  ShieldCheck,
  Download,
  Share2,
  Bell,
  Settings,
  Sun,
  Moon,
  Check,
  Loader2,
  ArrowLeft,
  LayoutGrid,
  LogOut,
  Search,
  Send,
} from 'lucide-react'
import type { Canvas } from '@/types'
import { Wordmark } from '@/components/common/Logo'
import { Button } from '@/components/ui/button'
import { Avatar, Tip } from '@/components/ui/primitives'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useEditorStore } from '@/store/useEditorStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { useAuthStore } from '@/store/useAuthStore'
import { useCanvasStore } from '@/store/useCanvasStore'
import { toast } from '@/components/ui/toast'
import { parsePipeline, PipelineParseError, type ParseResult } from '@/lib/api'
import { SubmitResultDialog } from './SubmitResultDialog'
import { cn } from '@/lib/utils'

function IconBtn({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick?: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <Tip label={label}>
      <Button variant="ghost" size="icon-sm" onClick={onClick} disabled={disabled}>
        {children}
      </Button>
    </Tip>
  )
}

export function EditorTopBar({
  canvas,
  onOpenSearch,
  onOpenSettings,
  onOpenNotifications,
}: {
  canvas: Canvas
  onOpenSearch: () => void
  onOpenSettings: () => void
  onOpenNotifications: () => void
}) {
  const navigate = useNavigate()
  const [title, setTitle] = useState(canvas.title)
  const [editingTitle, setEditingTitle] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<ParseResult | null>(null)

  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const canUndo = useEditorStore((s) => s.past.length > 0)
  const canRedo = useEditorStore((s) => s.future.length > 0)
  const dirty = useEditorStore((s) => s.dirty)
  const running = useEditorStore((s) => s.running)
  const run = useEditorStore((s) => s.run)
  const validate = useEditorStore((s) => s.validate)
  const nodes = useEditorStore((s) => s.nodes)
  const edges = useEditorStore((s) => s.edges)

  const renameCanvas = useCanvasStore((s) => s.renameCanvas)
  const theme = useSettingsStore((s) => s.theme)
  const toggleTheme = useSettingsStore((s) => s.toggleTheme)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const commitTitle = () => {
    setEditingTitle(false)
    const t = title.trim()
    if (t && t !== canvas.title) renameCanvas(canvas.id, t)
    else setTitle(canvas.title)
  }

  const handleValidate = () => {
    const issues = validate()
    if (!issues.length) toast.success('Validation passed', 'Your pipeline is a valid DAG.')
    else toast.error(`${issues.length} issue${issues.length > 1 ? 's' : ''} found`, issues[0].message)
  }

  const handleRun = async () => {
    const issues = validate()
    if (issues.some((i) => i.message.includes('cycle'))) {
      toast.error('Cannot run', 'Resolve the cycle first.')
      return
    }
    toast.info('Running pipeline…', `${nodes.length} nodes`)
    await run()
    toast.success('Run complete', 'All nodes executed.')
  }

  const handleSubmit = async () => {
    if (submitting) return
    if (!nodes.length) {
      toast.error('Nothing to submit', 'Add at least one node to the canvas first.')
      return
    }
    setSubmitting(true)
    try {
      const res = await parsePipeline(nodes, edges)
      setResult(res)
    } catch (err) {
      const message =
        err instanceof PipelineParseError
          ? err.message
          : 'Something went wrong while parsing the pipeline.'
      toast.error('Submit failed', message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleExport = () => {
    const payload = { title: canvas.title, nodes, edges, exportedAt: new Date().toISOString() }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${canvas.title.replace(/\s+/g, '-').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Exported', 'Pipeline saved as JSON.')
  }

  const handleShare = async () => {
    const link = `${window.location.origin}/editor/${canvas.id}`
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Share link copied', link)
    } catch {
      toast.info('Share link', link)
    }
  }

  return (
    <header className="z-20 flex h-14 items-center gap-2 border-b border-border/60 px-3 glass">
      {/* left */}
      <div className="flex items-center gap-1">
        <IconBtn label="Back to dashboard" onClick={() => navigate('/dashboard')}>
          <ArrowLeft className="h-4 w-4" />
        </IconBtn>
        <button onClick={() => navigate('/dashboard')} className="hidden sm:block">
          <Wordmark size="sm" />
        </button>
      </div>

      <div className="mx-1 hidden h-6 w-px bg-border md:block" />

      {/* canvas name + autosave */}
      <div className="flex min-w-0 items-center gap-2">
        {editingTitle ? (
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => e.key === 'Enter' && commitTitle()}
            className="w-44 rounded-md border border-input bg-background px-2 py-1 text-sm font-semibold outline-none focus:ring-1 focus:ring-ring"
          />
        ) : (
          <button
            onClick={() => {
              setTitle(canvas.title)
              setEditingTitle(true)
            }}
            className="truncate rounded-md px-2 py-1 text-sm font-semibold transition-colors hover:bg-foreground/5"
            title="Rename canvas"
          >
            {canvas.title}
          </button>
        )}
        <span
          className={cn(
            'hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium lg:flex',
            dirty ? 'bg-amber-500/10 text-amber-600' : 'bg-emerald-500/10 text-emerald-600',
          )}
        >
          {dirty ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
          {dirty ? 'Saving…' : 'Auto Saved'}
        </span>
      </div>

      <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

      <IconBtn label="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
        <Undo2 className="h-4 w-4" />
      </IconBtn>
      <IconBtn label="Redo (Ctrl+Y)" onClick={redo} disabled={!canRedo}>
        <Redo2 className="h-4 w-4" />
      </IconBtn>
      <IconBtn label="Search nodes (Ctrl+K)" onClick={onOpenSearch}>
        <Search className="h-4 w-4" />
      </IconBtn>

      <div className="flex-1" />

      {/* actions */}
      <Button variant="ghost" size="sm" onClick={handleValidate} className="hidden md:inline-flex">
        <ShieldCheck className="h-4 w-4" /> Validate
      </Button>
      <Button variant="ghost" size="sm" onClick={handleRun} disabled={running}>
        {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
        Run
      </Button>
      <Button variant="gradient" size="sm" onClick={handleSubmit} disabled={submitting}>
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Submit
      </Button>

      <div className="mx-1 hidden h-6 w-px bg-border sm:block" />

      <IconBtn label="Export JSON" onClick={handleExport}>
        <Download className="h-4 w-4" />
      </IconBtn>
      <IconBtn label="Share" onClick={handleShare}>
        <Share2 className="h-4 w-4" />
      </IconBtn>
      <IconBtn label="Notifications" onClick={onOpenNotifications}>
        <span className="relative">
          <Bell className="h-4 w-4" />
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-primary" />
        </span>
      </IconBtn>
      <IconBtn label={theme === 'dark' ? 'Light mode' : 'Dark mode'} onClick={toggleTheme}>
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </IconBtn>
      <IconBtn label="Settings" onClick={onOpenSettings}>
        <Settings className="h-4 w-4" />
      </IconBtn>

      {/* profile */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="ml-1 rounded-full outline-none ring-offset-2 ring-offset-background transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring">
            <Avatar name={user?.name ?? 'User'} color={user?.avatarColor ?? '#6366f1'} size={30} />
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
          <DropdownMenuItem onClick={() => navigate('/dashboard')}>
            <LayoutGrid /> Dashboard
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onOpenSettings}>
            <Settings /> Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem destructive onClick={logout}>
            <LogOut /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SubmitResultDialog result={result} onClose={() => setResult(null)} />
    </header>
  )
}
