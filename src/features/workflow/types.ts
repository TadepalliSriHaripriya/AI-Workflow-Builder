export type NodeType =
  | 'start'
  | 'http'
  | 'email'
  | 'delay'
  | 'condition'
  | 'database'
  | 'notification'
  | 'ai'
  | 'end'

export type WorkflowNode = {
  id: string
  type: NodeType
  title: string
  x: number
  y: number
  config: Record<string, unknown>
}

export type WorkflowEdge = {
  id: string
  source: string
  target: string
}

export type Workflow = {
  id: string
  name: string
  description: string
  purpose?: string
  useCase?: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  lastExecutionStatus?: string
  executions?: number
  successfulRuns?: number
  totalExecutionTimeMs?: number
  createdAt: string
  updatedAt: string
}

export type WorkflowTemplate = {
  id: string
  title: string
  description: string
  purpose: string
  useCase: string
  nodeTypes: NodeType[]
  nodeTitles?: string[]
}
