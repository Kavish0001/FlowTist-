import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Handle, Position, useUpdateNodeInternals, type NodeProps } from 'reactflow'
import { motion } from 'framer-motion'
import {
  ChevronDown,
  Circle,
  Copy,
  Loader2,
  CheckCircle2,
  XCircle,
  Power,
  Trash2,
} from 'lucide-react'
import type { FlowNodeData, NodeTypeDef } from '@/types'
import { NODE_MAP } from '@/data/nodeLibrary'
import { CATEGORIES } from '@/data/categories'
import { Icon } from '@/components/common/Icon'
import { useEditorStore } from '@/store/useEditorStore'
import { extractVariables } from '@/lib/textVariables'
import { cn } from '@/lib/utils'

interface LeftHandle {
  id: string
  label: string
  /** True for handles derived from `{{ variable }}` tokens (Part 3). */
  dynamic: boolean
}

function StatusDot({ status }: { status?: FlowNodeData['status'] }) {
  if (status === 'running')
    return <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
  if (status === 'success')
    return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
  if (status === 'error') return <XCircle className="h-3.5 w-3.5 text-red-500" />
  return <Circle className="h-3.5 w-3.5 text-muted-foreground/40" />
}

/** Inline, auto-resizing text editor used by text-param nodes (Part 3).
 *  The textarea's height tracks its content so the node grows as the user types. */
