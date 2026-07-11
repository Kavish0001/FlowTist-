import { create } from 'zustand'
import type { Canvas, FlowEdge, FlowNode } from '@/types'
import { KEYS, readJSON, readRaw, writeJSON, writeRaw } from '@/lib/storage'
import { uid } from '@/lib/utils'

function nowISO() {
  return new Date().toISOString()
}

function seedCanvases(): Canvas[] {
  const base = nowISO()
  const mk = (
    title: string,
    description: string,
    nodes: FlowNode[],
    edges: FlowEdge[],
    favorite = false,
  ): Canvas => ({
    id: uid('c_'),
    title,
    description,
    createdAt: base,
    updatedAt: base,
    nodeCount: nodes.length,
    nodes,
    edges,
    favorite,
  })

  const ragNodes: FlowNode[] = [
    { id: 'n1', type: 'ftNode', position: { x: 40, y: 120 }, data: { type: 'file', label: 'File', description: 'Load a file from disk or URL', params: { path: 'handbook.pdf', format: 'pdf' }, colorTag: 'input', status: 'idle' } },
    { id: 'n2', type: 'ftNode', position: { x: 340, y: 60 }, data: { type: 'embeddings', label: 'Embeddings', params: { model: 'text-embedding-3' }, colorTag: 'ai', status: 'idle' } },
    { id: 'n3', type: 'ftNode', position: { x: 340, y: 240 }, data: { type: 'llm', label: 'LLM', params: { model: 'claude-opus-4.8', temperature: 0.7 }, colorTag: 'ai', status: 'idle' } },
    { id: 'n4', type: 'ftNode', position: { x: 660, y: 160 }, data: { type: 'dashboard', label: 'Dashboard', params: { title: 'Answers' }, colorTag: 'output', status: 'idle' } },
  ]
  const ragEdges: FlowEdge[] = [
    { id: 'e1', source: 'n1', target: 'n2', sourceHandle: 'out', targetHandle: 'text' },
    { id: 'e2', source: 'n1', target: 'n3', sourceHandle: 'out', targetHandle: 'prompt' },
    { id: 'e3', source: 'n3', target: 'n4', sourceHandle: 'completion', targetHandle: 'data' },
  ]

  return [
    mk('Customer Support RAG', 'Answer questions from a knowledge base with retrieval.', ragNodes, ragEdges, true),
    mk('Lead Enrichment', 'Pull leads from CSV, enrich with an agent, email a digest.', [], []),
    mk('Sentiment Monitor', 'Classify incoming reviews and route by score.', [], []),
  ]
}

interface CanvasState {
  canvases: Canvas[]
  createCanvas: (partial?: Partial<Canvas>) => Canvas
  renameCanvas: (id: string, title: string, description?: string) => void
  duplicateCanvas: (id: string) => Canvas | null
  deleteCanvas: (id: string) => void
  toggleFavorite: (id: string) => void
  getCanvas: (id: string) => Canvas | undefined
  /** Persist a graph snapshot from the editor back into a canvas. */
  saveGraph: (id: string, nodes: FlowNode[], edges: FlowEdge[]) => void
  touchRecent: (id: string) => void
  recentIds: () => string[]
  lastCanvasId: () => string | null
  setLastCanvas: (id: string) => void
}

function persist(canvases: Canvas[]) {
  writeJSON(KEYS.canvases, canvases)
}

function loadCanvases(): Canvas[] {
  const existing = readJSON<Canvas[] | null>(KEYS.canvases, null)
  if (existing && Array.isArray(existing)) return existing
  const seeded = seedCanvases()
  persist(seeded)
  return seeded
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  canvases: loadCanvases(),

  createCanvas: (partial) => {
    const ts = nowISO()
    const canvas: Canvas = {
      id: uid('c_'),
      title: partial?.title?.trim() || 'Untitled Canvas',
      description: partial?.description ?? '',
      createdAt: ts,
      updatedAt: ts,
      nodeCount: partial?.nodes?.length ?? 0,
      nodes: partial?.nodes ?? [],
      edges: partial?.edges ?? [],
      favorite: false,
    }
    const next = [canvas, ...get().canvases]
    persist(next)
    set({ canvases: next })
    return canvas
  },

  renameCanvas: (id, title, description) => {
    const next = get().canvases.map((c) =>
      c.id === id
        ? { ...c, title: title.trim() || c.title, description: description ?? c.description, updatedAt: nowISO() }
        : c,
    )
    persist(next)
    set({ canvases: next })
  },

  duplicateCanvas: (id) => {
    const src = get().canvases.find((c) => c.id === id)
    if (!src) return null
    const ts = nowISO()
    const copy: Canvas = {
      ...src,
      id: uid('c_'),
      title: `${src.title} (copy)`,
      createdAt: ts,
      updatedAt: ts,
      favorite: false,
      nodes: JSON.parse(JSON.stringify(src.nodes)),
      edges: JSON.parse(JSON.stringify(src.edges)),
    }
    const idx = get().canvases.findIndex((c) => c.id === id)
    const next = [...get().canvases]
    next.splice(idx + 1, 0, copy)
    persist(next)
    set({ canvases: next })
    return copy
  },

  deleteCanvas: (id) => {
    const next = get().canvases.filter((c) => c.id !== id)
    persist(next)
    set({ canvases: next })
  },

  toggleFavorite: (id) => {
    const next = get().canvases.map((c) =>
      c.id === id ? { ...c, favorite: !c.favorite } : c,
    )
    persist(next)
    set({ canvases: next })
  },

  getCanvas: (id) => get().canvases.find((c) => c.id === id),

  saveGraph: (id, nodes, edges) => {
    const next = get().canvases.map((c) =>
      c.id === id
        ? { ...c, nodes, edges, nodeCount: nodes.length, updatedAt: nowISO() }
        : c,
    )
    persist(next)
    set({ canvases: next })
  },

  touchRecent: (id) => {
    const prev = readJSON<string[]>(KEYS.recent, [])
    const next = [id, ...prev.filter((x) => x !== id)].slice(0, 6)
    writeJSON(KEYS.recent, next)
    writeRaw(KEYS.lastCanvas, id)
  },

  recentIds: () => readJSON<string[]>(KEYS.recent, []),

  lastCanvasId: () => readRaw(KEYS.lastCanvas),

  setLastCanvas: (id) => writeRaw(KEYS.lastCanvas, id),
}))
