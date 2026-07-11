import { create } from 'zustand'
import type { AppSettings, ThemeMode } from '@/types'
import { KEYS, readJSON, readRaw, writeJSON, writeRaw } from '@/lib/storage'

const DEFAULT_SETTINGS: AppSettings = {
  snapToGrid: true,
  showMinimap: true,
  showParticles: true,
  autoSave: true,
}

function initialTheme(): ThemeMode {
  const stored = readRaw(KEYS.theme)
  if (stored === 'light' || stored === 'dark') return stored
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  return prefersDark ? 'dark' : 'light'
}

function applyThemeClass(mode: ThemeMode) {
  const root = document.documentElement
  root.classList.toggle('dark', mode === 'dark')
  root.style.colorScheme = mode
}

interface SettingsState {
  theme: ThemeMode
  settings: AppSettings
  setTheme: (mode: ThemeMode) => void
  toggleTheme: () => void
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  theme: initialTheme(),
  settings: readJSON<AppSettings>(KEYS.settings, DEFAULT_SETTINGS),

  setTheme: (mode) => {
    applyThemeClass(mode)
    writeRaw(KEYS.theme, mode)
    set({ theme: mode })
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    applyThemeClass(next)
    writeRaw(KEYS.theme, next)
    set({ theme: next })
  },

  updateSetting: (key, value) => {
    const next = { ...get().settings, [key]: value }
    writeJSON(KEYS.settings, next)
    set({ settings: next })
  },
}))

/** Call once at boot to sync the <html> class with stored theme. */
export function bootstrapTheme() {
  applyThemeClass(useSettingsStore.getState().theme)
}
