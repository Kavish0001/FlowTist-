import { create } from 'zustand'
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type Viewport,
} from 'reactflow'
import type { Canvas, ExecStatus, FlowEdge, FlowNode, FlowNodeData } from '@/types'
import { makeNodeData } from '@/data/nodeLibrary'
import { readJSON, writeJSON } from '@/lib/storage'
import { uid } from '@/lib/utils'
import { useCanvasStore } from './useCanvasStore'

const FAV_KEY = 'flowtist:nodeFav'
const RECENT_KEY = 'flowtist:nodeRecent'
const HISTORY_LIMIT = 60

interface Snapshot {
  nodes: FlowNode[]
  edges: FlowEdge[]
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v))
}

function edgeStyle(): Partial<FlowEdge> {
  return {
    type: 'smoothstep',
    animated: true,
    markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
  }
}

interface EditorState {
  canvasId: string | null
  nodes: FlowNode[]
  edges: FlowEdge[]
  viewport: Viewport
  past: Snapshot[]
  future: Snapshot[]
  selectedNodeIds: string[]
  clipboard: Snapshot | null
  dirty: boolean
  running: boolean

  favTypes: string[]
  recentTypes: string[]

  load: (canvas: Canvas) => void
  reset: () => void

  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (c: Connection) => void
  setViewport: (v: Viewport) => void

  pushHistory: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  addNode: (type: string, position: { x: number; y: number }) => void
  updateNodeData: (id: string, patch: Partial<FlowNodeData>) => void
  renameNode: (id: string, label: string) => void
  toggleCollapse: (id: string) => void
  toggleDisabled: (id: string) => void
  deleteNode: (id: string) => void
  duplicateNode: (id: string) => void
  deleteSelected: () => void
  copySelection: () => void
  paste: (at?: { x: number; y: number }) => void
  setSelected: (ids: string[]) => void

  toggleFavType: (type: string) => void
  markRecentType: (type: string) => void

  run: () => Promise<void>
  validate: () => { nodeId?: string; message: string }[]

  save: () => void
}

const DEFAULT_VIEWPORT: Viewport = { x: 0, y: 0, zoom: 1 }

