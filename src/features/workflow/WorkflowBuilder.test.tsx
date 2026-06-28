import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { WorkflowBuilder } from './WorkflowBuilder'
import type { Workflow } from './types'

const workflow: Workflow = {
  id: 'wf-test',
  name: 'Test workflow',
  description: 'Sample',
  nodes: [{ id: 'node-1', type: 'start', title: 'Start', x: 80, y: 80, config: {} }],
  edges: [],
  createdAt: '2026-06-28',
  updatedAt: '2026-06-28',
}

describe('WorkflowBuilder', () => {
  it('renders the node palette and configuration panel', () => {
    render(<WorkflowBuilder workflow={workflow} onSave={() => undefined} onAddNode={() => undefined} onAddEdge={() => undefined} onUpdateNode={() => undefined} />)

    expect(screen.getByRole('heading', { name: /node palette/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /configuration/i })).toBeInTheDocument()
  })

  it('allows adding a node from the palette', async () => {
    const user = userEvent.setup()
    const onAddNode = vi.fn()

    render(<WorkflowBuilder workflow={workflow} onSave={() => undefined} onAddNode={onAddNode} onAddEdge={() => undefined} onUpdateNode={() => undefined} />)

    await user.click(screen.getByRole('button', { name: /http request/i }))

    expect(onAddNode).toHaveBeenCalledTimes(1)
  })
})
