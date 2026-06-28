import type { NodeType, Workflow, WorkflowTemplate } from './types'

export const nodeMeta: Record<NodeType, { label: string; color: string; icon: string }> = {
  start: { label: 'Start Trigger', color: '#34d399', icon: '⚡' },
  http: { label: 'HTTP Request', color: '#60a5fa', icon: '🌐' },
  email: { label: 'Send Email', color: '#f59e0b', icon: '📧' },
  delay: { label: 'Delay', color: '#a78bfa', icon: '⏱️' },
  condition: { label: 'Condition', color: '#fb923c', icon: '🔀' },
  database: { label: 'Database Query', color: '#38bdf8', icon: '🗄️' },
  notification: { label: 'Notification', color: '#f43f5e', icon: '🔔' },
  ai: { label: 'AI Prompt', color: '#14b8a6', icon: '🤖' },
  end: { label: 'End Node', color: '#64748b', icon: '🏁' },
}

export const templates: WorkflowTemplate[] = [
  {
    id: 'welcome',
    title: 'User Signup Welcome Email',
    description: 'Send a welcome email after user signup.',
    purpose: 'Automate welcome communication for new customers.',
    useCase: 'Customer onboarding with automated email follow-up.',
    nodeTypes: ['start', 'ai', 'email', 'end'],
    nodeTitles: ['Customer signed up', 'Generate welcome summary', 'Send welcome email', 'Complete'],
  },
  {
    id: 'onboarding',
    title: 'Employee Onboarding',
    description: 'Automate the onboarding sequence for new employees.',
    purpose: 'Streamline new hire setup and communication.',
    useCase: 'HR automation for new hire onboarding workflows.',
    nodeTypes: ['start', 'ai', 'email', 'notification', 'end'],
    nodeTitles: ['New employee onboarded', 'Generate onboarding checklist', 'Send welcome packet', 'Notify team lead', 'Complete'],
  },
  {
    id: 'playwright',
    title: 'Playwright Test Failure Alert',
    description: 'Notify the team when Playwright test runs fail.',
    purpose: 'Automatically alert engineering on failed test runs.',
    useCase: 'DevOps incident notification for failed regression tests.',
    nodeTypes: ['start', 'http', 'condition', 'notification', 'end'],
    nodeTitles: ['Failure detected', 'Gather test logs', 'Evaluate severity', 'Send alert', 'Complete'],
  },
  {
    id: 'order',
    title: 'Order Processing Workflow',
    description: 'Automatically generates order summaries, sends customer confirmation emails and notifies warehouse teams after successful purchases.',
    purpose: 'Create a seamless order processing pipeline for e-commerce operations.',
    useCase: 'E-commerce order processing with customer confirmation and warehouse notification.',
    nodeTypes: ['start', 'ai', 'email', 'notification', 'end'],
    nodeTitles: ['Customer placed order', 'Generate order summary', 'Send order confirmation email', 'Notify warehouse team', 'Complete'],
  },
]

export const sampleWorkflows: Workflow[] = [
  {
    id: 'wf-1',
    name: 'Welcome Sequence',
    description: 'Onboarding flow for newly signed-up users.',
    purpose: 'Create a consistent onboarding experience for new customers.',
    useCase: 'Trigger welcome emails and AI-assisted content generation after signup.',
    lastExecutionStatus: 'Success',
    nodes: [
      { id: 'n1', type: 'start', title: 'Start', x: 80, y: 80, config: {} },
      { id: 'n2', type: 'ai', title: 'Draft welcome copy', x: 320, y: 80, config: {} },
      { id: 'n3', type: 'email', title: 'Send welcome email', x: 560, y: 80, config: {} },
      { id: 'n4', type: 'end', title: 'Finish', x: 800, y: 80, config: {} },
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n4' },
    ],
    createdAt: '2026-06-10',
    updatedAt: '2026-06-26',
    executions: 23,
    successfulRuns: 20,
    totalExecutionTimeMs: 13240,
  },
]
