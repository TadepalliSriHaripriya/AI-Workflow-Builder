import { useEffect, useMemo, useState } from 'react'
import { nodeMeta, sampleWorkflows, templates } from './data'
import type { Workflow, WorkflowNode, WorkflowEdge } from './types'

const STORAGE_KEY = 'flowpilot-workflows'

function loadInitialWorkflows() {
  if (typeof window === 'undefined') return sampleWorkflows
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (!stored) return sampleWorkflows
  try {
    return JSON.parse(stored) as Workflow[]
  } catch {
    return sampleWorkflows
  }
}

export function useWorkflowStore() {
  const [workflows, setWorkflows] = useState<Workflow[]>(() => loadInitialWorkflows())
  const [activeWorkflowId, setActiveWorkflowId] = useState(() => loadInitialWorkflows()[0]?.id ?? '')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'recent' | 'draft'>('all')
  const [toast, setToast] = useState<string | null>(null)

  const activeWorkflow = useMemo(
    () => workflows.find((workflow) => workflow.id === activeWorkflowId) ?? workflows[0],
    [activeWorkflowId, workflows],
  )

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workflows))
  }, [workflows])

  const filteredWorkflows = useMemo(() => {
    return workflows.filter((workflow) => {
      const matchesSearch = workflow.name.toLowerCase().includes(search.toLowerCase())
      const matchesFilter =
        filter === 'all' ||
        (filter === 'recent' && Number(workflow.updatedAt.replace(/-/g, '')) > 20260620) ||
        (filter === 'draft' && workflow.nodes.length < 3)
      return matchesSearch && matchesFilter
    })
  }, [filter, search, workflows])

  const selectWorkflow = (workflowId: string) => {
    setActiveWorkflowId(workflowId)
    setToast('Workflow loaded.')
  }

  const createWorkflow = () => {
    const workflow: Workflow = {
      id: `wf-${Date.now()}`,
      name: 'Untitled Workflow',
      description: 'New AI-generated workflow draft',
      purpose: 'Describe business automation goals here.',
      useCase: 'Use this workflow to model a business process.',
      lastExecutionStatus: 'Ready',
      nodes: [{ id: `node-${Date.now()}`, type: 'start', title: 'Start Trigger', x: 80, y: 80, config: {} }],
      edges: [],
      executions: 0,
      successfulRuns: 0,
      totalExecutionTimeMs: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    setWorkflows((current) => [workflow, ...current])
    setActiveWorkflowId(workflow.id)
    setToast('Created a new workflow draft.')
  }

  const createWorkflowFromTemplate = (templateId: string) => {
    const template = templates.find((item) => item.id === templateId)
    if (!template) return

    const nodes = template.nodeTypes.map((type, index) => ({
      id: `node-${template.id}-${index + 1}`,
      type,
      title: template.nodeTitles?.[index] ?? nodeMeta[type].label,
      x: 100 + index * 260,
      y: 120,
      config: {},
    }))

    const edges = nodes.slice(0, -1).map((node, index) => ({
      id: `edge-${template.id}-${index + 1}`,
      source: node.id,
      target: nodes[index + 1].id,
    }))

    const workflow: Workflow = {
      id: `wf-${Date.now()}`,
      name: template.title,
      description: template.description,
      purpose: template.purpose,
      useCase: template.useCase,
      lastExecutionStatus: 'Ready',
      nodes,
      edges,
      executions: 0,
      successfulRuns: 0,
      totalExecutionTimeMs: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
    }

    setWorkflows((current) => [workflow, ...current])
    setActiveWorkflowId(workflow.id)
    setToast(`Created workflow from "${template.title}" template.`)
  }

  const saveWorkflow = (workflow: Workflow) => {
    const updated: Workflow = {
      ...workflow,
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    setWorkflows((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)))
    setToast('Workflow saved successfully.')
  }

  const duplicateWorkflow = (workflow: Workflow) => {
    const duplicated: Workflow = {
      ...workflow,
      id: `wf-${Date.now()}`,
      name: `${workflow.name} Copy`,
      nodes: workflow.nodes.map((node) => ({ ...node, id: `${node.id}-copy` })),
      edges: workflow.edges.map((edge) => ({ ...edge, id: `${edge.id}-copy` })),
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    setWorkflows((current) => [duplicated, ...current])
    setActiveWorkflowId(duplicated.id)
    setToast('Workflow duplicated.')
  }

  const deleteWorkflow = (workflowId: string) => {
    setWorkflows((current) => {
      const next = current.filter((workflow) => workflow.id !== workflowId)
      if (activeWorkflowId === workflowId) {
        setActiveWorkflowId(next[0]?.id ?? '')
      }
      return next
    })
    setToast('Workflow deleted.')
  }

  const updateNode = (nodeId: string, updates: Partial<WorkflowNode>) => {
    if (!activeWorkflow) return
    const nextNodes = activeWorkflow.nodes.map((node) => (node.id === nodeId ? { ...node, ...updates } : node))
    saveWorkflow({ ...activeWorkflow, nodes: nextNodes })
  }

  const addNode = (node: WorkflowNode) => {
    if (!activeWorkflow) return
    const nextNodes = [...activeWorkflow.nodes, node]
    saveWorkflow({ ...activeWorkflow, nodes: nextNodes })
  }

  const addEdge = (edge: WorkflowEdge) => {
    if (!activeWorkflow) return
    const nextEdges = [...activeWorkflow.edges, edge]
    saveWorkflow({ ...activeWorkflow, edges: nextEdges })
  }

  return {
    workflows,
    activeWorkflow,
    activeWorkflowId,
    filteredWorkflows,
    search,
    setSearch,
    filter,
    setFilter,
    toast,
    setToast,
    selectWorkflow,
    createWorkflow,
    createWorkflowFromTemplate,
    saveWorkflow,
    duplicateWorkflow,
    deleteWorkflow,
    updateNode,
    addNode,
    addEdge,
  }
}
