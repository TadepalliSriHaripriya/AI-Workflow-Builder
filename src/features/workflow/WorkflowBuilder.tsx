import { useEffect, useMemo, useState } from 'react'
import { nodeMeta } from './data'
import { generateWorkflowFromPrompt, suggestNextNodes } from './ai'
import type { Workflow, WorkflowEdge, WorkflowNode } from './types'

type WorkflowBuilderProps = {
  workflow: Workflow
  onSave: (workflow: Workflow) => void
  onAddNode: (node: WorkflowNode) => void
  onAddEdge: (edge: WorkflowEdge) => void
  onUpdateNode: (nodeId: string, updates: Partial<WorkflowNode>) => void
}

type ConnectionProps = {
  edge: WorkflowEdge
  nodes: WorkflowNode[]
  active: boolean
  completed: boolean
}

export function WorkflowBuilder({ workflow, onSave, onAddNode, onAddEdge, onUpdateNode }: WorkflowBuilderProps) {
  const [prompt, setPrompt] = useState('Send welcome email after user signup')
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(workflow.nodes[0]?.id ?? null)
  const [activeNode, setActiveNode] = useState<WorkflowNode | null>(workflow.nodes[0] ?? null)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [executionLogs, setExecutionLogs] = useState<string[]>([])
  const [executingNodeId, setExecutingNodeId] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(false)

  const aiSuggestion = useMemo(() => generateWorkflowFromPrompt(prompt), [prompt])
  const nextSuggestions = useMemo(() => {
    if (!activeNode) return []
    return suggestNextNodes(activeNode.type)
  }, [activeNode])

  useEffect(() => {
    setSelectedNodeId(workflow.nodes[0]?.id ?? null)
    setActiveNode(workflow.nodes[0] ?? null)
  }, [workflow])

  const handleAddNode = (type: WorkflowNode['type']) => {
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type,
      title: nodeMeta[type].label,
      x: 240 + workflow.nodes.length * 60,
      y: 180 + workflow.nodes.length * 50,
      config: {},
    }
    onAddNode(newNode)
    setSelectedNodeId(newNode.id)
    setActiveNode(newNode)
  }

  const handleConnect = (source: string, target: string) => {
    onAddEdge({ id: `edge-${Date.now()}`, source, target })
  }

  const [completedNodeIds, setCompletedNodeIds] = useState<string[]>([])
  const [connectionPath, setConnectionPath] = useState<string[]>([])

  const getExecutionMessage = (node: WorkflowNode) => {
    const title = node.title.toLowerCase()
    if (title.includes('order placed') || title.includes('customer placed order') || title.includes('customer signed up')) {
      return title.includes('order') ? 'Customer placed an order' : 'Customer signed up successfully'
    }
    if (title.includes('generate order summary') || title.includes('generate welcome summary') || title.includes('create onboarding plan')) {
      if (title.includes('order summary')) return 'AI generated order summary'
      if (title.includes('welcome summary')) return 'AI generated welcome summary'
      return 'AI created the workflow details'
    }
    if (title.includes('send order confirmation email') || title.includes('send welcome email') || title.includes('send welcome packet')) {
      return title.includes('order confirmation') ? 'Order confirmation email sent' : 'Confirmation email sent'
    }
    if (title.includes('notify warehouse') || title.includes('notify team lead') || title.includes('send alert')) {
      return title.includes('warehouse') ? 'Warehouse team notified' : 'Team alerted successfully'
    }
    if (title.includes('failure detected')) return 'Playwright test failure detected'
    if (title.includes('gather test logs')) return 'Failure details gathered'
    if (title.includes('evaluate severity')) return 'Severity assessment completed'
    if (title.includes('complete') || title.includes('finish')) return 'Workflow completed successfully'
    return `${node.title} completed`
  }

  const getExecutionOrder = () => {
    const startNode = workflow.nodes.find((node) => node.type === 'start') ?? workflow.nodes[0]
    if (!startNode) return workflow.nodes

    const ordered: WorkflowNode[] = []
    const visited = new Set<string>()
    let current: WorkflowNode | undefined = startNode

    while (current && !visited.has(current.id)) {
      ordered.push(current)
      visited.add(current.id)
      const nextEdge = workflow.edges.find((edge) => edge.source === current?.id && !visited.has(edge.target))
      current = workflow.nodes.find((node) => node.id === nextEdge?.target)
    }

    workflow.nodes.forEach((node) => {
      if (!visited.has(node.id)) ordered.push(node)
    })

    return ordered
  }

  const runSimulation = () => {
    if (!workflow.nodes.length) return
    setExecutionLogs([])
    setCompletedNodeIds([])
    setConnectionPath([])
    setIsRunning(true)

    const orderedNodes = getExecutionOrder()
    const startTime = Date.now()
    const runDurationMs = orderedNodes.length * 900

    orderedNodes.forEach((node, index) => {
      const delay = index * 900
      window.setTimeout(() => {
        const timestamp = new Date(startTime + delay).toLocaleTimeString('en-US', { hour12: false })
        setExecutingNodeId(node.id)
        setConnectionPath((current) => [...current, node.id])
        const message = getExecutionMessage(node)
        setExecutionLogs((current) => [...current, `${timestamp} ${message}`])
        setCompletedNodeIds((current) => [...current, node.id])

        if (index === orderedNodes.length - 1) {
          setTimeout(() => {
            setExecutingNodeId(null)
            setIsRunning(false)
            onSave({
              ...workflow,
              lastExecutionStatus: 'Success',
              executions: (workflow.executions ?? 0) + 1,
              successfulRuns: (workflow.successfulRuns ?? 0) + 1,
              totalExecutionTimeMs: (workflow.totalExecutionTimeMs ?? 0) + runDurationMs,
            })
          }, 300)
        }
      }, delay)
    })
  }

  const Connection = ({ edge, nodes, active, completed }: ConnectionProps) => {
    const source = nodes.find((node) => node.id === edge.source)
    const target = nodes.find((node) => node.id === edge.target)
    if (!source || !target) return null

    const startX = source.x + 140
    const startY = source.y + 40
    const endX = target.x
    const endY = target.y + 40
    const controlX = (startX + endX) / 2
    const path = `M ${startX} ${startY} C ${controlX} ${startY} ${controlX} ${endY} ${endX} ${endY}`

    return (
      <g className={`edge-curve ${active ? 'active' : ''} ${completed ? 'completed' : ''}`}>
        <path d={path} strokeWidth="3" fill="none" stroke="rgba(96,165,250,0.75)" />
        <path d={path} strokeWidth="1" fill="none" stroke="rgba(255,255,255,0.16)" />
        <polygon
          points={`${endX - 10},${endY - 5} ${endX},${endY} ${endX - 10},${endY + 5}`}
          fill={active || completed ? '#e2e8f0' : 'rgba(255,255,255,0.4)'}
        />
      </g>
    )
  }

  return (
    <div className="builder-shell">
      <aside className="sidebar" aria-label="Workflow palette">
        <h2>Node palette</h2>
        <div className="node-list">
          {Object.entries(nodeMeta).map(([key, meta]) => (
            <button key={key} type="button" className="node-card" onClick={() => handleAddNode(key as WorkflowNode['type'])}>
              <span className="dot" style={{ backgroundColor: meta.color }} />
              <span>{meta.label}</span>
            </button>
          ))}
        </div>
        <div className="panel-card">
          <h3>AI prompt</h3>
          <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} aria-label="Workflow prompt" />
          <button type="button" onClick={() => setPrompt(prompt)}>Generate workflow</button>
          <p>{aiSuggestion.explanation}</p>
          <ul>
            {aiSuggestion.suggestedNodes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="panel-card">
          <h3>Workflow insights</h3>
          <p>Use the AI prompt to suggest the next node sequence for your automation.</p>
        </div>
      </aside>

      <main className="canvas-area">
        <div className="workflow-details-card">
          <div>
            <p className="eyebrow">Workflow overview</p>
            <h2>{workflow.name}</h2>
            <p className="workflow-summary-text">{workflow.description}</p>
            <p className="workflow-summary-text secondary">{workflow.purpose}</p>
            <p className="workflow-summary-text">Business use case: {workflow.useCase}</p>
          </div>
          <div className="workflow-details-meta">
            <span>{workflow.nodes.length} nodes</span>
            <span>{workflow.lastExecutionStatus ?? 'Ready'}</span>
          </div>
        </div>

        <div className="toolbar" role="toolbar" aria-label="Canvas controls">
          <button type="button" onClick={() => setZoom((value) => Math.max(0.7, value - 0.1))}>−</button>
          <span>{zoom.toFixed(1)}x</span>
          <button type="button" onClick={() => setZoom((value) => Math.min(1.8, value + 0.1))}>+</button>
          <button type="button" onClick={() => setOffset({ x: 0, y: 0 })}>Reset view</button>
          <button type="button" className="secondary-btn" onClick={() => onSave(workflow)}>Save workflow</button>
          <button type="button" className="primary-btn" disabled={isRunning} onClick={runSimulation}>{isRunning ? 'Running workflow…' : 'Run workflow'}</button>
        </div>

        <div
          className="canvas"
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}
          onMouseDown={(event) => {
            setIsPanning(true)
            setDragStart({ x: event.clientX - offset.x, y: event.clientY - offset.y })
          }}
          onMouseMove={(event) => {
            if (!isPanning) return
            setOffset({ x: event.clientX - dragStart.x, y: event.clientY - dragStart.y })
          }}
          onMouseUp={() => setIsPanning(false)}
          onMouseLeave={() => setIsPanning(false)}
        >
          <svg className="connection-layer" aria-hidden="true">
            {workflow.edges.map((edge) => {
              const isActive = executingNodeId === edge.source
              const isCompleted = connectionPath.includes(edge.source) && connectionPath.includes(edge.target)
              return (
                <Connection
                  key={edge.id}
                  edge={edge}
                  nodes={workflow.nodes}
                  active={isActive}
                  completed={isCompleted}
                />
              )
            })}
          </svg>

          {workflow.nodes.map((node) => {
            const isSelected = selectedNodeId === node.id
            const isExecuting = executingNodeId === node.id
            const isCompleted = completedNodeIds.includes(node.id)
            const meta = nodeMeta[node.type]
            return (
              <button
                key={node.id}
                type="button"
                className={`workflow-node ${isSelected ? 'selected' : ''} ${isExecuting ? 'running' : ''} ${isCompleted ? 'success' : ''}`}
                style={{ left: node.x, top: node.y }}
                onClick={() => {
                  setSelectedNodeId(node.id)
                  setActiveNode(node)
                }}
              >
                <span className="node-icon" style={{ backgroundColor: meta.color }}>{meta.icon}</span>
                <div className="node-content">
                  <strong>{node.title}</strong>
                  <small>{meta.label}</small>
                </div>
                <span className="node-badge">
                  {isExecuting ? 'Running' : isCompleted ? 'Success' : 'Waiting'}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mini-map" aria-label="Workflow mini map">
          <div className="mini-map-grid">
            {workflow.nodes.map((node) => (
              <div key={node.id} className="mini-node" style={{ left: `${(node.x / 900) * 100}%`, top: `${(node.y / 620) * 100}%` }} />
            ))}
          </div>
        </div>
      </main>

      <aside className="details-sidebar" aria-label="Node configuration">
        <h2>Configuration</h2>
        {activeNode ? (
          <>
            <div className="panel-card">
              <h3>{activeNode.title}</h3>
              <label>
                Name
                <input value={activeNode.title} onChange={(event) => onUpdateNode(activeNode.id, { title: event.target.value })} />
              </label>
              <label>
                Description
                <textarea value={String(activeNode.config.description ?? '')} onChange={(event) => onUpdateNode(activeNode.id, { config: { ...activeNode.config, description: event.target.value } })} />
              </label>
            </div>
            <div className="panel-card">
              <h3>Suggested next nodes</h3>
              <ul>
                {nextSuggestions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="panel-card">
              <h3>Quick actions</h3>
              <button type="button" onClick={() => handleConnect(activeNode.id, `${activeNode.id}-next`)}>Connect to next</button>
              <button type="button" disabled={isRunning} onClick={runSimulation}>{isRunning ? 'Running workflow…' : 'Run workflow'}</button>
            </div>
            <div className="panel-card">
              <h3>Execution log</h3>
              <ul>
                {executionLogs.length ? executionLogs.map((entry) => <li key={entry}>{entry}</li>) : <li>No execution logs yet.</li>}
              </ul>
            </div>
          </>
        ) : (
          <p>Select a node to configure it.</p>
        )}
      </aside>
    </div>
  )
}
