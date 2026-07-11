import { Bell, CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { timeAgo } from '@/lib/utils'

const SEED = [
  { id: '1', kind: 'success' as const, title: 'Pipeline run finished', body: 'Customer Support RAG completed in 2.4s.', time: new Date(Date.now() - 6 * 60000).toISOString() },
  { id: '2', kind: 'info' as const, title: 'New node available', body: 'The Agent node now supports tool calling.', time: new Date(Date.now() - 3 * 3600000).toISOString() },
  { id: '3', kind: 'warning' as const, title: 'Unconnected node', body: 'A Delay node has no outgoing edges.', time: new Date(Date.now() - 26 * 3600000).toISOString() },
]

const ICONS = {
  success: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
  info: <Info className="h-4 w-4 text-primary" />,
  warning: <AlertTriangle className="h-4 w-4 text-amber-500" />,
}

export function NotificationsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-4 w-4" /> Notifications
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          {SEED.map((n) => (
            <div key={n.id} className="flex gap-3 rounded-xl border border-border/60 p-3">
              <div className="mt-0.5">{ICONS[n.kind]}</div>
              <div className="flex-1">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/70">{timeAgo(n.time)}</p>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
