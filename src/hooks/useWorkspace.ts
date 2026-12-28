import { useCallback, useRef, useState } from 'react'
import type { Essay, Scholarship, Workspace } from '../types'
import { duplicateEssay } from '../lib/factory'
import { parseWorkspaceJson } from '../lib/export'
import { createSampleWorkspace } from '../lib/sampleData'
import { EMPTY_WORKSPACE, loadWorkspace, saveWorkspace } from '../lib/storage'

function persistWorkspace(workspace: Workspace): string | null {
  try {
    saveWorkspace(workspace)
    return null
  } catch {
    return 'Could not save to this browser. Storage may be full or blocked.'
  }
}

export function useWorkspace() {
  const [workspace, setWorkspace] = useState<Workspace>(() =>
    typeof window === 'undefined' ? EMPTY_WORKSPACE : loadWorkspace(),
  )
  const workspaceRef = useRef(workspace)
  const [storageError, setStorageError] = useState<string | null>(null)

  const commit = useCallback((next: Workspace) => {
    workspaceRef.current = next
    setWorkspace(next)
    setStorageError(persistWorkspace(next))
  }, [])

  const update = useCallback(
    (updater: (current: Workspace) => Workspace) => {
      commit(updater(workspaceRef.current))
    },
    [commit],
  )

  const upsertScholarship = useCallback(
    (scholarship: Scholarship) => {
      update((current) => {
        const exists = current.scholarships.some((item) => item.id === scholarship.id)
        return {
          ...current,
          scholarships: exists
            ? current.scholarships.map((item) => (item.id === scholarship.id ? scholarship : item))
            : [scholarship, ...current.scholarships],
        }
      })
    },
    [update],
  )

  const deleteScholarship = useCallback(
    (id: string) => {
      update((current) => ({
        ...current,
        scholarships: current.scholarships.filter((item) => item.id !== id),
      }))
    },
    [update],
  )

  const upsertEssay = useCallback(
    (essay: Essay) => {
      update((current) => {
        const exists = current.essays.some((item) => item.id === essay.id)
        return {
          ...current,
          essays: exists
            ? current.essays.map((item) => (item.id === essay.id ? essay : item))
            : [essay, ...current.essays],
        }
      })
    },
    [update],
  )

  const duplicateEssayById = useCallback(
    (id: string) => {
      update((current) => {
        const essay = current.essays.find((item) => item.id === id)
        if (!essay) return current
        return { ...current, essays: [duplicateEssay(essay), ...current.essays] }
      })
    },
    [update],
  )

  const deleteEssay = useCallback(
    (id: string) => {
      update((current) => ({
        ...current,
        essays: current.essays.filter((item) => item.id !== id),
        scholarships: current.scholarships.map((scholarship) =>
          scholarship.linkedEssayId === id
            ? { ...scholarship, linkedEssayId: null }
            : scholarship,
        ),
      }))
    },
    [update],
  )

  const replaceWorkspace = useCallback(
    (next: Workspace) => {
      commit(next)
    },
    [commit],
  )

  const importJson = useCallback(
    (raw: string) => {
      commit(parseWorkspaceJson(raw))
    },
    [commit],
  )

  const loadSampleData = useCallback(() => {
    commit(createSampleWorkspace())
  }, [commit])

  const clearAll = useCallback(() => {
    commit(EMPTY_WORKSPACE)
  }, [commit])

  return {
    workspace,
    storageError,
    upsertScholarship,
    deleteScholarship,
    upsertEssay,
    duplicateEssayById,
    deleteEssay,
    replaceWorkspace,
    importJson,
    loadSampleData,
    clearAll,
  }
}
