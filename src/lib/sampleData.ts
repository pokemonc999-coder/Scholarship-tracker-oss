import type { Essay, Scholarship, Workspace } from '../types'
import { createDefaultChecklist } from './checklist'

function daysFromToday(offset: number, today = new Date()): string {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createSampleWorkspace(today = new Date()): Workspace {
  const essays: Essay[] = [
    {
      id: 'essay_sample_service',
      title: 'Neighborhood Tutoring Hours',
      body: 'I started tutoring algebra at the community center because a younger neighbor asked for help and nobody else had time.\n\nThe first sessions were messy. I learned to slow down, ask better questions, and treat confusion as a starting point rather than a failure.\n\nThose evenings taught me that service is less about a single event and more about showing up after the novelty fades.',
      tags: ['Community Service', 'Personal Story'],
      wordLimit: 250,
      characterLimit: 1500,
      updatedAt: today.toISOString(),
    },
    {
      id: 'essay_sample_career',
      title: 'Why Public Health',
      body: 'I want to work in public health because the clinic waiting room in my town showed me how paperwork, transit, and language access decide who actually gets care.\n\nIn college I plan to study epidemiology and volunteer with local outreach teams so I can connect data with the people those numbers describe.',
      tags: ['Career Goals'],
      wordLimit: 200,
      characterLimit: 1200,
      updatedAt: today.toISOString(),
    },
    {
      id: 'essay_sample_need',
      title: 'Paying for College',
      body: 'My family covers rent and groceries, and I cover books, transit, and application fees from a weekend job.\n\nA scholarship would not replace that work. It would give me back the hours I currently spend closing a gap that tuition statements do not show.',
      tags: ['Financial Need'],
      wordLimit: 150,
      characterLimit: 900,
      updatedAt: today.toISOString(),
    },
  ]

  const scholarships: Scholarship[] = [
    {
      id: 'sch_sample_harborview',
      name: 'Harborview Community Scholars Award',
      sponsor: 'Harborview Civic Fund',
      awardAmount: 2500,
      deadline: daysFromToday(5, today),
      applicationUrl: 'https://example.com/harborview-scholars',
      status: 'In Progress',
      essayRequired: true,
      noMarketingConsentVerified: true,
      notes: 'Fictional sample. Needs a short service essay and unofficial transcript.',
      linkedEssayId: 'essay_sample_service',
      checklist: createDefaultChecklist().map((item) =>
        item.label === 'Transcript' ? { ...item, done: true } : item,
      ),
    },
    {
      id: 'sch_sample_northline',
      name: 'Northline STEM Persistence Grant',
      sponsor: 'Northline Education Trust',
      awardAmount: 5000,
      deadline: daysFromToday(18, today),
      applicationUrl: 'https://example.com/northline-stem',
      status: 'Waiting on Recs',
      essayRequired: true,
      noMarketingConsentVerified: false,
      notes: 'Fictional sample. Two recommendation letters requested; privacy checkbox still needs review.',
      linkedEssayId: 'essay_sample_career',
      checklist: createDefaultChecklist().map((item) =>
        item.label === 'Transcript' || item.label === 'Essay Reviewed'
          ? { ...item, done: true }
          : item,
      ),
    },
    {
      id: 'sch_sample_cedar',
      name: 'Cedar & Pine First-Gen Scholarship',
      sponsor: 'Cedar & Pine Alumni Circle',
      awardAmount: 1500,
      deadline: daysFromToday(-2, today),
      applicationUrl: 'https://example.com/cedar-pine-first-gen',
      status: 'Not Started',
      essayRequired: false,
      noMarketingConsentVerified: true,
      notes: 'Fictional sample. Deadline already passed so the overdue badge is visible.',
      linkedEssayId: null,
      checklist: createDefaultChecklist(),
    },
    {
      id: 'sch_sample_maple',
      name: 'Maple Street Service Award',
      sponsor: 'Maple Street Neighborhood Association',
      awardAmount: 1000,
      deadline: daysFromToday(40, today),
      applicationUrl: 'https://example.com/maple-street-service',
      status: 'Submitted',
      essayRequired: true,
      noMarketingConsentVerified: true,
      notes: 'Fictional sample. Application submitted; waiting on the committee.',
      linkedEssayId: 'essay_sample_service',
      checklist: createDefaultChecklist().map((item) => ({ ...item, done: true })),
    },
    {
      id: 'sch_sample_rivermark',
      name: 'Rivermark Arts Promise',
      sponsor: 'Rivermark Arts Council',
      awardAmount: 750,
      deadline: daysFromToday(12, today),
      applicationUrl: 'https://example.com/rivermark-arts',
      status: 'Not Started',
      essayRequired: true,
      noMarketingConsentVerified: false,
      notes: 'Fictional sample. Optional portfolio link can go in notes later.',
      linkedEssayId: 'essay_sample_need',
      checklist: createDefaultChecklist(),
    },
    {
      id: 'sch_sample_westbridge',
      name: 'Westbridge Transfer Opportunity Fund',
      sponsor: 'Westbridge College Foundation',
      awardAmount: 3000,
      deadline: daysFromToday(60, today),
      applicationUrl: 'https://example.com/westbridge-transfer',
      status: 'Awarded',
      essayRequired: false,
      noMarketingConsentVerified: true,
      notes: 'Fictional sample. Award letter received.',
      linkedEssayId: null,
      checklist: createDefaultChecklist().map((item) => ({ ...item, done: true })),
    },
  ]

  return { version: 1, scholarships, essays }
}
