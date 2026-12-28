import { useMemo, useState } from 'react'
import { ScholarshipCard } from '../components/ScholarshipCard'
import { ScholarshipForm } from '../components/ScholarshipForm'
import { SummaryCards } from '../components/SummaryCards'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { createEmptyScholarship } from '../lib/factory'
import { queryScholarships, summarizeScholarships } from '../lib/scholarships'
import {
  SCHOLARSHIP_STATUSES,
  type Essay,
  type Scholarship,
  type ScholarshipQuery,
  type ScholarshipStatus,
} from '../types'

interface DashboardPageProps {
  scholarships: Scholarship[]
  essays: Essay[]
  onSave: (scholarship: Scholarship) => void
  onDelete: (id: string) => void
  onLoadSample: () => void
}

const DEFAULT_QUERY: ScholarshipQuery = {
  search: '',
  status: 'all',
  essayRequirement: 'all',
  sortBy: 'deadline',
}

export function DashboardPage({
  scholarships,
  essays,
  onSave,
  onDelete,
  onLoadSample,
}: DashboardPageProps) {
  const [query, setQuery] = useState<ScholarshipQuery>(DEFAULT_QUERY)
  const [editing, setEditing] = useState<Scholarship | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Scholarship | null>(null)

  const visible = useMemo(() => queryScholarships(scholarships, query), [scholarships, query])
  const summary = useMemo(() => summarizeScholarships(scholarships), [scholarships])

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Application tracker</h2>
          <p>Deadlines, statuses, and checklists stay in this browser.</p>
        </div>
        <button type="button" className="btn primary" onClick={() => setEditing(createEmptyScholarship())}>
          Add scholarship
        </button>
      </div>

      <SummaryCards summary={summary} />

      <div className="toolbar">
        <label>
          Search
          <input
            value={query.search}
            placeholder="Name, sponsor, or notes"
            onChange={(event) => setQuery((current) => ({ ...current, search: event.target.value }))}
          />
        </label>
        <label>
          Status
          <select
            value={query.status}
            onChange={(event) =>
              setQuery((current) => ({
                ...current,
                status: event.target.value as ScholarshipStatus | 'all',
              }))
            }
          >
            <option value="all">All statuses</option>
            {SCHOLARSHIP_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label>
          Essay
          <select
            value={query.essayRequirement}
            onChange={(event) =>
              setQuery((current) => ({
                ...current,
                essayRequirement: event.target.value as ScholarshipQuery['essayRequirement'],
              }))
            }
          >
            <option value="all">All</option>
            <option value="required">Essay required</option>
            <option value="not-required">No essay</option>
          </select>
        </label>
        <label>
          Sort
          <select
            value={query.sortBy}
            onChange={(event) =>
              setQuery((current) => ({
                ...current,
                sortBy: event.target.value as ScholarshipQuery['sortBy'],
              }))
            }
          >
            <option value="deadline">Deadline</option>
            <option value="amount">Award amount</option>
            <option value="status">Status</option>
          </select>
        </label>
      </div>

      {scholarships.length === 0 ? (
        <div className="empty-state">
          <h3>No scholarships yet</h3>
          <p>Add your first application, or load fictional sample data to explore the tracker.</p>
          <div className="card-actions">
            <button type="button" className="btn primary" onClick={() => setEditing(createEmptyScholarship())}>
              Add scholarship
            </button>
            <button type="button" className="btn secondary" onClick={onLoadSample}>
              Load sample data
            </button>
          </div>
        </div>
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <h3>No matches</h3>
          <p>Try a different search, status, or essay filter.</p>
        </div>
      ) : (
        <div className="scholarship-list">
          {visible.map((scholarship) => (
            <ScholarshipCard
              key={scholarship.id}
              scholarship={scholarship}
              essays={essays}
              onEdit={() => setEditing(scholarship)}
              onDelete={() => setPendingDelete(scholarship)}
              onChange={onSave}
            />
          ))}
        </div>
      )}

      {editing ? (
        <ScholarshipForm
          initial={editing}
          essays={essays}
          onCancel={() => setEditing(null)}
          onSave={(scholarship) => {
            onSave(scholarship)
            setEditing(null)
          }}
        />
      ) : null}

      {pendingDelete ? (
        <ConfirmDialog
          title="Delete scholarship?"
          message={`Remove ${pendingDelete.name} from this browser workspace.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            onDelete(pendingDelete.id)
            setPendingDelete(null)
          }}
        />
      ) : null}
    </div>
  )
}
