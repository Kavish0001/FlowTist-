import { Grid3x3, Map, Sparkles, Save, Sun, Moon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Switch } from '@/components/ui/primitives'
import { useSettingsStore } from '@/store/useSettingsStore'
import type { AppSettings } from '@/types'

const ROWS: { key: keyof AppSettings; label: string; hint: string; icon: React.ReactNode }[] = [
  { key: 'snapToGrid', label: 'Snap to grid', hint: 'Align nodes to a 16px grid', icon: <Grid3x3 className="h-4 w-4" /> },
  { key: 'showMinimap', label: 'Show minimap', hint: 'Display the navigation minimap', icon: <Map className="h-4 w-4" /> },
  { key: 'showParticles', label: 'Ambient particles', hint: 'Soft floating particles in backgrounds', icon: <Sparkles className="h-4 w-4" /> },
  { key: 'autoSave', label: 'Auto-save', hint: 'Persist changes automatically', icon: <Save className="h-4 w-4" /> },
]

export function SettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const settings = useSettingsStore((s) => s.settings)
  const updateSetting = useSettingsStore((s) => s.updateSetting)
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Preferences are saved to this browser.</DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Appearance</p>
          <div className="grid grid-cols-2 gap-2">
            {(['light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setTheme(mode)}
                className={`flex items-center gap-2 rounded-xl border-2 p-3 text-sm font-medium capitalize transition-colors ${
                  theme === mode ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                }`}
              >
                {mode === 'light' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Editor</p>
          {ROWS.map((row) => (
            <div key={row.key} className="flex items-center justify-between rounded-xl border border-border/60 p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground/5 text-muted-foreground">
                  {row.icon}
                </span>
                <div>
                  <p className="text-sm font-medium">{row.label}</p>
                  <p className="text-xs text-muted-foreground">{row.hint}</p>
                </div>
              </div>
              <Switch
                checked={Boolean(settings[row.key])}
                onCheckedChange={(v) => updateSetting(row.key, v)}
              />
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
