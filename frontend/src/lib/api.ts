import type { FlowEdge, FlowNode } from '@/types'

/**
 * Base URL of the FastAPI backend. Override at build/run time with
 * `VITE_API_URL` (e.g. VITE_API_URL=http://localhost:8000). Defaults to the
 * uvicorn dev server address from the assessment instructions.
 */
export const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:8000'

/** Shape of the `/pipelines/parse` response. */
export interface ParseResult {
  num_nodes: number
  num_edges: number
  is_dag: boolean
}

/** Raised when the backend is unreachable or returns a non-2xx status. */
export class PipelineParseError extends Error {}

/**
 * Send the current pipeline's nodes and edges to the backend's
 * `/pipelines/parse` endpoint. This is the React equivalent of the
 * assessment's `submit.js`: we only forward the fields the backend needs
 * (node ids, edge source/target) and return the parsed stats.
 */
export async function parsePipeline(
  nodes: FlowNode[],
  edges: FlowEdge[],
): Promise<ParseResult> {
  const payload = {
    nodes: nodes.map((n) => ({ id: n.id })),
    edges: edges.map((e) => ({ source: e.source, target: e.target })),
  }

  let res: Response
  try {
    res = await fetch(`${API_BASE_URL}/pipelines/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new PipelineParseError(
      `Could not reach the backend at ${API_BASE_URL}. Is uvicorn running?`,
    )
  }

  if (!res.ok) {
    throw new PipelineParseError(
      `Backend responded with ${res.status} ${res.statusText}.`,
    )
  }

  return (await res.json()) as ParseResult
}