function AutoTextArea({
  value,
  placeholder,
  onChange,
}: {
  value: string
  placeholder?: string
  onChange: (v: string) => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  return (
    <textarea
      ref={ref}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      rows={2}
      className="nodrag nowheel w-full resize-none rounded-lg border border-input bg-background/60 px-2.5 py-2 text-xs leading-relaxed shadow-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-ring"
    />
  )
}

/** Grow the node width with the longest line of text, within sensible bounds. */
function widthForText(text: string, label: string): number {
  const longest = Math.max(
    label.length + 8,
    ...text.split('\n').map((line) => line.length),
  )
  const px = 232 + Math.max(0, longest - 22) * 6.2
  return Math.min(440, Math.max(232, Math.round(px)))
}

function FlowNodeInner({ id, data, selected }: NodeProps<FlowNodeData>) {
  const def = NODE_MAP[data.type] as NodeTypeDef | undefined
  const cat = CATEGORIES[data.colorTag ?? def?.category ?? 'logic']
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(data.label)

  const renameNode = useEditorStore((s) => s.renameNode)
  const toggleCollapse = useEditorStore((s) => s.toggleCollapse)
  const toggleDisabled = useEditorStore((s) => s.toggleDisabled)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const deleteNode = useEditorStore((s) => s.deleteNode)
  const updateNodeData = useEditorStore((s) => s.updateNodeData)
  const updateNodeInternals = useUpdateNodeInternals()

  // ---- Part 3: text-param handling (inline editor + variable handles) ----
  const textParam = def?.textParam
  const textValue = textParam ? String(data.params[textParam] ?? '') : ''
  const variables = useMemo(
    () => (textParam ? extractVariables(textValue) : []),
    [textParam, textValue],
  )

  // Left-side handles = the node's static inputs plus one per unique variable.
  const leftHandles: LeftHandle[] = useMemo(() => {
    const staticInputs: LeftHandle[] = (def?.inputs ?? []).map((p) => ({
      id: p.id,
      label: p.label,
      dynamic: false,
    }))
    const dynamicInputs: LeftHandle[] = variables.map((v) => ({
      id: `var-${v}`,
      label: v,
      dynamic: true,
    }))
    return [...staticInputs, ...dynamicInputs]
  }, [def?.inputs, variables])

  // React Flow caches handle positions; tell it to re-measure when the set of
  // handles changes or the node resizes, so edges stay attached correctly.
  const handleKey = leftHandles.map((h) => h.id).join('|')
  useEffect(() => {
    updateNodeInternals(id)
  }, [id, handleKey, textValue, data.collapsed, updateNodeInternals])

  if (!def) return null

  const commitRename = () => {
    setEditing(false)
    if (draft.trim() && draft !== data.label) renameNode(id, draft.trim())
    else setDraft(data.label)
  }

  const setTextValue = (v: string) => {
    if (!textParam) return
    updateNodeData(id, { params: { ...data.params, [textParam]: v } })
  }

  const outputs = def.outputs
  const nodeWidth =
    textParam && !data.collapsed ? widthForText(textValue, data.label) : 230

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: data.disabled ? 0.55 : 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      style={{
        width: nodeWidth,
        boxShadow: selected ? `0 0 0 1px ${cat.strip}55, 0 18px 40px -18px ${cat.glow}` : undefined,
      }}
      className={cn(
        'ft-node group relative overflow-hidden rounded-xl glass-strong shadow-lg transition-shadow',
        selected && 'shadow-xl',
        data.disabled && 'grayscale',
      )}
    >
      {/* colored category strip */}
      <div className="h-1.5 w-full" style={{ background: cat.strip }} />

      {/* input handles (static + dynamic variables) */}
      {leftHandles.map((h, i) => {
        const top = `${((i + 1) / (leftHandles.length + 1)) * 100}%`
        return (
          <Handle
            key={h.id}
            id={h.id}
            type="target"
            position={Position.Left}
            style={{ top }}
            className={cn(h.dynamic && '!bg-primary')}
          />
        )
      })}
      {/* output handles */}
      {outputs.map((port, i) => (
        <Handle
          key={port.id}
          id={port.id}
          type="source"
          position={Position.Right}
          style={{ top: `${((i + 1) / (outputs.length + 1)) * 100}%` }}
        />
      ))}

      {/* header */}
      <div className="flex items-center gap-2 px-3 py-2">
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          style={{ background: cat.tint, color: cat.text }}
        >
          <Icon name={def.icon} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename()
                if (e.key === 'Escape') {
                  setDraft(data.label)
                  setEditing(false)
                }
              }}
              className="w-full rounded border border-input bg-background px-1 py-0.5 text-sm font-semibold outline-none focus:ring-1 focus:ring-ring"
            />
          ) : (
            <p
              className="truncate text-sm font-semibold leading-tight"
              onDoubleClick={() => {
                setDraft(data.label)
                setEditing(true)
              }}
              title="Double-click to rename"
            >
              {data.label}
            </p>
          )}
          <p className="truncate text-[10px] uppercase tracking-wide text-muted-foreground">
            {cat.label}
          </p>
        </div>
        <StatusDot status={data.status} />
        <button
          onClick={() => toggleCollapse(id)}
          className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
          title="Collapse"
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform', data.collapsed && '-rotate-90')} />
        </button>
      </div>

      {/* body */}
      {!data.collapsed && (
        <div className="space-y-2 border-t border-border/60 px-3 py-2.5 text-xs">
          {textParam ? (
            <>
              {/* Inline auto-resizing editor (Part 3) */}
              <AutoTextArea
                value={textValue}
                placeholder={def.params.find((p) => p.key === textParam)?.placeholder}
                onChange={setTextValue}
              />
              {/* Variables surfaced as left handles */}
              {variables.length > 0 && (
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                    Inputs
                  </span>
                  {variables.map((v) => (
                    <span
                      key={v}
                      className="rounded-md bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary"
                    >
                      {v}
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {def.params.slice(0, 3).map((p) => {
                const val = data.params[p.key]
                return (
                  <div key={p.key} className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">{p.label}</span>
                    <span className="max-w-[120px] truncate font-medium text-foreground/90">
                      {val === '' || val === undefined ? '—' : String(val)}
                    </span>
                  </div>
                )
              })}
              {/* port legend */}
              <div className="flex items-center justify-between pt-1 text-[10px] text-muted-foreground">
                <span>{leftHandles.length} in</span>
                <span>{outputs.length} out</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* hover quick actions */}
      <div className="pointer-events-none absolute right-2 top-9 flex gap-1 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100">
        <button
          onClick={() => toggleDisabled(id)}
          className="rounded-md bg-background/80 p-1 shadow-sm hover:text-primary"
          title={data.disabled ? 'Enable' : 'Disable'}
        >
          <Power className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => duplicateNode(id)}
          className="rounded-md bg-background/80 p-1 shadow-sm hover:text-primary"
          title="Duplicate"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => deleteNode(id)}
          className="rounded-md bg-background/80 p-1 shadow-sm hover:text-destructive"
          title="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  )
}

export const FlowNode = memo(FlowNodeInner)
