// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { chatSessionAgentAvatar } from '../../packages/client/src/utils/chat-agent-avatar'
import { sessionAgentFields, historySessionSource } from '../../packages/client/src/utils/hermes/session-agent'

// One session must render one identity. The list renders the raw row (agent),
// the chat header renders the store session built by sessionAgentFields
// (codingAgentId first). These shapes used to disagree.
const rows = [
  { id: 'a', profile: 'default', source: 'builtin_agent', agent: 'ekko-agent', agent_mode: 'scoped', title: 'builtin ekko' },
  { id: 'b', profile: 'default', source: 'cli', agent: 'hermes', agent_mode: '', title: 'cli hermes' },
  { id: 'c', profile: 'default', source: 'builtin_agent', agent: 'hermes', agent_mode: 'scoped', title: 'legacy builtin+hermes' },
  { id: 'd', profile: 'default', source: 'cli', agent: '', agent_mode: '', title: 'cli without agent' },
  { id: 'e', profile: 'default', source: 'builtin_agent', agent: '', agent_mode: 'scoped', title: 'builtin without agent' },
  { id: 'f', profile: 'default', source: 'coding_agent', agent: 'codex', agent_mode: 'global', title: 'codex' },
] as any[]

function headerProjection(row: any) {
  return { ...row, ...sessionAgentFields(row), source: historySessionSource(row) || undefined }
}

describe('session identity is identical in the list and the chat header', () => {
  it.each(rows.map(row => [row.title, row] as const))('%s', (_title, row) => {
    const list = chatSessionAgentAvatar(row)
    const header = chatSessionAgentAvatar(headerProjection(row))
    expect(header.label).toBe(list.label)
    expect(header.src).toBe(list.src)
  })

  it('keeps ekko-agent as the builtin transport runtime', () => {
    const builtin = rows[0]
    expect(sessionAgentFields(builtin).codingAgentId).toBe('ekko-agent')
    expect(sessionAgentFields(rows[4]).codingAgentId).toBe('ekko-agent')
  })

  it('does not invent a coding agent for a hermes session', () => {
    expect(sessionAgentFields(rows[1]).codingAgentId).toBeUndefined()
    expect(chatSessionAgentAvatar(rows[1]).label).toBe('Hermes')
  })

  it('renders a builtin row that names hermes as Hermes on both sides', () => {
    expect(chatSessionAgentAvatar(rows[2]).label).toBe('Hermes')
    expect(chatSessionAgentAvatar(headerProjection(rows[2])).label).toBe('Hermes')
  })
})
