import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Copy,
  Clipboard,
  Trash2,
  Power,
  ChevronsDownUp,
  Maximize,
  PlusCircle,
  Scissors,
} from 'lucide-react'
import { useEditorStore } from '@/store/useEditorStore'

export interface MenuState {
  x: number
  y: number
  flow: { x: number; y: number }
  nodeId: string | null
}

function Item({
  icon,
  label,
  shortcut,
  onClick,
  destructive,
  disabled,
}: {
  icon: React.ReactNode
  label: string
  shortcut?: string
  onClick: () => void
  destructive?: boolean
  disabled?: boolean
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors disabled:opacity-40 ${
        destructive ? 'text-destructive hover:bg-destructive/10' : 'hover:bg-foreground/10'
      }`}
    >
      <span className="[&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {shortcut && <span className="text-[11px] text-muted-foreground">{shortcut}</span>}
    </button>
  )
}

export function CanvasContextMenu({
  menu,
  onClose,
  onFitView,
}: {
  menu: MenuState
  onClose: () => void
  onFitView: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const deleteNode = useEditorStore((s) => s.deleteNode)
  const toggleDisabled = useEditorStore((s) => s.toggleDisabled)
  const toggleCollapse = useEditorStore((s) => s.toggleCollapse)
  const copySelection = useEditorStore((s) => s.copySelection)
  const paste = useEditorStore((s) => s.paste)
  const setSelected = useEditorStore((s) => s.setSelected)
  const clipboard = useEditorStore((s) => s.clipboard)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const isNode = Boolean(menu.nodeId)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.12 }}
      className="absolute z-50 w-52 rounded-xl glass-strong p-1.5 shadow-2xl"
      style={{ left: menu.x, top: menu.y }}
    >
      {isNode ? (
        <>
          <Item
            icon={<Copy />}
            label="Duplicate"
            shortcut="Ctrl+D"
            onClick={() => {
              duplicateNode(menu.nodeId!)
              onClose()
            }}
          />
          <Item
            icon={<Scissors />}
            label="Copy"
            shortcut="Ctrl+C"
            onClick={() => {
              setSelected([menu.nodeId!])
              copySelection()
              onClose()
            }}
          />
          <Item
            icon={<ChevronsDownUp />}
            label="Collapse / Expand"
            onClick={() => {
              toggleCollapse(menu.nodeId!)
              onClose()
            }}
          />
          <Item
            icon={<Power />}
            label="Enable / Disable"
            onClick={() => {
              toggleDisabled(menu.nodeId!)
              onClose()
            }}
          />
          <div className="my-1 h-px bg-border" />
          <Item
            icon={<Trash2 />}
            label="Delete"
            shortcut="Del"
            destructive
            onClick={() => {
              deleteNode(menu.nodeId!)
              onClose()
            }}
          />
        </>
      ) : (
        <>
          <Item
            icon={<Clipboard />}
            label="Paste"
            shortcut="Ctrl+V"
            disabled={!clipboard}
            onClick={() => {
              paste(menu.flow)
              onClose()
            }}
          />
          <Item
            icon={<PlusCircle />}
            label="Add from library"
            onClick={onClose}
          />
          <div className="my-1 h-px bg-border" />
          <Item
            icon={<Maximize />}
            label="Fit View"
            shortcut="Shift+1"
            onClick={() => {
              onFitView()
              onClose()
            }}
          />
        </>
      )}
    </motion.div>
  )
}
