import type { CategoryId } from '@/types'

export interface CategoryMeta {
  id: CategoryId
  label: string
  icon: string
  /** Tailwind-friendly HSL strip color + soft tint used across the UI. */
  strip: string
  tint: string
  text: string
  glow: string
}

/** The shared category color system referenced by nodes, the library,
 *  the properties panel color tag, and edges. */
export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  input: {
    id: 'input',
    label: 'Input',
    icon: 'Download',
    strip: '#10b981',
    tint: 'rgba(16,185,129,0.12)',
    text: '#059669',
    glow: 'rgba(16,185,129,0.35)',
  },
  ai: {
    id: 'ai',
    label: 'AI',
    icon: 'BrainCircuit',
    strip: '#8b5cf6',
    tint: 'rgba(139,92,246,0.12)',
    text: '#7c3aed',
    glow: 'rgba(139,92,246,0.35)',
  },
  logic: {
    id: 'logic',
    label: 'Logic',
    icon: 'Settings2',
    strip: '#f59e0b',
    tint: 'rgba(245,158,11,0.12)',
    text: '#d97706',
    glow: 'rgba(245,158,11,0.35)',
  },
  output: {
    id: 'output',
    label: 'Output',
    icon: 'Upload',
    strip: '#06b6d4',
    tint: 'rgba(6,182,212,0.12)',
    text: '#0891b2',
    glow: 'rgba(6,182,212,0.35)',
  },
}

export const CATEGORY_ORDER: CategoryId[] = ['input', 'ai', 'logic', 'output']
