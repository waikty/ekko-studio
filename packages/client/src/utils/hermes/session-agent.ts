import type { SessionSummary } from '@/api/studio/sessions'
import type { Session } from '@/stores/hermes/chat'

type SessionAgentIdentity = { source?: string; agent?: string; codingAgentId?: string }

export function isHermesSession(session?: SessionAgentIdentity | null): boolean {
  if (!session || isBuiltinEkkoSession(session) || isExternalCodingAgentSession(session)) return false
  // Only an explicit Hermes runtime (or a CLI/API-source row) is Hermes. A row
  // with no agent field belongs to whatever source created it, so it must not be
  // silently promoted to Hermes and then disagree with the rest of the UI.
  const agent = (session.agent || '').trim().toLowerCase()
  if (agent) return agent === 'hermes'
  return session.source === 'cli' || session.source === 'api_server'
}

export function isBuiltinEkkoSession(session?: SessionAgentIdentity | null): boolean {
  return session?.source === 'builtin_agent' || ['ekko', 'ekko-agent', 'ekko_agent'].includes((session?.codingAgentId || session?.agent || '').trim().toLowerCase())
}

export function historySessionSource(session?: SessionAgentIdentity | null): string {
  // The grouping/source label is the identity the session was created with.
  // Rewriting cli/api_server/coding_agent to builtin_agent here made the same
  // session appear under one identity in the list and another in the header.
  return session?.source || ''
}

// Retain legacy local runtime fields when opening old/imported sessions.
// New native runs use builtin_agent and agent_id on the wire.
export function sessionAgentFields(summary: SessionSummary): Pick<Session, 'agent' | 'agentSessionId' | 'agentNativeSessionId' | 'codingAgentId' | 'codingAgentMode'> {
  const builtin = isBuiltinEkkoSession(summary)
  const ids: Record<string, Session['codingAgentId']> = {
    claude: 'claude-code', 'claude-code': 'claude-code', claude_code: 'claude-code',
    codex: 'codex', pi: 'pi', grok: 'grok', cursor: 'cursor',
    qwen: 'qwen',
    kimi: 'kimi',
    codebuddy: 'codebuddy',
    qoder: 'qoder',
    copilot: 'copilot',
    zcode: 'zcode',
    antigravity: 'antigravity', dsh: 'dsh', opencode: 'opencode',
  }
  const providerAgent = builtin || isExternalCodingAgentSession(summary)
  return {
    agent: summary.agent || undefined,
    agentSessionId: summary.agent_session_id || undefined,
    agentNativeSessionId: summary.agent_native_session_id || undefined,
    // A builtin row keeps 'ekko-agent' as its transport runtime, but an explicit
    // agent name still wins in the lookup so the header cannot disagree with
    // the list row (which renders the raw agent).
    codingAgentId: summary.agent?.startsWith('plugin:')
      ? summary.agent as `plugin:${string}/${string}`
      : ids[summary.agent || ''] || (builtin ? 'ekko-agent' : undefined),
    codingAgentMode: builtin ? 'scoped' : providerAgent
      ? (summary.agent_mode === 'global' || summary.agent_mode === 'scoped'
          ? summary.agent_mode : summary.provider === 'global' ? 'global' : 'scoped')
      : undefined,
  }
}

export function isExternalCodingAgentSession(session?: SessionAgentIdentity | null): boolean {
  if (!session || isBuiltinEkkoSession(session)) return false
  return session.source === 'coding_agent' || Boolean(session.codingAgentId) || !!session.agent?.startsWith('plugin:')
    || ['claude', 'claude-code', 'claude_code', 'codex', 'pi', 'grok', 'opencode', 'dsh', 'cursor', 'antigravity', 'qwen', 'kimi', 'codebuddy', 'qoder', 'copilot', 'zcode'].includes(session.agent || '')
}
