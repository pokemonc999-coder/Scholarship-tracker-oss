export const SCHOLARSHIP_STATUSES = [
  'Not Started',
  'In Progress',
  'Waiting on Recs',
  'Submitted',
  'Awarded',
  'Declined',
] as const

export type ScholarshipStatus = (typeof SCHOLARSHIP_STATUSES)[number]

export const DEFAULT_CHECKLIST_LABELS = [
  'Transcript',
  'Recommendation Letters',
  'Financial Info',
  'Essay Reviewed',
  'Submitted',
] as const

export const ESSAY_TAG_SUGGESTIONS = [
  'Community Service',
  'Career Goals',
  'Financial Need',
  'Personal Story',
] as const

export type ThemePreference = 'light' | 'dark'

export interface ChecklistItem {
  id: string
  label: string
  done: boolean
}

export interface Scholarship {
  id: string
  name: string
  sponsor: string
  awardAmount: number
  deadline: string
  applicationUrl: string
  status: ScholarshipStatus
  essayRequired: boolean
  noMarketingConsentVerified: boolean
  notes: string
  linkedEssayId: string | null
  checklist: ChecklistItem[]
}

export interface Essay {
  id: string
  title: string
  body: string
  tags: string[]
  wordLimit: number | null
  characterLimit: number | null
  updatedAt: string
}

export interface Workspace {
  version: 1
  scholarships: Scholarship[]
  essays: Essay[]
}

export interface WorkspaceExport extends Workspace {
  exportedAt: string
}

export type EssayRequirementFilter = 'all' | 'required' | 'not-required'

export type ScholarshipSortKey = 'deadline' | 'amount' | 'status'

export interface ScholarshipQuery {
  search: string
  status: ScholarshipStatus | 'all'
  essayRequirement: EssayRequirementFilter
  sortBy: ScholarshipSortKey
}

export type DeadlineUrgency = 'overdue' | 'due-7' | 'due-30' | 'later' | 'none'
