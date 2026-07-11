import { CircleCheck, CircleX, Boxes, Spline } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { ParseResult } from '@/lib/api'

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode
  value: React.ReactNode
  label: string
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-xl border border-border/60 bg-background/40 px-4 py-4">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-2xl font-semibold tabular-nums">{value}</span>
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

/**
 * User-friendly presentation of the `/pipelines/parse` response (Part 4).
 * Replaces a bare window.alert with a readable summary of node/edge counts
 * and whether the pipeline is a valid DAG.
 */
export function SubmitResultDialog({
  result,
  onClose,
}: {
  result: ParseResult | null
  onClose: () => void
}) {
  const isDag = result?.is_dag ?? false
  return (
    <Dialog open={!!result} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isDag ? (
              <CircleCheck className="h-5 w-5 text-emerald-500" />
            ) : (
              <CircleX className="h-5 w-5 text-red-500" />
            )}
            Pipeline submitted
          </DialogTitle>
        </DialogHeader>

        {result && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Stat icon={<Boxes className="h-5 w-5" />} value={result.num_nodes} label="Nodes" />
              <Stat icon={<Spline className="h-5 w-5" />} value={result.num_edges} label="Edges" />
            </div>

            <div
              className={
                'flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ' +
                (isDag
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300')
              }
            >
              {isDag ? (
                <CircleCheck className="h-5 w-5 shrink-0" />
              ) : (
                <CircleX className="h-5 w-5 shrink-0" />
              )}
              <div>
                <p className="font-semibold">
                  {isDag ? 'Valid DAG' : 'Not a DAG'}
                </p>
                <p className="text-xs opacity-90">
                  {isDag
                    ? 'These nodes and edges form a directed acyclic graph — no cycles.'
                    : 'This pipeline contains a cycle, so it is not a directed acyclic graph.'}
                </p>
              </div>
            </div>
          </>
        )}

        <DialogFooter>
          <Button variant="gradient" onClick={onClose}>
            Got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
