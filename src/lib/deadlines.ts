import type { DeadlineUrgency, Scholarship } from '../types'

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function parseDateOnly(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function daysUntilDeadline(deadline: string, today: Date = new Date()): number | null {
  const due = parseDateOnly(deadline)
  if (!due) return null
  const start = startOfLocalDay(today)
  return Math.round((due.getTime() - start.getTime()) / MS_PER_DAY)
}

export function getDeadlineUrgency(daysUntil: number | null): DeadlineUrgency {
  if (daysUntil === null) return 'none'
  if (daysUntil < 0) return 'overdue'
  if (daysUntil <= 7) return 'due-7'
  if (daysUntil <= 30) return 'due-30'
  return 'later'
}

export function formatDeadlineCountdown(daysUntil: number | null): string {
  if (daysUntil === null) return 'No deadline'
  if (daysUntil < 0) {
    const overdueBy = Math.abs(daysUntil)
    return overdueBy === 1 ? 'Overdue by 1 day' : `Overdue by ${overdueBy} days`
  }
  if (daysUntil === 0) return 'Due today'
  if (daysUntil === 1) return 'Due tomorrow'
  return `Due in ${daysUntil} days`
}

export function deadlineBadgeLabel(urgency: DeadlineUrgency): string | null {
  if (urgency === 'overdue') return 'Overdue'
  if (urgency === 'due-7') return 'Due within 7 days'
  if (urgency === 'due-30') return 'Due within 30 days'
  return null
}

const CLOSED_STATUSES = new Set(['Submitted', 'Awarded', 'Declined'])

export function isUpcomingDeadline(
  scholarship: Scholarship,
  today: Date = new Date(),
): boolean {
  if (CLOSED_STATUSES.has(scholarship.status)) return false
  const days = daysUntilDeadline(scholarship.deadline, today)
  return days !== null && days >= 0 && days <= 30
}
