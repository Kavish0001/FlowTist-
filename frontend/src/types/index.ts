import type { Node, Edge, Viewport } from 'reactflow'

/** Category color system — every node type belongs to one category. */
export type CategoryId = 'input' | 'ai' | 'logic' | 'output'

/** A single configurable parameter shown in the node body / properties panel. */
export interface ParamDef {
  key: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'number' | 'toggle'
  options?: string[]
  placeholder?: string
  default?: string | number | boolean
}

export interface PortDef {
  id: string
  label: string
}

/** Static definition of a node type in the library. */
export interface NodeTypeDef {
  type: string
  label: string
  description: string
  category: CategoryId
  icon: string // lucide icon name
  inputs: PortDef[]
  outputs: PortDef[]
  params: ParamDef[]
  /**
   * If set, this node renders an inline, auto-resizing editor for the named
   * textarea param and derives dynamic `{{ variable }}` input handles from its
   * value (assessment Part 3). e.g. the Text node uses textParam: 'value'.
   */
  textParam?: string
}

export type ExecStatus = 'idle' | 'running' | 'success' | 'error'

/** Runtime data carried on each React Flow node. */
export interface FlowNodeData {
  type: string
  label: string
  description?: string
  params: Record<string, string | number | boolean>
  collapsed?: boolean
  disabled?: boolean
  status?: ExecStatus
  colorTag?: CategoryId
}

export type FlowNode = Node<FlowNodeData>
export type FlowEdge = Edge

/** A saved canvas / pipeline document. */
export interface Canvas {
  id: string
  title: string
  description: string
  createdAt: string
  updatedAt: string
  nodeCount: number
  nodes: FlowNode[]
  edges: FlowEdge[]
  viewport?: Viewport
  favorite: boolean
}

export interface User {
  id: string
  name: string
  email: string
  avatarColor: string
  demo?: boolean
}

export type ThemeMode = 'light' | 'dark'

export interface AppSettings {
  snapToGrid: boolean
  showMinimap: boolean
  showParticles: boolean
  autoSave: boolean
}

export interface Notification {
  id: string
  title: string
  body: string
  time: string
  read: boolean
  kind: 'info' | 'success' | 'warning'
}
