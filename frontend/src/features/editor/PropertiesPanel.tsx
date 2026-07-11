import { motion } from 'framer-motion'
import { Copy, Trash2, PanelRightClose, MousePointerClick } from 'lucide-react'
import type { CategoryId, ParamDef } from '@/types'
import { NODE_MAP } from '@/data/nodeLibrary'
import { CATEGORIES, CATEGORY_ORDER } from '@/data/categories'
import { useEditorStore } from '@/store/useEditorStore'
import { Icon } from '@/components/common/Icon'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch, Tip } from '@/components/ui/primitives'
import { cn } from '@/lib/utils'

function ParamField({
  nodeId,
  def,
  value,
}: {
  nodeId: string
  def: ParamDef
  value: string | number | boolean
}) {
  const update = useEditorStore((s) => s.updateNodeData)
  const nodes = useEditorStore((s) => s.nodes)
  const node = nodes.find((n) => n.id === nodeId)!

  const setParam = (v: string | number | boolean) =>
    update(nodeId, { params: { ...node.data.params, [def.key]: v } })

  if (def.type === 'toggle') {
    return (
      <div className="flex items-center justify-between py-1">
        <Label>{def.label}</Label>
        <Switch checked={Boolean(value)} onCheckedChange={setParam} />
      </div>
    )
  }
  if (def.type === 'select') {
    return (
      <div className="space-y-1.5">
        <Label>{def.label}</Label>
        <select
          value={String(value)}
          onChange={(e) => setParam(e.target.value)}
          className="flex h-10 w-full rounded-lg border border-input bg-background/60 px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {def.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
    )
  }
  if (def.type === 'textarea') {
    return (
      <div className="space-y-1.5">
        <Label>{def.label}</Label>
        <Textarea
          value={String(value)}
          placeholder={def.placeholder}
          onChange={(e) => setParam(e.target.value)}
        />
      </div>
    )
  }
  return (
    <div className="space-y-1.5">
      <Label>{def.label}</Label>
      <Input
        type={def.type === 'number' ? 'number' : 'text'}
        value={String(value)}
        placeholder={def.placeholder}
        onChange={(e) => setParam(def.type === 'number' ? Number(e.target.value) : e.target.value)}
      />
    </div>
  )
}

export function PropertiesPanel({ onCollapse }: { onCollapse?: () => void }) {
  const selectedIds = useEditorStore((s) => s.selectedNodeIds)
  const nodes = useEditorStore((s) => s.nodes)
  const update = useEditorStore((s) => s.updateNodeData)
  const duplicateNode = useEditorStore((s) => s.duplicateNode)
  const deleteNode = useEditorStore((s) => s.deleteNode)

  const node = selectedIds.length === 1 ? nodes.find((n) => n.id === selectedIds[0]) : undefined

  if (!node) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-foreground/5">
          <MousePointerClick className="h-6 w-6 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-medium">
            {selectedIds.length > 1 ? `${selectedIds.length} nodes selected` : 'No node selected'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {selectedIds.length > 1
              ? 'Select a single node to edit its properties.'
              : 'Click a node on the canvas to edit it.'}
          </p>
        </div>
      </div>
    )
  }

  const def = NODE_MAP[node.data.type]
  const cat = CATEGORIES[node.data.colorTag ?? def.category]

  return (
    <motion.div
      key={node.id}
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
      className="flex h-full flex-col"
    >
      <div className="flex items-center justify-between px-4 pt-3.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: cat.tint, color: cat.text }}>
            <Icon name={def.icon} className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-semibold">Properties</h2>
        </div>
        {onCollapse && (
          <Tip label="Collapse">
            <button onClick={onCollapse} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
              <PanelRightClose className="h-4 w-4" />
            </button>
          </Tip>
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div className="space-y-1.5">
          <Label>Node Name</Label>
          <Input value={node.data.label} onChange={(e) => update(node.id, { label: e.target.value })} />
        </div>

        <div className="space-y-1.5">
          <Label>Description</Label>
          <Textarea
            value={node.data.description ?? ''}
            placeholder="Describe what this node does…"
            onChange={(e) => update(node.id, { description: e.target.value })}
          />
        </div>

        {/* Color tag / category */}
        <div className="space-y-1.5">
          <Label>Color Tag</Label>
          <div className="flex gap-2">
            {CATEGORY_ORDER.map((c) => {
              const meta = CATEGORIES[c]
              const active = (node.data.colorTag ?? def.category) === c
              return (
                <button
                  key={c}
                  onClick={() => update(node.id, { colorTag: c as CategoryId })}
                  className={cn(
                    'h-7 flex-1 rounded-md border-2 transition-transform hover:scale-105',
                    active ? 'border-foreground/60' : 'border-transparent',
                  )}
                  style={{ background: meta.strip }}
                  title={meta.label}
                />
              )
            })}
          </div>
        </div>

        {/* ports */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-border/60 p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Inputs</p>
            {def.inputs.length ? (
              def.inputs.map((p) => (
                <div key={p.id} className="flex items-center gap-1.5 py-0.5 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ background: cat.strip }} />
                  {p.label}
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">None</p>
            )}
          </div>
          <div className="rounded-lg border border-border/60 p-2.5">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Outputs</p>
            {def.outputs.length ? (
              def.outputs.map((p) => (
                <div key={p.id} className="flex items-center justify-end gap-1.5 py-0.5 text-xs">
                  {p.label}
                  <span className="h-2 w-2 rounded-full" style={{ background: cat.strip }} />
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">None</p>
            )}
          </div>
        </div>

        {/* parameters */}
        {def.params.length > 0 && (
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Parameters</p>
            {def.params.map((p) => (
              <ParamField key={p.key} nodeId={node.id} def={p} value={node.data.params[p.key]} />
            ))}
          </div>
        )}

        {/* execution + disabled */}
        <div className="flex items-center justify-between rounded-lg border border-border/60 p-2.5">
          <div>
            <p className="text-xs font-medium">Enabled</p>
            <p className="text-[11px] text-muted-foreground">Include this node when running</p>
          </div>
          <Switch
            checked={!node.data.disabled}
            onCheckedChange={(v) => update(node.id, { disabled: !v })}
          />
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-border/60 p-2.5 text-xs">
          <span className="text-muted-foreground">Execution status:</span>
          <span className="font-semibold capitalize">{node.data.status ?? 'idle'}</span>
        </div>
      </div>

      {/* footer actions */}
      <div className="flex gap-2 border-t border-border/60 p-3">
        <Button variant="outline" className="flex-1" onClick={() => duplicateNode(node.id)}>
          <Copy className="h-4 w-4" /> Duplicate
        </Button>
        <Button variant="destructive" className="flex-1" onClick={() => deleteNode(node.id)}>
          <Trash2 className="h-4 w-4" /> Delete
        </Button>
      </div>
    </motion.div>
  )
}
