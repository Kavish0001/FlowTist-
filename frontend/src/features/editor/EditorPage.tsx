import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ReactFlowProvider } from 'reactflow'
import { AnimatePresence, motion } from 'framer-motion'
import { PanelLeftOpen, PanelRightOpen, Boxes, SlidersHorizontal } from 'lucide-react'
import { EditorCanvas } from './EditorCanvas'
import { EditorTopBar } from './EditorTopBar'
import { NodeLibrary } from './NodeLibrary'
import { PropertiesPanel } from './PropertiesPanel'
import { CommandPalette } from './CommandPalette'
import { SettingsDialog } from './SettingsDialog'
import { NotificationsDialog } from './NotificationsDialog'
import { useKeyboardShortcuts } from './useKeyboardShortcuts'
import { GradientBlobs } from '@/components/common/Ambient'
import { Tip } from '@/components/ui/primitives'
import { useCanvasStore } from '@/store/useCanvasStore'
import { useEditorStore } from '@/store/useEditorStore'

function EditorShell() {
  const { canvasId } = useParams<{ canvasId: string }>()
  const navigate = useNavigate()
  const getCanvas = useCanvasStore((s) => s.getCanvas)
  const touchRecent = useCanvasStore((s) => s.touchRecent)
  const canvases = useCanvasStore((s) => s.canvases)
  const load = useEditorStore((s) => s.load)
  const reset = useEditorStore((s) => s.reset)

  const [libOpen, setLibOpen] = useState(true)
  const [propsOpen, setPropsOpen] = useState(true)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const canvas = canvasId ? getCanvas(canvasId) : undefined
  const selectedCount = useEditorStore((s) => s.selectedNodeIds.length)

  useEffect(() => {
    if (!canvas) return
    load(canvas)
    touchRecent(canvas.id)
    return () => reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvasId])

  useKeyboardShortcuts(() => setPaletteOpen(true))

  // auto open properties when a node gets selected on small screens
  useEffect(() => {
    if (selectedCount === 1 && window.innerWidth >= 768) setPropsOpen(true)
  }, [selectedCount])

  if (!canvas) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <p className="text-lg font-semibold">Canvas not found</p>
        <button onClick={() => navigate('/dashboard')} className="text-primary hover:underline">
          Back to dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-background">
      <GradientBlobs className="opacity-40" />

      <EditorTopBar
        canvas={canvas}
        onOpenSearch={() => setPaletteOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenNotifications={() => setNotifOpen(true)}
      />

      <div className="relative flex min-h-0 flex-1">
        {/* Left: Node Library */}
        <AnimatePresence initial={false}>
          {libOpen && (
            <motion.aside
              key="lib"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 288, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="z-10 hidden shrink-0 overflow-hidden border-r border-border/60 glass md:block"
            >
              <div className="h-full w-72">
                <NodeLibrary onCollapse={() => setLibOpen(false)} />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Center: Canvas */}
        <main className="relative min-w-0 flex-1">
          <EditorCanvas />

          {/* collapsed panel openers */}
          {!libOpen && (
            <Tip label="Open node library" side="right">
              <button
                onClick={() => setLibOpen(true)}
                className="absolute left-3 top-3 z-10 hidden rounded-lg glass-strong p-2 shadow-md md:block"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </Tip>
          )}
          {!propsOpen && (
            <Tip label="Open properties" side="left">
              <button
                onClick={() => setPropsOpen(true)}
                className="absolute right-3 top-3 z-10 hidden rounded-lg glass-strong p-2 shadow-md md:block"
              >
                <PanelRightOpen className="h-4 w-4" />
              </button>
            </Tip>
          )}
        </main>

        {/* Right: Properties */}
        <AnimatePresence initial={false}>
          {propsOpen && (
            <motion.aside
              key="props"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="z-10 hidden shrink-0 overflow-hidden border-l border-border/60 glass md:block"
            >
              <div className="h-full w-80">
                <PropertiesPanel onCollapse={() => setPropsOpen(false)} />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile bottom bar for panel access */}
      <MobilePanels />

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <NotificationsDialog open={notifOpen} onOpenChange={setNotifOpen} />
    </div>
  )
}

/** Slide-over library + properties for mobile / tablet. */
function MobilePanels() {
  const [view, setView] = useState<null | 'lib' | 'props'>(null)
  return (
    <>
      <div className="pointer-events-auto fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 gap-2 rounded-full glass-strong p-1.5 shadow-xl md:hidden">
        <button onClick={() => setView('lib')} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-foreground/10">
          <Boxes className="h-4 w-4" /> Nodes
        </button>
        <button onClick={() => setView('props')} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:bg-foreground/10">
          <SlidersHorizontal className="h-4 w-4" /> Properties
        </button>
      </div>

      <AnimatePresence>
        {view && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setView(null)}
              className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm md:hidden"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
              className="fixed inset-x-0 bottom-0 z-50 h-[75vh] overflow-hidden rounded-t-2xl glass-strong shadow-2xl md:hidden"
            >
              <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-foreground/20" />
              <div className="h-[calc(75vh-12px)]">
                {view === 'lib' ? <NodeLibrary /> : <PropertiesPanel />}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export function EditorPage() {
  return (
    <ReactFlowProvider>
      <EditorShell />
    </ReactFlowProvider>
  )
}
