import { describe, expect, it } from 'vitest'
import type { Workspace } from '../types'
import {
  escapeCsvField,
  parseWorkspaceJson,
  scholarshipsToCsv,
  serializeWorkspace,
} from './export'
import { createSampleWorkspace } from './sampleData'
import {
  WORKSPACE_STORAGE_KEY,
  createMemoryStorage,
  loadWorkspace,
  saveWorkspace,
} from './storage'

describe('JSON and CSV portability', () => {
  it('round-trips a workspace through JSON export and import', () => {
    const workspace = createSampleWorkspace(new Date(2026, 2, 10))
    const json = serializeWorkspace(workspace, new Date('2026-03-10T12:00:00.000Z'))
    const parsed = parseWorkspaceJson(json)
    expect(parsed.scholarships).toHaveLength(workspace.scholarships.length)
    expect(parsed.essays[0]?.title).toBe('Neighborhood Tutoring Hours')
    expect(parsed.scholarships[0]?.linkedEssayId).toBe('essay_sample_service')
  })

  it('rejects invalid JSON and unsafe URLs', () => {
    expect(() => parseWorkspaceJson('{')).toThrow(/valid JSON/)
    const bad: Workspace = {
      version: 1,
      essays: [],
      scholarships: [
        {
          id: 'sch_bad',
          name: 'Bad URL Award',
          sponsor: '',
          awardAmount: 1,
          deadline: '2026-04-01',
          applicationUrl: 'javascript:alert(1)',
          status: 'Not Started',
          essayRequired: false,
          noMarketingConsentVerified: false,
          notes: '',
          linkedEssayId: null,
          checklist: [],
        },
      ],
    }
    expect(() => parseWorkspaceJson(JSON.stringify(bad))).toThrow(/invalid application URL/)
  })

  it('escapes CSV fields and exports scholarship rows', () => {
    expect(escapeCsvField('plain')).toBe('plain')
    expect(escapeCsvField('Needs, quotes "and" commas')).toBe('"Needs, quotes ""and"" commas"')

    const workspace = createSampleWorkspace(new Date(2026, 2, 10))
    const csv = scholarshipsToCsv(workspace.scholarships, workspace.essays)
    expect(csv.startsWith('Name,Sponsor,Award Amount')).toBe(true)
    expect(csv).toContain('Harborview Community Scholars Award')
    expect(csv).toContain('Neighborhood Tutoring Hours')
    expect(csv.trim().split('\n')).toHaveLength(workspace.scholarships.length + 1)
  })

  it('persists and reloads a workspace from storage', () => {
    const storage = createMemoryStorage()
    const workspace = createSampleWorkspace(new Date(2026, 2, 10))
    saveWorkspace(workspace, storage)
    expect(storage.getItem(WORKSPACE_STORAGE_KEY)).toBeTruthy()
    expect(loadWorkspace(storage).essays).toHaveLength(3)
  })
})