export const useEditorStore = create<EditorState>((set, get) => ({
  canvasId: null,
  nodes: [],
  edges: [],
  viewport: DEFAULT_VIEWPORT,
  past: [],
  future: [],
  selectedNodeIds: [],
  clipboard: null,
  dirty: false,
  running: false,
  favTypes: readJSON<string[]>(FAV_KEY, ['llm', 'text', 'filter']),
  recentTypes: readJSON<string[]>(RECENT_KEY, []),

  load: (canvas) => {
    set({
      canvasId: canvas.id,
      nodes: clone(canvas.nodes),
      edges: clone(canvas.edges),
      viewport: canvas.viewport ?? DEFAULT_VIEWPORT,
      past: [],
      future: [],
      selectedNodeIds: [],
      dirty: false,
    })
  },

  reset: () =>
    set({
      canvasId: null,
      nodes: [],
      edges: [],
      past: [],
      future: [],
      selectedNodeIds: [],
      dirty: false,
    }),

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) as FlowNode[] })
    const selectChange = changes.find((c) => c.type === 'select')
    if (selectChange) {
      const ids = (applyNodeChanges(changes, get().nodes) as FlowNode[])
        .filter((n) => n.selected)
        .map((n) => n.id)
      set({ selectedNodeIds: ids })
    }
    if (changes.some((c) => c.type === 'position' || c.type === 'dimensions' || c.type === 'remove')) {
      get().save()
    }
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) })
    if (changes.some((c) => c.type === 'remove')) {
      get().pushHistory()
      get().save()
    }
  },

  onConnect: (c) => {
    get().pushHistory()
    set({ edges: addEdge({ ...c, ...edgeStyle() }, get().edges) })
    get().save()
  },

  setViewport: (v) => set({ viewport: v }),

  pushHistory: () => {
    const { nodes, edges, past } = get()
    const snap: Snapshot = { nodes: clone(nodes), edges: clone(edges) }
    set({ past: [...past, snap].slice(-HISTORY_LIMIT), future: [] })
  },

  undo: () => {
    const { past, nodes, edges, future } = get()
    if (!past.length) return
    const prev = past[past.length - 1]
    set({
      nodes: prev.nodes,
      edges: prev.edges,
      past: past.slice(0, -1),
      future: [{ nodes: clone(nodes), edges: clone(edges) }, ...future].slice(0, HISTORY_LIMIT),
    })
    get().save()
  },

  redo: () => {
    const { future, nodes, edges, past } = get()
    if (!future.length) return
    const next = future[0]
    set({
      nodes: next.nodes,
      edges: next.edges,
      future: future.slice(1),
      past: [...past, { nodes: clone(nodes), edges: clone(edges) }].slice(-HISTORY_LIMIT),
    })
    get().save()
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,

  addNode: (type, position) => {
    get().pushHistory()
    const node: FlowNode = {
      id: uid('n_'),
      type: 'ftNode',
      position,
      data: makeNodeData(type),
    }
    set({ nodes: [...get().nodes, node] })
    get().markRecentType(type)
    get().save()
  },

  updateNodeData: (id, patch) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...patch } } : n,
      ),
    })
    get().save()
  },

  renameNode: (id, label) => {
    get().pushHistory()
    get().updateNodeData(id, { label })
  },

  toggleCollapse: (id) => {
    const n = get().nodes.find((x) => x.id === id)
    if (n) get().updateNodeData(id, { collapsed: !n.data.collapsed })
  },

  toggleDisabled: (id) => {
    const n = get().nodes.find((x) => x.id === id)
    if (n) get().updateNodeData(id, { disabled: !n.data.disabled })
  },

  deleteNode: (id) => {
    get().pushHistory()
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeIds: get().selectedNodeIds.filter((s) => s !== id),
    })
    get().save()
  },

  duplicateNode: (id) => {
    const src = get().nodes.find((n) => n.id === id)
    if (!src) return
    get().pushHistory()
    const copy: FlowNode = {
      ...clone(src),
      id: uid('n_'),
      position: { x: src.position.x + 40, y: src.position.y + 40 },
      selected: true,
    }
    set({
      nodes: [...get().nodes.map((n) => ({ ...n, selected: false })), copy],
      selectedNodeIds: [copy.id],
    })
    get().save()
  },

  deleteSelected: () => {
    const ids = new Set(get().selectedNodeIds)
    if (!ids.size) return
    get().pushHistory()
    set({
      nodes: get().nodes.filter((n) => !ids.has(n.id)),
      edges: get().edges.filter((e) => !ids.has(e.source) && !ids.has(e.target)),
      selectedNodeIds: [],
    })
    get().save()
  },

  copySelection: () => {
    const ids = new Set(get().selectedNodeIds)
    if (!ids.size) return
    const nodes = get().nodes.filter((n) => ids.has(n.id))
    const edges = get().edges.filter((e) => ids.has(e.source) && ids.has(e.target))
    set({ clipboard: clone({ nodes, edges }) })
  },

  paste: (at) => {
    const clip = get().clipboard
    if (!clip || !clip.nodes.length) return
    get().pushHistory()
    const idMap = new Map<string, string>()
    const dx = at ? 20 : 40
    const newNodes = clip.nodes.map((n) => {
      const nid = uid('n_')
      idMap.set(n.id, nid)
      return {
        ...clone(n),
        id: nid,
        position: { x: n.position.x + dx, y: n.position.y + dx },
        selected: true,
      } as FlowNode
    })
    const newEdges = clip.edges.map((e) => ({
      ...clone(e),
      id: uid('e_'),
      source: idMap.get(e.source)!,
      target: idMap.get(e.target)!,
    }))
    set({
      nodes: [...get().nodes.map((n) => ({ ...n, selected: false })), ...newNodes],
      edges: [...get().edges, ...newEdges],
      selectedNodeIds: newNodes.map((n) => n.id),
    })
    get().save()
  },

  setSelected: (ids) => set({ selectedNodeIds: ids }),

  toggleFavType: (type) => {
    const fav = get().favTypes.includes(type)
      ? get().favTypes.filter((t) => t !== type)
      : [...get().favTypes, type]
    writeJSON(FAV_KEY, fav)
    set({ favTypes: fav })
  },

  markRecentType: (type) => {
    const recent = [type, ...get().recentTypes.filter((t) => t !== type)].slice(0, 8)
    writeJSON(RECENT_KEY, recent)
    set({ recentTypes: recent })
  },

  run: async () => {
    if (get().running) return
    set({ running: true })
    // Simulate a topological-ish execution: light each node in sequence.
    const order = [...get().nodes]
    const setStatus = (id: string, status: ExecStatus) =>
      set({ nodes: get().nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, status } } : n)) })
    // reset
    set({ nodes: get().nodes.map((n) => ({ ...n, data: { ...n.data, status: 'idle' as ExecStatus } })) })
    for (const n of order) {
      if (n.data.disabled) continue
      setStatus(n.id, 'running')
      await new Promise((r) => setTimeout(r, 260))
      setStatus(n.id, Math.random() > 0.92 ? 'error' : 'success')
    }
    set({ running: false })
    get().save()
  },

  validate: () => {
    const issues: { nodeId?: string; message: string }[] = []
    const { nodes, edges } = get()
    if (!nodes.length) issues.push({ message: 'Canvas is empty — add at least one node.' })
    const connected = new Set<string>()
    edges.forEach((e) => {
      connected.add(e.source)
      connected.add(e.target)
    })
    nodes.forEach((n) => {
      if (nodes.length > 1 && !connected.has(n.id)) {
        issues.push({ nodeId: n.id, message: `"${n.data.label}" is not connected to anything.` })
      }
    })
    // cycle detection
    const adj = new Map<string, string[]>()
    nodes.forEach((n) => adj.set(n.id, []))
    edges.forEach((e) => adj.get(e.source)?.push(e.target))
    const visited = new Set<string>()
    const stack = new Set<string>()
    const dfs = (id: string): boolean => {
      visited.add(id)
      stack.add(id)
      for (const nb of adj.get(id) ?? []) {
        if (!visited.has(nb) && dfs(nb)) return true
        if (stack.has(nb)) return true
      }
      stack.delete(id)
      return false
    }
    for (const n of nodes) {
      if (!visited.has(n.id) && dfs(n.id)) {
        issues.push({ message: 'Pipeline contains a cycle — it must be a DAG.' })
        break
      }
    }
    return issues
  },

  save: () => {
    const { canvasId, nodes, edges } = get()
    set({ dirty: true })
    if (!canvasId) return
    useCanvasStore.getState().saveGraph(canvasId, clone(nodes), clone(edges))
    set({ dirty: false })
  },
}))
