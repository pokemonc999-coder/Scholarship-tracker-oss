import type { ThemePreference, Workspace } from '../types'
import { normalizeWorkspace } from './export'

export const WORKSPACE_STORAGE_KEY = 'scholarship-tracker-oss:workspace:v1'
export const THEME_STORAGE_KEY = 'scholarship-tracker-oss:theme'

export const EMPTY_WORKSPACE: Workspace = {
  version: 1,
  scholarships: [],
  essays: [],
}

export function loadWorkspace(storage: Storage = localStorage): Workspace {
  const raw = storage.getItem(WORKSPACE_STORAGE_KEY)
  if (!raw) return EMPTY_WORKSPACE
  try {
    return normalizeWorkspace(JSON.parse(raw))
  } catch {
    return EMPTY_WORKSPACE
  }
}

export function saveWorkspace(workspace: Workspace, storage: Storage = localStorage): void {
  storage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace))
}

export function clearWorkspace(storage: Storage = localStorage): void {
  storage.removeItem(WORKSPACE_STORAGE_KEY)
}

export function loadTheme(storage: Storage = localStorage): ThemePreference | null {
  const value = storage.getItem(THEME_STORAGE_KEY)
  return value === 'light' || value === 'dark' ? value : null
}

export function saveTheme(theme: ThemePreference, storage: Storage = localStorage): void {
  storage.setItem(THEME_STORAGE_KEY, theme)
}

export function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const data = new Map(Object.entries(initial))
  return {
    get length() {
      return data.size
    },
    clear() {
      data.clear()
    },
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null
    },
    key(index: number) {
      return [...data.keys()][index] ?? null
    },
    removeItem(key: string) {
      data.delete(key)
    },
    setItem(key: string, value: string) {
      data.set(key, value)
    },
  }
}
