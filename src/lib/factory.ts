import type { Essay, Scholarship } from '../types'
import { createDefaultChecklist } from './checklist'
import { createId } from './ids'

export function createEmptyScholarship(): Scholarship {
  return {
    id: createId('sch'),
    name: '',
    sponsor: '',
    awardAmount: 0,
    deadline: '',
    applicationUrl: '',
    status: 'Not Started',
    essayRequired: false,
    noMarketingConsentVerified: false,
    notes: '',
    linkedEssayId: null,
    checklist: createDefaultChecklist(),
  }
}

export function createEmptyEssay(): Essay {
  return {
    id: createId('essay'),
    title: 'Untitled essay',
    body: '',
    tags: [],
    wordLimit: null,
    characterLimit: null,
    updatedAt: new Date().toISOString(),
  }
}

export function duplicateEssay(essay: Essay): Essay {
  return {
    ...essay,
    id: createId('essay'),
    title: `${essay.title} (copy)`,
    tags: [...essay.tags],
    updatedAt: new Date().toISOString(),
  }
}
