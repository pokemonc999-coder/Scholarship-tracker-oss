import {
  SCHOLARSHIP_STATUSES,
  type Scholarship,
  type ScholarshipQuery,
  type ScholarshipStatus,
} from '../types'
import { daysUntilDeadline } from './deadlines'

const STATUS_ORDER = new Map<ScholarshipStatus, number>(
  SCHOLARSHIP_STATUSES.map((status, index) => [status, index]),
)

export function matchesScholarshipSearch(scholarship: Scholarship, search: string): boolean {
  const query = search.trim().toLowerCase()
  if (!query) return true
  const haystack = [scholarship.name, scholarship.sponsor, scholarship.notes, scholarship.status]
    .join(' ')
    .toLowerCase()
  return haystack.includes(query)
}

export function filterScholarships(
  scholarships: Scholarship[],
  query: Pick<ScholarshipQuery, 'search' | 'status' | 'essayRequirement'>,
): Scholarship[] {
  return scholarships.filter((scholarship) => {
    if (!matchesScholarshipSearch(scholarship, query.search)) return false
    if (query.status !== 'all' && scholarship.status !== query.status) return false
    if (query.essayRequirement === 'required' && !scholarship.essayRequired) return false
    if (query.essayRequirement === 'not-required' && scholarship.essayRequired) return false
    return true
  })
}

export function sortScholarships(
  scholarships: Scholarship[],
  sortBy: ScholarshipQuery['sortBy'],
): Scholarship[] {
  const copy = [...scholarships]
  copy.sort((a, b) => {
    if (sortBy === 'amount') {
      if (b.awardAmount !== a.awardAmount) return b.awardAmount - a.awardAmount
      return a.name.localeCompare(b.name)
    }
    if (sortBy === 'status') {
      const statusDiff =
        (STATUS_ORDER.get(a.status) ?? 99) - (STATUS_ORDER.get(b.status) ?? 99)
      if (statusDiff !== 0) return statusDiff
      return a.name.localeCompare(b.name)
    }
    const aDays = daysUntilDeadline(a.deadline)
    const bDays = daysUntilDeadline(b.deadline)
    if (aDays === null && bDays === null) return a.name.localeCompare(b.name)
    if (aDays === null) return 1
    if (bDays === null) return -1
    if (aDays !== bDays) return aDays - bDays
    return a.name.localeCompare(b.name)
  })
  return copy
}

export function queryScholarships(
  scholarships: Scholarship[],
  query: ScholarshipQuery,
): Scholarship[] {
  return sortScholarships(filterScholarships(scholarships, query), query.sortBy)
}

export interface ScholarshipSummary {
  totalTracked: number
  potentialFunding: number
  submittedFunding: number
  upcomingDeadlines: number
}

const SUBMITTED_STATUSES = new Set<ScholarshipStatus>(['Submitted', 'Awarded', 'Declined'])

export function summarizeScholarships(
  scholarships: Scholarship[],
  today: Date = new Date(),
): ScholarshipSummary {
  let potentialFunding = 0
  let submittedFunding = 0
  let upcomingDeadlines = 0

  for (const scholarship of scholarships) {
    if (scholarship.status !== 'Declined') {
      potentialFunding += scholarship.awardAmount
    }
    if (SUBMITTED_STATUSES.has(scholarship.status)) {
      submittedFunding += scholarship.awardAmount
    }
    const days = daysUntilDeadline(scholarship.deadline, today)
    if (
      days !== null &&
      days >= 0 &&
      days <= 30 &&
      scholarship.status !== 'Awarded' &&
      scholarship.status !== 'Declined' &&
      scholarship.status !== 'Submitted'
    ) {
      upcomingDeadlines += 1
    }
  }

  return {
    totalTracked: scholarships.length,
    potentialFunding,
    submittedFunding,
    upcomingDeadlines,
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}
