import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useWorkflowStore } from './workflowStore'

describe('useWorkflowStore', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('persists workflows to local storage', () => {
    const { result } = renderHook(() => useWorkflowStore())

    act(() => {
      result.current.createWorkflow()
    })

    expect(localStorage.getItem('flowpilot-workflows')).toContain('Untitled Workflow')
  })
})
