import { describe, expect, it } from 'vitest'
import type { Scholarship } from '../types'
import {
  filterScholarships,
  queryScholarships,
  sortScholarships,
  summarizeScholarships,
} from './scholarships'

function makeScholarship(partial: Partial<Scholarship> & Pick<Scholarship, 'id' | 'name'>): Scholarship {
  return {
    sponsor: 'Org',
    awardAmount: 1000,
    deadline: '2026-04-01',
    applicationUrl: '',
    status: 'Not Started',
    essayRequired: false,
    noMarketingConsentVerified: false,
    notes: '',
    linkedEssayId: null,
    checklist: [],
    ...partial,
  }
}

const scholarships: Scholarship[] = [
  makeScholarship({
    id: '1',
    name: 'Harborview Award',
    sponsor: 'Civic Fund',
    awardAmount: 2500,
    deadline: '2026-03-12',
    status: 'In Progress',
    essayRequired: true,
    notes: 'Needs transcript',
  }),
  makeScholarship({
    id: '2',
    name: 'Northline Grant',
    awardAmount: 5000,
    deadline: '2026-03-28',
    status: 'Waiting on Recs',
    essayRequired: true,
  }),
  makeScholarship({
    id: '3',
    name: 'Maple Street Award',
    awardAmount: 1000,
    deadline: '2026-05-01',
    status: 'Submitted',
    essayRequired: false,
  }),
  makeScholarship({
    id: '4',
    name: 'Declined Arts Promise',
    awardAmount: 750,
    deadline: '2026-03-15',
    status: 'Declined',
    essayRequired: true,
  }),
]

describe('scholarship filtering and sorting', () => {
  it('searches name, sponsor, notes, and status', () => {
    expect(
      filterScholarships(scholarships, {
        search: 'civic',
        status: 'all',
        essayRequirement: 'all',
      }).map((item) => item.id),
    ).toEqual(['1'])
    expect(
      filterScholarships(scholarships, {
        search: 'transcript',
        status: 'all',
        essayRequirement: 'all',
      }),
    ).toHaveLength(1)
  })

  it('filters by status and essay requirement', () => {
    expect(
      filterScholarships(scholarships, {
        search: '',
        status: 'Submitted',
        essayRequirement: 'all',
      }).map((item) => item.id),
    ).toEqual(['3'])
    expect(
      filterScholarships(scholarships, {
        search: '',
        status: 'all',
        essayRequirement: 'not-required',
      }).map((item) => item.id),
    ).toEqual(['3'])
  })

  it('sorts by deadline, amount, and status', () => {
    expect(sortScholarships(scholarships, 'deadline').map((item) => item.id)).toEqual([
      '1',
      '4',
      '2',
      '3',
    ])
    expect(sortScholarships(scholarships, 'amount').map((item) => item.id)).toEqual([
      '2',
      '1',
      '3',
      '4',
    ])
    expect(sortScholarships(scholarships, 'status').map((item) => item.id)).toEqual([
      '1',
      '2',
      '3',
      '4',
    ])
  })

  it('applies search, filters, and sort together', () => {
    const result = queryScholarships(scholarships, {
      search: '',
      status: 'all',
      essayRequirement: 'required',
      sortBy: 'amount',
    })
    expect(result.map((item) => item.id)).toEqual(['2', '1', '4'])
  })

  it('summarizes tracked awards, funding, and upcoming deadlines', () => {
    const summary = summarizeScholarships(scholarships, new Date(2026, 2, 10))
    expect(summary.totalTracked).toBe(4)
    expect(summary.potentialFunding).toBe(8500)
    expect(summary.submittedFunding).toBe(1750)
    expect(summary.upcomingDeadlines).toBe(2)
  })
})
