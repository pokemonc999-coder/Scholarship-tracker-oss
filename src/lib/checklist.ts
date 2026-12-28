import { DEFAULT_CHECKLIST_LABELS, type ChecklistItem } from '../types'
import { createId } from './ids'

export function createDefaultChecklist(): ChecklistItem[] {
  return DEFAULT_CHECKLIST_LABELS.map((label) => ({
    id: createId('check'),
    label,
    done: false,
  }))
}

export function checklistProgress(items: ChecklistItem[]): {
  done: number
  total: number
  percent: number
} {
  const total = items.length
  const done = items.filter((item) => item.done).length
  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
  }
}
