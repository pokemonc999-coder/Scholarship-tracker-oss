import { useRef, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { downloadTextFile, scholarshipsToCsv, serializeWorkspace } from '../lib/export'
import type { Workspace } from '../types'

interface DataPageProps {
  workspace: Workspace
  onImport: (raw: string) => void
  onLoadSample: () => void
  onClear: () => void
}

export function DataPage({ workspace, onImport, onLoadSample, onClear }: DataPageProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<'sample' | 'clear' | 'import' | null>(null)
  const [pendingImport, setPendingImport] = useState<string | null>(null)
  const hasData = workspace.scholarships.length > 0 || workspace.essays.length > 0

  const exportJson = () => {
    downloadTextFile(
      'scholarship-tracker-workspace.json',
      serializeWorkspace(workspace),
      'application/json',
    )
    setMessage('Workspace exported as JSON.')
    setError(null)
  }

  const exportCsv = () => {
    downloadTextFile(
      'scholarship-tracker.csv',
      scholarshipsToCsv(workspace.scholarships, workspace.essays),
      'text/csv',
    )
    setMessage('Scholarship table exported as CSV.')
    setError(null)
  }

  const applyImport = (raw: string) => {
    try {
      onImport(raw)
      setMessage('Workspace imported.')
      setError(null)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Import failed.')
      setMessage(null)
    }
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Data portability</h2>
          <p>Export, import, or reset the workspace stored in this browser.</p>
        </div>
      </div>

      <div className="data-grid">
        <article className="data-card">
          <h3>Export</h3>
          <p>Download a full JSON backup or a CSV of the scholarship table.</p>
          <div className="card-actions">
            <button type="button" className="btn primary" onClick={exportJson}>
              Export JSON
            </button>
            <button type="button" className="btn secondary" onClick={exportCsv}>
              Export CSV
            </button>
          </div>
        </article>

        <article className="data-card">
          <h3>Import JSON</h3>
          <p>Replace the current workspace with a previously exported file.</p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              const raw = await file.text()
              if (hasData) {
                setPendingImport(raw)
                setConfirm('import')
              } else {
                applyImport(raw)
              }
            }}
          />
          <button type="button" className="btn primary" onClick={() => fileRef.current?.click()}>
            Choose JSON file
          </button>
        </article>

        <article className="data-card">
          <h3>Sample data</h3>
          <p>Load fictional scholarships and placeholder essays. No real personal data is included.</p>
          <button
            type="button"
            className="btn secondary"
            onClick={() => (hasData ? setConfirm('sample') : onLoadSample())}
          >
            Load sample data
          </button>
        </article>

        <article className="data-card">
          <h3>Clear all data</h3>
          <p>Remove every scholarship and essay from this browser.</p>
          <button type="button" className="btn danger" onClick={() => setConfirm('clear')}>
            Clear all data
          </button>
        </article>
      </div>

      {message ? <p className="form-success">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      {confirm === 'sample' ? (
        <ConfirmDialog
          title="Replace with sample data?"
          message="This overwrites the scholarships and essays currently stored in this browser."
          confirmLabel="Load sample data"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            onLoadSample()
            setConfirm(null)
            setMessage('Sample data loaded.')
          }}
        />
      ) : null}

      {confirm === 'clear' ? (
        <ConfirmDialog
          title="Clear all data?"
          message="This permanently deletes scholarships and essays stored in this browser."
          confirmLabel="Clear all data"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            onClear()
            setConfirm(null)
            setMessage('All local data cleared.')
          }}
        />
      ) : null}

      {confirm === 'import' && pendingImport ? (
        <ConfirmDialog
          title="Replace current workspace?"
          message="Importing a JSON file replaces the scholarships and essays currently stored here."
          confirmLabel="Import"
          onCancel={() => {
            setConfirm(null)
            setPendingImport(null)
          }}
          onConfirm={() => {
            applyImport(pendingImport)
            setConfirm(null)
            setPendingImport(null)
          }}
        />
      ) : null}
    </div>
  )
}
