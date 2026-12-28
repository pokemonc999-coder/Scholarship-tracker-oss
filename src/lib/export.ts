import type { Essay, Scholarship, Workspace, WorkspaceExport } from '../types'
import { SCHOLARSHIP_STATUSES } from '../types'
import { parseDateOnly } from './deadlines'
import { isSafeHttpUrl } from './urls'

export function serializeWorkspace(workspace: Workspace, exportedAt = new Date()): string {
  const payload: WorkspaceExport = {
    version: 1,
    exportedAt: exportedAt.toISOString(),
    scholarships: workspace.scholarships,
    essays: workspace.essays,
  }
  return `${JSON.stringify(payload, null, 2)}\n`
}

export function parseWorkspaceJson(raw: string): Workspace {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('The file is not valid JSON.')
  }
  return normalizeWorkspace(parsed)
}

export function normalizeWorkspace(value: unknown): Workspace {
  if (!value || typeof value !== 'object') {
    throw new Error('Workspace data must be an object.')
  }
  const record = value as Record<string, unknown>
  if (record.version !== undefined && record.version !== 1) {
    throw new Error('Unsupported workspace version.')
  }
  if (!Array.isArray(record.scholarships) || !Array.isArray(record.essays)) {
    throw new Error('Workspace must include scholarships and essays arrays.')
  }

  const essays = record.essays.map((essay, index) => normalizeEssay(essay, index))
  const essayIds = new Set(essays.map((essay) => essay.id))
  const scholarships = record.scholarships.map((scholarship, index) =>
    normalizeScholarship(scholarship, index, essayIds),
  )

  return { version: 1, scholarships, essays }
}

function normalizeEssay(value: unknown, index: number): Essay {
  if (!value || typeof value !== 'object') {
    throw new Error(`Essay ${index + 1} is invalid.`)
  }
  const record = value as Record<string, unknown>
  const id = asNonEmptyString(record.id, `Essay ${index + 1} is missing an id.`)
  const title = asString(record.title)
  const body = asString(record.body)
  const tags = Array.isArray(record.tags)
    ? record.tags.filter((tag): tag is string => typeof tag === 'string').map((tag) => tag.trim()).filter(Boolean)
    : []
  return {
    id,
    title,
    body,
    tags,
    wordLimit: asOptionalPositiveInt(record.wordLimit),
    characterLimit: asOptionalPositiveInt(record.characterLimit),
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : new Date().toISOString(),
  }
}

function normalizeScholarship(
  value: unknown,
  index: number,
  essayIds: Set<string>,
): Scholarship {
  if (!value || typeof value !== 'object') {
    throw new Error(`Scholarship ${index + 1} is invalid.`)
  }
  const record = value as Record<string, unknown>
  const id = asNonEmptyString(record.id, `Scholarship ${index + 1} is missing an id.`)
  const name = asNonEmptyString(record.name, `Scholarship ${index + 1} is missing a name.`)
  const status = record.status
  if (typeof status !== 'string' || !SCHOLARSHIP_STATUSES.includes(status as Scholarship['status'])) {
    throw new Error(`Scholarship "${name}" has an invalid status.`)
  }
  const deadline = asString(record.deadline)
  if (deadline && !parseDateOnly(deadline)) {
    throw new Error(`Scholarship "${name}" has an invalid deadline.`)
  }
  const applicationUrl = asString(record.applicationUrl)
  if (applicationUrl && !isSafeHttpUrl(applicationUrl)) {
    throw new Error(`Scholarship "${name}" has an invalid application URL.`)
  }
  const linkedEssayId =
    typeof record.linkedEssayId === 'string' && essayIds.has(record.linkedEssayId)
      ? record.linkedEssayId
      : null
  const checklist = Array.isArray(record.checklist)
    ? record.checklist.map((item, itemIndex) => normalizeChecklistItem(item, name, itemIndex))
    : []

  return {
    id,
    name,
    sponsor: asString(record.sponsor),
    awardAmount: asNonNegativeNumber(record.awardAmount),
    deadline,
    applicationUrl,
    status: status as Scholarship['status'],
    essayRequired: Boolean(record.essayRequired),
    noMarketingConsentVerified: Boolean(record.noMarketingConsentVerified),
    notes: asString(record.notes),
    linkedEssayId,
    checklist,
  }
}

function normalizeChecklistItem(value: unknown, scholarshipName: string, index: number) {
  if (!value || typeof value !== 'object') {
    throw new Error(`Scholarship "${scholarshipName}" has an invalid checklist item.`)
  }
  const record = value as Record<string, unknown>
  return {
    id: asNonEmptyString(record.id, `Scholarship "${scholarshipName}" checklist item ${index + 1} is missing an id.`),
    label: asNonEmptyString(record.label, `Scholarship "${scholarshipName}" checklist item ${index + 1} is missing a label.`),
    done: Boolean(record.done),
  }
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asNonEmptyString(value: unknown, message: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(message)
  return value
}

function asNonNegativeNumber(value: unknown): number {
  const amount = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(amount) || amount < 0) return 0
  return amount
}

function asOptionalPositiveInt(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const amount = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(amount) || amount <= 0) return null
  return Math.round(amount)
}

export function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function scholarshipsToCsv(scholarships: Scholarship[], essays: Essay[]): string {
  const essayTitles = new Map(essays.map((essay) => [essay.id, essay.title]))
  const headers = [
    'Name',
    'Sponsor',
    'Award Amount',
    'Deadline',
    'Application URL',
    'Status',
    'Essay Required',
    'No-Marketing-Consent Verified',
    'Notes',
    'Linked Essay',
    'Checklist Progress',
  ]
  const rows = scholarships.map((scholarship) => {
    const done = scholarship.checklist.filter((item) => item.done).length
    const total = scholarship.checklist.length
    return [
      scholarship.name,
      scholarship.sponsor,
      String(scholarship.awardAmount),
      scholarship.deadline,
      scholarship.applicationUrl,
      scholarship.status,
      scholarship.essayRequired ? 'Yes' : 'No',
      scholarship.noMarketingConsentVerified ? 'Yes' : 'No',
      scholarship.notes,
      scholarship.linkedEssayId ? (essayTitles.get(scholarship.linkedEssayId) ?? '') : '',
      `${done}/${total}`,
    ].map(escapeCsvField)
  })
  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n') + '\n'
}

export function downloadTextFile(filename: string, contents: string, mimeType: string): void {
  const blob = new Blob([contents], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
