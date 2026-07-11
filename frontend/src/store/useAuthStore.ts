import { create } from 'zustand'
import type { User } from '@/types'
import { KEYS, readJSON, writeJSON, remove } from '@/lib/storage'
import { uid } from '@/lib/utils'

interface StoredUser extends User {
  password: string
}

interface AuthState {
  user: User | null
  loading: boolean
  login: (email: string, password: string, remember: boolean) => Promise<User>
  signup: (name: string, email: string, password: string) => Promise<User>
  demo: () => User
  logout: () => void
  requestReset: (email: string) => Promise<boolean>
}

const AVATAR_COLORS = ['#6366f1', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899']

function pickColor(seed: string) {
  const n = seed.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  return AVATAR_COLORS[n % AVATAR_COLORS.length]
}

function loadUsers(): StoredUser[] {
  return readJSON<StoredUser[]>(KEYS.users, [])
}

function saveUsers(users: StoredUser[]) {
  writeJSON(KEYS.users, users)
}

/** Mocked, client-side auth. Credentials + session live in localStorage. */
export const useAuthStore = create<AuthState>((set) => ({
  user: readJSON<User | null>(KEYS.auth, null),
  loading: false,

  login: async (email, password, remember) => {
    set({ loading: true })
    await new Promise((r) => setTimeout(r, 700))
    const users = loadUsers()
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!found) {
      set({ loading: false })
      throw new Error('No account found for that email.')
    }
    if (found.password !== password) {
      set({ loading: false })
      throw new Error('Incorrect password. Try again.')
    }
    const { password: _pw, ...safe } = found
    if (remember) writeJSON(KEYS.auth, safe)
    set({ user: safe, loading: false })
    return safe
  },

  signup: async (name, email, password) => {
    set({ loading: true })
    await new Promise((r) => setTimeout(r, 800))
    const users = loadUsers()
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      set({ loading: false })
      throw new Error('An account with that email already exists.')
    }
    const record: StoredUser = {
      id: uid('u_'),
      name: name.trim(),
      email: email.trim(),
      password,
      avatarColor: pickColor(email),
    }
    saveUsers([...users, record])
    const { password: _pw, ...safe } = record
    writeJSON(KEYS.auth, safe)
    set({ user: safe, loading: false })
    return safe
  },

  demo: () => {
    const user: User = {
      id: 'demo',
      name: 'Demo Explorer',
      email: 'demo@flowtist.app',
      avatarColor: '#6366f1',
      demo: true,
    }
    writeJSON(KEYS.auth, user)
    set({ user })
    return user
  },

  logout: () => {
    remove(KEYS.auth)
    set({ user: null })
  },

  requestReset: async (email) => {
    await new Promise((r) => setTimeout(r, 900))
    const users = loadUsers()
    return users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  },
}))
