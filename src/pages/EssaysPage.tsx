import { useMemo, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { getLimitProgress, getTextStats } from '../lib/counts'
import { createEmptyEssay } from '../lib/factory'
import { ESSAY_TAG_SUGGESTIONS, type Essay } from '../types'

interface EssaysPageProps {
  essays: Essay[]
  onSave: (essay: Essay) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
}

export function EssaysPage({ essays, onSave, onDuplicate, onDelete }: EssaysPageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(essays[0]?.id ?? null)
  const [pendingDelete, setPendingDelete] = useState<Essay | null>(null)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')
  const [tagDraft, setTagDraft] = useState('')

  const selected = essays.find((essay) => essay.id === selectedId) ?? essays[0] ?? null
  const stats = useMemo(() => getTextStats(selected?.body ?? ''), [selected?.body])
  const wordProgress = getLimitProgress(stats.words, selected?.wordLimit ?? null)
  const characterProgress = getLimitProgress(
    stats.charactersWithSpaces,
    selected?.characterLimit ?? null,
  )

  const updateSelected = (patch: Partial<Essay>) => {
    if (!selected) return
    onSave({ ...selected, ...patch, updatedAt: new Date().toISOString() })
  }

  const addTag = (tag: string) => {
    if (!selected) return
    const next = tag.trim()
    if (!next || selected.tags.includes(next)) return
    updateSelected({ tags: [...selected.tags, next] })
    setTagDraft('')
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Essay bank</h2>
          <p>Draft reusable essays, watch limits live, and copy them into portals.</p>
        </div>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            const essay = createEmptyEssay()
            onSave(essay)
            setSelectedId(essay.id)
          }}
        >
          New essay
        </button>
      </div>

      {essays.length === 0 ? (
        <div className="empty-state">
          <h3>No essays yet</h3>
          <p>Create a reusable draft for community service, career goals, or financial need prompts.</p>
        </div>
      ) : (
        <div className="essay-layout">
          <aside className="essay-list" aria-label="Saved essays">
            {essays.map((essay) => (
              <button
                key={essay.id}
                type="button"
                className={selected?.id === essay.id ? 'essay-list-item active' : 'essay-list-item'}
                onClick={() => {
                  setSelectedId(essay.id)
                  setCopyState('idle')
                }}
              >
                <strong>{essay.title || 'Untitled essay'}</strong>
                <span>{essay.tags.join(' · ') || 'No tags'}</span>
              </button>
            ))}
          </aside>

          {selected ? (
            <section className="essay-editor">
              <label>
                Title
                <input
                  value={selected.title}
                  onChange={(event) => updateSelected({ title: event.target.value })}
                />
              </label>

              <div className="tag-editor">
                <p>Tags</p>
                <div className="chip-row">
                  {selected.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="chip removable"
                      onClick={() =>
                        updateSelected({ tags: selected.tags.filter((item) => item !== tag) })
                      }
                    >
                      {tag} ×
                    </button>
                  ))}
                </div>
                <div className="inline-add">
                  <input
                    value={tagDraft}
                    list="essay-tag-suggestions"
                    placeholder="Add a tag"
                    onChange={(event) => setTagDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        addTag(tagDraft)
                      }
                    }}
                  />
                  <datalist id="essay-tag-suggestions">
                    {ESSAY_TAG_SUGGESTIONS.map((tag) => (
                      <option key={tag} value={tag} />
                    ))}
                  </datalist>
                  <button type="button" className="btn secondary" onClick={() => addTag(tagDraft)}>
                    Add tag
                  </button>
                </div>
              </div>

              <div className="limit-grid">
                <label>
                  Word limit
                  <input
                    type="number"
                    min="0"
                    placeholder="None"
                    value={selected.wordLimit ?? ''}
                    onChange={(event) =>
                      updateSelected({
                        wordLimit: event.target.value ? Number(event.target.value) : null,
                      })
                    }
                  />
                </label>
                <label>
                  Character limit
                  <input
                    type="number"
                    min="0"
                    placeholder="None"
                    value={selected.characterLimit ?? ''}
                    onChange={(event) =>
                      updateSelected({
                        characterLimit: event.target.value ? Number(event.target.value) : null,
                      })
                    }
                  />
                </label>
              </div>

              <label>
                Essay
                <textarea
                  className="essay-body"
                  rows={16}
                  value={selected.body}
                  onChange={(event) => updateSelected({ body: event.target.value })}
                />
              </label>

              <div className="stats-grid" aria-live="polite">
                <div>
                  <span>Words</span>
                  <strong>{stats.words}</strong>
                </div>
                <div>
                  <span>Characters with spaces</span>
                  <strong>{stats.charactersWithSpaces}</strong>
                </div>
                <div>
                  <span>Characters without spaces</span>
                  <strong>{stats.charactersWithoutSpaces}</strong>
                </div>
                <div>
                  <span>Paragraphs</span>
                  <strong>{stats.paragraphs}</strong>
                </div>
                <div>
                  <span>Reading time</span>
                  <strong>
                    {stats.readingTimeMinutes === 0
                      ? '0 min'
                      : `${stats.readingTimeMinutes} min`}
                  </strong>
                </div>
              </div>

              {wordProgress ? (
                <LimitMeter
                  label="Word limit"
                  current={wordProgress.current}
                  limit={wordProgress.limit}
                  overLimit={wordProgress.overLimit}
                  ratio={wordProgress.ratio}
                />
              ) : null}
              {characterProgress ? (
                <LimitMeter
                  label="Character limit"
                  current={characterProgress.current}
                  limit={characterProgress.limit}
                  overLimit={characterProgress.overLimit}
                  ratio={characterProgress.ratio}
                />
              ) : null}

              <div className="card-actions">
                <button
                  type="button"
                  className="btn primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(selected.body)
                      setCopyState('copied')
                    } catch {
                      setCopyState('error')
                    }
                  }}
                >
                  {copyState === 'copied' ? 'Copied' : 'Copy to clipboard'}
                </button>
                <button type="button" className="btn secondary" onClick={() => onDuplicate(selected.id)}>
                  Duplicate
                </button>
                <button
                  type="button"
                  className="btn ghost danger-text"
                  onClick={() => setPendingDelete(selected)}
                >
                  Delete
                </button>
              </div>
              {copyState === 'error' ? (
                <p className="form-error">Clipboard access was blocked by the browser.</p>
              ) : null}
            </section>
          ) : null}
        </div>
      )}

      {pendingDelete ? (
        <ConfirmDialog
          title="Delete essay?"
          message={`Remove "${pendingDelete.title}" and unlink it from any scholarships.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            onDelete(pendingDelete.id)
            setSelectedId(null)
            setPendingDelete(null)
          }}
        />
      ) : null}
    </div>
  )
}

function LimitMeter({
  label,
  current,
  limit,
  overLimit,
  ratio,
}: {
  label: string
  current: number
  limit: number
  overLimit: boolean
  ratio: number
}) {
  const width = Math.min(100, Math.round(ratio * 100))
  return (
    <div className={overLimit ? 'limit-meter over' : 'limit-meter'}>
      <div className="progress-label">
        <span>{label}</span>
        <span>
          {current}/{limit}
        </span>
      </div>
      <div className="progress-track" aria-hidden="true">
        <div className="progress-fill" style={{ width: `${width}%` }} />
      </div>
      {overLimit ? <p className="form-error">Over the {label.toLowerCase()}.</p> : null}
    </div>
  )
}
