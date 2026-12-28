import { DashboardPage } from './pages/DashboardPage'
import { DataPage } from './pages/DataPage'
import { EssaysPage } from './pages/EssaysPage'
import { Header } from './components/Header'
import { useHashRoute } from './hooks/useHashRoute'
import { useTheme } from './hooks/useTheme'
import { useWorkspace } from './hooks/useWorkspace'

export default function App() {
  const { theme, toggleTheme } = useTheme()
  const { route, navigate } = useHashRoute()
  const workspaceApi = useWorkspace()
  const { workspace } = workspaceApi

  return (
    <div className="app-shell">
      <Header
        route={route}
        theme={theme}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
      />
      {workspaceApi.storageError ? <p className="banner error">{workspaceApi.storageError}</p> : null}
      <main>
        {route === 'tracker' ? (
          <DashboardPage
            scholarships={workspace.scholarships}
            essays={workspace.essays}
            onSave={workspaceApi.upsertScholarship}
            onDelete={workspaceApi.deleteScholarship}
            onLoadSample={workspaceApi.loadSampleData}
          />
        ) : null}
        {route === 'essays' ? (
          <EssaysPage
            essays={workspace.essays}
            onSave={workspaceApi.upsertEssay}
            onDuplicate={workspaceApi.duplicateEssayById}
            onDelete={workspaceApi.deleteEssay}
          />
        ) : null}
        {route === 'data' ? (
          <DataPage
            workspace={workspace}
            onImport={workspaceApi.importJson}
            onLoadSample={workspaceApi.loadSampleData}
            onClear={workspaceApi.clearAll}
          />
        ) : null}
      </main>
      <footer className="app-footer">
        All scholarship and essay data stays in this browser’s localStorage. Nothing is sent to a server.
      </footer>
    </div>
  )
}
