import type { Message } from '@/stores/hermes/chat'

export function groupCompletedToolsByRun(messages: Message[], ungroupedMessageId?: string | null, _active = false): Message[] {
  const grouped: Message[] = []
  for (let start = 0; start < messages.length;) {
    const first = messages[start]
    const runId = first.runMarker?.trim()
    if (
      first.id === ungroupedMessageId
      || first.role !== 'tool'
      || first.toolStatus !== 'done'
      || first.isStreaming
      || !runId
    ) {
      grouped.push(first)
      start++
      continue
    }
    let end = start
    const tools: Message[] = []
    while (end < messages.length) {
      const item = messages[end]
      if (
        item.id === ungroupedMessageId
        || item.role !== 'tool'
        || item.toolStatus !== 'done'
        || item.isStreaming
        || item.runMarker?.trim() !== runId
      ) {
        break
      }
      tools.push(item)
      end++
    }
    if (tools.length === 0) {
      grouped.push(first)
      start++
      continue
    }
    grouped.push({
      id: `tool-run:${runId}:${first.id}`,
      role: 'system',
      content: '',
      timestamp: first.timestamp,
      systemType: 'tool-run',
      runMarker: runId,
      toolRunId: runId,
      toolMessages: tools,
    })
    start = end
  }
  return grouped
}
