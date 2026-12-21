import { describe, expect, it } from 'vitest'
import { groupCompletedToolsByRun } from '../../packages/client/src/components/hermes/chat/tool-run-grouping'
import type { Message } from '../../packages/client/src/stores/hermes/chat'

const msg = (id: string, role: Message['role'], content = '', extra: Partial<Message> = {}): Message => ({ id, role, content, timestamp: 1, runMarker: 'run-1', ...extra })

describe('tool run grouping', () => {
  it('groups already-completed tools while the run is still active', () => {
    const messages = [msg('user', 'user', 'question'), msg('tool', 'tool', '', { toolName: 'search', toolStatus: 'done' })]
    const rows = groupCompletedToolsByRun(messages, null, true)
    expect(rows.map(row => row.id)).toEqual(['user', 'tool-run:run-1:tool'])
    expect(rows[1].systemType).toBe('tool-run')
    expect(rows[1].toolMessages).toEqual([messages[1]])
  })
  it('aggregates consecutive completed tools of one run into a single card', () => {
    const tools = [msg('a', 'tool', '', { toolStatus: 'done' }), msg('b', 'tool', '', { toolStatus: 'done' }), msg('c', 'tool', '', { toolStatus: 'done' })]
    const rows = groupCompletedToolsByRun(tools)
    expect(rows).toHaveLength(1)
    expect(rows[0].toolMessages).toEqual(tools)
    expect(rows[0].toolRunId).toBe('run-1')
  })
  it('groups the completed prefix of a run that is still streaming its last tool', () => {
    const rows = groupCompletedToolsByRun([
      msg('a', 'tool', '', { toolStatus: 'done' }),
      msg('b', 'tool', '', { toolStatus: 'done' }),
      msg('c', 'tool', '', { toolStatus: 'running' }),
    ])
    expect(rows.map(row => row.toolMessages || row.id)).toEqual([[
      expect.objectContaining({ id: 'a' }), expect.objectContaining({ id: 'b' }),
    ], 'c'])
  })
  it('does not move tools across an intervening message', () => {
    const a = msg('a', 'tool', '', { toolStatus: 'done' })
    const middle = msg('middle', 'assistant', 'working', { finishReason: 'tool_calls' })
    const b = msg('b', 'tool', '', { toolStatus: 'done' })
    const rows = groupCompletedToolsByRun([a, middle, b])
    expect(rows.map(row => row.toolMessages || row)).toEqual([[a], middle, [b]])
    expect(new Set(rows.map(row => row.id)).size).toBe(rows.length)
  })
  it('does not merge tools from different runs', () => {
    const a = msg('a', 'tool', '', { toolStatus: 'done' })
    const b = msg('b', 'tool', '', { toolStatus: 'done', runMarker: 'run-2' })
    expect(groupCompletedToolsByRun([a, b]).map(row => row.toolRunId)).toEqual(['run-1', 'run-2'])
  })
  it('does not hide failed or streaming tools', () => {
    const messages = [msg('failed', 'tool', '', { toolStatus: 'error' }), msg('stream', 'tool', '', { toolStatus: 'done', isStreaming: true })]
    expect(groupCompletedToolsByRun(messages)).toEqual(messages)
  })
  it('keeps the tool rows inside failed and incomplete answers', () => {
    for (const finishReason of ['error', 'interrupted', null, undefined]) {
      const messages = [msg('tool', 'tool', '', { toolStatus: 'done' }), msg('answer', 'assistant', 'partial', { finishReason })]
      const rows = groupCompletedToolsByRun(messages)
      expect(rows.map(row => row.toolMessages || row)).toEqual([[messages[0]], messages[1]])
    }
  })
  it('keeps a focused tool visible while earlier completed tools still group', () => {
    const messages = [msg('a', 'tool', '', { toolStatus: 'done' }), msg('b', 'tool', '', { toolStatus: 'done' }), msg('answer', 'assistant', 'answer', { finishReason: 'stop' })]
    const rows = groupCompletedToolsByRun(messages, 'b')
    expect(rows.map(row => row.toolMessages || row)).toEqual([[messages[0]], messages[1], messages[2]])
  })
  it('keeps every grouped row id unique across spans of one run', () => {
    const rows = groupCompletedToolsByRun([
      msg('a', 'tool', '', { toolStatus: 'done' }),
      msg('middle', 'assistant', 'again', { finishReason: 'tool_calls' }),
      msg('b', 'tool', '', { toolStatus: 'done' }),
    ])
    const grouped = rows.filter(row => row.systemType === 'tool-run')
    expect(grouped).toHaveLength(2)
    expect(new Set(grouped.map(row => row.id)).size).toBe(2)
  })
  it('leaves tools without a run marker flat', () => {
    const messages = [msg('a', 'tool', '', { toolStatus: 'done', runMarker: null }), msg('b', 'tool', '', { toolStatus: 'done', runMarker: null })]
    expect(groupCompletedToolsByRun(messages)).toEqual(messages)
  })
})
