import type { Essay, Scholarship, ScholarshipStatus } from '../types'
import { SCHOLARSHIP_STATUSES } from '../types'
import { checklistProgress } from '../lib/checklist'
import { formatCurrency } from '../lib/scholarships'
import { isSafeHttpUrl } from '../lib/urls'
import { DeadlineBadge } from './DeadlineBadge'

interface ScholarshipCardProps {
  scholarship: Scholarship
  essays: Essay[]
  onEdit: () => void
  onDelete: () => void
  onChange: (scholarship: Scholarship) => void
}

export function ScholarshipCard({
  scholarship,
  essays,
  onEdit,
  onDelete,
  onChange,
}: ScholarshipCardProps) {
  const progress = checklistProgress(scholarship.checklist)
  const linkedEssay = essays.find((essay) => essay.id === scholarship.linkedEssayId)
  const safeUrl = isSafeHttpUrl(scholarship.applicationUrl)

  return (
    <article className="scholarship-card">
      <div className="scholarship-card-top">
        <div>
          <h3>{scholarship.name}</h3>
          <p className="muted">{scholarship.sponsor || 'No sponsor listed'}</p>
        </div>
        <strong className="amount">{formatCurrency(scholarship.awardAmount)}</strong>
      </div>

      <div className="scholarship-meta">
        <DeadlineBadge deadline={scholarship.deadline} />
        <label className="status-select">
          Status
          <select
            value={scholarship.status}
            onChange={(event) =>
              onChange({ ...scholarship, status: event.target.value as ScholarshipStatus })
            }
          >
            {SCHOLARSHIP_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="chip-row">
        <span className="chip">{scholarship.essayRequired ? 'Essay required' : 'No essay'}</span>
        <span className={scholarship.noMarketingConsentVerified ? 'chip ok' : 'chip warn'}>
          {scholarship.noMarketingConsentVerified
            ? 'No-marketing consent verified'
            : 'Marketing consent unchecked'}
        </span>
        {linkedEssay ? <span className="chip">Essay: {linkedEssay.title}</span> : null}
      </div>

      {scholarship.notes ? <p className="notes">{scholarship.notes}</p> : null}

      <div className="progress-block">
        <div className="progress-label">
          <span>Checklist</span>
          <span>
            {progress.done}/{progress.total} · {progress.percent}%
          </span>
        </div>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
        </div>
        <ul className="checklist-inline">
          {scholarship.checklist.map((item) => (
            <li key={item.id}>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={(event) =>
                    onChange({
                      ...scholarship,
                      checklist: scholarship.checklist.map((entry) =>
                        entry.id === item.id ? { ...entry, done: event.target.checked } : entry,
                      ),
                    })
                  }
                />
                {item.label}
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div className="card-actions">
        {safeUrl ? (
          <a className="btn secondary" href={scholarship.applicationUrl} target="_blank" rel="noreferrer">
            Open application
          </a>
        ) : null}
        <button type="button" className="btn ghost" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="btn ghost danger-text" onClick={onDelete}>
          Delete
        </button>
      </div>
    </article>
  )
}
