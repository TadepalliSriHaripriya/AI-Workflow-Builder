export function generateWorkflowFromPrompt(prompt: string) {
  const normalized = prompt.toLowerCase()
  const nodes = [] as string[]

  if (normalized.includes('signup') || normalized.includes('user')) {
    nodes.push('Start Trigger', 'AI Prompt', 'Send Email', 'End Node')
  } else if (normalized.includes('alert') || normalized.includes('monitor')) {
    nodes.push('Start Trigger', 'HTTP Request', 'Condition', 'Notification', 'End Node')
  } else {
    nodes.push('Start Trigger', 'AI Prompt', 'Delay', 'End Node')
  }

  return {
    suggestedNodes: nodes,
    explanation: `The prompt was interpreted as an automation request that should begin with a trigger, branch through AI assistance when needed, and end in a clear action.`,
  }
}

export function suggestNextNodes(currentNodeType: string) {
  const suggestions: Record<string, string[]> = {
    start: ['HTTP Request', 'AI Prompt', 'Delay'],
    ai: ['Condition', 'Send Email', 'Database Query'],
    condition: ['Notification', 'Delay', 'End Node'],
    email: ['Delay', 'End Node'],
  }

  return suggestions[currentNodeType] ?? ['End Node']
}
