import { describe, expect, it } from 'vitest'
import {
  daysUntilDeadline,
  deadlineBadgeLabel,
  formatDeadlineCountdown,
  getDeadlineUrgency,
  isUpcomingDeadline,
  parseDateOnly,
} from './deadlines'
import type { Scholarship } from '../types'

const today = new Date(2026, 2, 10)

function scholarship(partial: Partial<Scholarship>): Scholarship {
  return {
    id: 'sch_1',
    name: 'Sample',
    sponsor: 'Org',
    awardAmount: 1000,
    deadline: '2026-03-12',
    applicationUrl: '',
    status: 'In Progress',
    essayRequired: false,
    noMarketingConsentVerified: false,
    notes: '',
    linkedEssayId: null,
    checklist: [],
    ...partial,
  }
}

describe('deadline helpers', () => {
  it('parses valid date-only strings and rejects invalid ones', () => {
    expect(parseDateOnly('2026-03-10')?.getDate()).toBe(10)
    expect(parseDateOnly('2026-02-31')).toBeNull()
    expect(parseDateOnly('03/10/2026')).toBeNull()
  })

  it('computes whole-day countdowns from local midnight', () => {
    expect(daysUntilDeadline('2026-03-10', today)).toBe(0)
    expect(daysUntilDeadline('2026-03-11', today)).toBe(1)
    expect(daysUntilDeadline('2026-03-09', today)).toBe(-1)
    expect(daysUntilDeadline('not-a-date', today)).toBeNull()
  })

  it('classifies urgency badges', () => {
    expect(getDeadlineUrgency(-1)).toBe('overdue')
    expect(getDeadlineUrgency(0)).toBe('due-7')
    expect(getDeadlineUrgency(7)).toBe('due-7')
    expect(getDeadlineUrgency(8)).toBe('due-30')
    expect(getDeadlineUrgency(30)).toBe('due-30')
    expect(getDeadlineUrgency(31)).toBe('later')
    expect(deadlineBadgeLabel('overdue')).toBe('Overdue')
    expect(deadlineBadgeLabel('due-7')).toBe('Due within 7 days')
    expect(deadlineBadgeLabel('due-30')).toBe('Due within 30 days')
    expect(deadlineBadgeLabel('later')).toBeNull()
  })

  it('formats human-readable countdown copy', () => {
    expect(formatDeadlineCountdown(-2)).toBe('Overdue by 2 days')
    expect(formatDeadlineCountdown(0)).toBe('Due today')
    expect(formatDeadlineCountdown(1)).toBe('Due tomorrow')
    expect(formatDeadlineCountdown(9)).toBe('Due in 9 days')
  })

  it('treats open scholarships due within 30 days as upcoming', () => {
    expect(isUpcomingDeadline(scholarship({ deadline: '2026-03-20' }), today)).toBe(true)
    expect(isUpcomingDeadline(scholarship({ deadline: '2026-03-01' }), today)).toBe(false)
    expect(
      isUpcomingDeadline(scholarship({ deadline: '2026-03-20', status: 'Submitted' }), today),
    ).toBe(false)
  })
})
