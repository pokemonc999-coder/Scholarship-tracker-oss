import { useState, type FormEvent } from 'react'
import {
  SCHOLARSHIP_STATUSES,
  type Essay,
  type Scholarship,
  type ScholarshipStatus,
} from '../types'
import { createId } from '../lib/ids'
import { isSafeHttpUrl } from '../lib/urls'

interface ScholarshipFormProps {
  initial: Scholarship
  essays: Essay[]
  onSave: (scholarship: Scholarship) => void
  onCancel: () => void
}

export function ScholarshipForm({ initial, essays, onSave, onCancel }: ScholarshipFormProps) {
  const [draft, setDraft] = useState<Scholarship>(initial)
  const [error, setError] = useState<string | null>(null)
  const [newItem, setNewItem] = useState('')
  const isNew = !initial.name

  const update = <K extends keyof Scholarship>(key: K, value: Scholarship[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.name.trim()) {
      setError('Scholarship name is required.')
      return
    }
    if (!draft.deadline) {
      setError('Deadline is required.')
      return
    }
    if (draft.applicationUrl.trim() && !isSafeHttpUrl(draft.applicationUrl)) {
      setError('Application URL must start with http:// or https://.')
      return
    }
    onSave({
      ...draft,
      name: draft.name.trim(),
      sponsor: draft.sponsor.trim(),
      applicationUrl: draft.applicationUrl.trim(),
      notes: draft.notes.trim(),
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onCancel}>
      <form
        className="modal scholarship-form"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
        aria-labelledby="scholarship-form-title"
      >
        <div className="modal-header">
          <h2 id="scholarship-form-title">{isNew ? 'Add scholarship' : 'Edit scholarship'}</h2>
          <button type="button" className="btn ghost" onClick={onCancel}>
            Close
          </button>
        </div>

        <div className="form-grid">
          <label>
            Name
            <input
              value={draft.name}
              onChange={(event) => update('name', event.target.value)}
              required
            />
          </label>
          <label>
            Sponsor / Organization
            <input
              value={draft.sponsor}
              onChange={(event) => update('sponsor', event.target.value)}
            />
          </label>
          <label>
            Award Amount ($)
            <input
              type="number"
              min="0"
              step="1"
              value={draft.awardAmount}
              onChange={(event) => update('awardAmount', Number(event.target.value) || 0)}
            />
          </label>
          <label>
            Deadline
            <input
              type="date"
              value={draft.deadline}
              onChange={(event) => update('deadline', event.target.value)}
              required
            />
          </label>
          <label className="span-2">
            Application URL
            <input
              type="url"
              placeholder="https://"
              value={draft.applicationUrl}
              onChange={(event) => update('applicationUrl', event.target.value)}
            />
          </label>
          <label>
            Status
            <select
              value={draft.status}
              onChange={(event) => update('status', event.target.value as ScholarshipStatus)}
            >
              {SCHOLARSHIP_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Linked Essay
            <select
              value={draft.linkedEssayId ?? ''}
              onChange={(event) => update('linkedEssayId', event.target.value || null)}
            >
              <option value="">None</option>
              {essays.map((essay) => (
                <option key={essay.id} value={essay.id}>
                  {essay.title}
                </option>
              ))}
            </select>
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={draft.essayRequired}
              onChange={(event) => update('essayRequired', event.target.checked)}
            />
            Essay required
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={draft.noMarketingConsentVerified}
              onChange={(event) => update('noMarketingConsentVerified', event.target.checked)}
            />
            No-marketing-consent verified
          </label>
          <label className="span-2">
            Notes
            <textarea
              rows={3}
              value={draft.notes}
              onChange={(event) => update('notes', event.target.value)}
            />
          </label>
        </div>

        <fieldset className="checklist-editor">
          <legend>Checklist</legend>
          {draft.checklist.map((item) => (
            <div key={item.id} className="checklist-row">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={(event) =>
                    update(
                      'checklist',
                      draft.checklist.map((entry) =>
                        entry.id === item.id ? { ...entry, done: event.target.checked } : entry,
                      ),
                    )
                  }
                />
                {item.label}
              </label>
              <button
                type="button"
                className="btn ghost small"
                onClick={() =>
                  update(
                    'checklist',
                    draft.checklist.filter((entry) => entry.id !== item.id),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
          <div className="inline-add">
            <input
              value={newItem}
              placeholder="Add checklist item"
              onChange={(event) => setNewItem(event.target.value)}
            />
            <button
              type="button"
              className="btn secondary"
              onClick={() => {
                const label = newItem.trim()
                if (!label) return
                update('checklist', [
                  ...draft.checklist,
                  { id: createId('check'), label, done: false },
                ])
                setNewItem('')
              }}
            >
              Add item
            </button>
          </div>
        </fieldset>

        {error ? <p className="form-error">{error}</p> : null}

        <div className="modal-actions">
          <button type="button" className="btn ghost" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            Save scholarship
          </button>
        </div>
      </form>
    </div>
  )
}
