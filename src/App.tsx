import { useMemo, useState } from 'react'
import './App.css'
import { Dashboard } from './features/dashboard/Dashboard'
import { WorkflowBuilder } from './features/workflow/WorkflowBuilder'
import { useWorkflowStore } from './features/workflow/workflowStore'

function App() {
  const { activeWorkflow, filteredWorkflows, search, setSearch, filter, setFilter, toast, setToast, selectWorkflow, createWorkflow, createWorkflowFromTemplate, saveWorkflow, duplicateWorkflow, deleteWorkflow, updateNode, addNode, addEdge } = useWorkflowStore()
  const [view, setView] = useState<'dashboard' | 'builder'>('dashboard')

  const selectedWorkflows = useMemo(() => {
    return view === 'dashboard' ? filteredWorkflows : activeWorkflow ? [activeWorkflow] : []
  }, [activeWorkflow, filteredWorkflows, view])

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <strong>FlowPilot AI</strong>
          <span>Enterprise automation studio</span>
        </div>
        <nav>
          <button type="button" onClick={() => setView('dashboard')}>Dashboard</button>
          <button type="button" onClick={() => setView('builder')}>Builder</button>
        </nav>
      </header>

      {view === 'dashboard' ? (
        <Dashboard
          workflows={selectedWorkflows}
          onSelect={(workflowId) => {
            selectWorkflow(workflowId)
            setView('builder')
          }}
          onCreate={() => {
            createWorkflow()
            setView('builder')
          }}
          onCreateTemplate={(templateId) => {
            createWorkflowFromTemplate(templateId)
            setView('builder')
          }}
          onDuplicate={duplicateWorkflow}
          onDelete={deleteWorkflow}
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
        />
      ) : activeWorkflow ? (
        <WorkflowBuilder
          workflow={activeWorkflow}
          onSave={saveWorkflow}
          onAddNode={addNode}
          onAddEdge={addEdge}
          onUpdateNode={updateNode}
        />
      ) : null}

      {toast ? (
        <div className="toast" role="status" aria-live="polite">
          {toast}
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss toast">
            ×
          </button>
        </div>
      ) : null}
    </div>
  )
}

export default App
