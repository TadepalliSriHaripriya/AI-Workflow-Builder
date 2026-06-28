import { useMemo } from 'react'
import type { Workflow } from '../workflow/types'
import { templates } from '../workflow/data'

type DashboardProps = {
  workflows: Workflow[]
  onSelect: (workflowId: string) => void
  onCreate: () => void
  onCreateTemplate: (templateId: string) => void
  onDuplicate: (workflow: Workflow) => void
  onDelete: (workflowId: string) => void
  search: string
  setSearch: (value: string) => void
  filter: 'all' | 'recent' | 'draft'
  setFilter: (value: 'all' | 'recent' | 'draft') => void
}

export function Dashboard({ workflows, onSelect, onCreate, onCreateTemplate, onDuplicate, onDelete, search, setSearch, filter, setFilter }: DashboardProps) {
  const stats = useMemo(() => {
    const totalExecutions = workflows.reduce((sum, workflow) => sum + (workflow.executions ?? 0), 0)
    const totalSuccess = workflows.reduce((sum, workflow) => sum + (workflow.successfulRuns ?? 0), 0)
    const totalTime = workflows.reduce((sum, workflow) => sum + (workflow.totalExecutionTimeMs ?? 0), 0)
    const successRate = totalExecutions ? Math.round((totalSuccess / totalExecutions) * 100) : 100
    const averageTime = totalExecutions ? Math.round(totalTime / totalExecutions) : 0

    return {
      workflows: workflows.length,
      totalExecutions,
      successRate,
      averageTime,
    }
  }, [workflows])

  return (
    <div className="dashboard-shell">
      <header className="hero-card">
        <div>
          <p className="eyebrow">AI Workflow Builder</p>
          <h1>Design, explain, and execute automations with confidence.</h1>
          <p>Create intelligent workflows that feel like a modern SaaS product rather than a static diagramming tool.</p>
        </div>
        <button type="button" className="primary-btn" onClick={onCreate}>Create workflow</button>
      </header>

      <section className="stats-grid" aria-label="Execution statistics">
        <article className="stat-card">
          <h3>{stats.workflows}</h3>
          <p>Total workflows</p>
        </article>
        <article className="stat-card">
          <h3>{stats.totalExecutions}</h3>
          <p>Total executions</p>
        </article>
        <article className="stat-card">
          <h3>{stats.successRate}%</h3>
          <p>Success rate</p>
        </article>
        <article className="stat-card">
          <h3>{stats.averageTime} ms</h3>
          <p>Avg execution time</p>
        </article>
      </section>

      <section className="controls-row">
        <input aria-label="Search workflows" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search workflows" />
        <select aria-label="Workflow filter" value={filter} onChange={(event) => setFilter(event.target.value as 'all' | 'recent' | 'draft')}>
          <option value="all">All</option>
          <option value="recent">Recent</option>
          <option value="draft">Drafts</option>
        </select>
      </section>

      <section className="template-grid" aria-label="Workflow templates">
        {templates.map((template) => (
          <article key={template.id} className="template-card">
            <div>
              <h3>{template.title}</h3>
              <p>{template.description}</p>
            </div>
            <button type="button" onClick={() => onCreateTemplate(template.id)}>Use template</button>
          </article>
        ))}
      </section>

      <section className="workflow-list" aria-label="Workflow list">
        {workflows.length === 0 ? (
          <div className="empty-card">
            <h3>No workflows yet</h3>
            <p>Create or select a template to get started quickly.</p>
            <button type="button" className="secondary-btn" onClick={onCreate}>Start a blank workflow</button>
          </div>
        ) : workflows.map((workflow) => (
          <article key={workflow.id} className="workflow-card">
            <div>
              <h3>{workflow.name}</h3>
              <p>{workflow.description}</p>
              <p className="workflow-meta">{workflow.nodes.length} nodes · {workflow.executions ?? 0} runs · {workflow.lastExecutionStatus ?? 'Ready'}</p>
              <p className="workflow-usecase">{workflow.purpose}</p>
            </div>
            <div className="workflow-card-actions">
              <button type="button" onClick={() => onSelect(workflow.id)}>Open</button>
              <button type="button" onClick={() => onDuplicate(workflow)}>Duplicate</button>
              <button type="button" onClick={() => onDelete(workflow.id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
