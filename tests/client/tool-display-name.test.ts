import { describe, expect, it } from 'vitest'
import { normalizeToolName, toolDisplayAlias, toolDisplayName } from '../../packages/client/src/utils/tool-display-name'

describe('tool display name', () => {
  it('translates known tools for Chinese locales', () => {
    expect(toolDisplayName('terminal_exec', 'zh')).toBe('执行终端命令')
    expect(toolDisplayName('update_plan', 'zh-CN')).toBe('更新任务计划')
    expect(toolDisplayName('memory_search', 'zh_CN')).toBe('搜索记忆')
  })

  it('uses traditional labels for zh-TW', () => {
    expect(toolDisplayName('terminal_exec', 'zh-TW')).toBe('執行終端命令')
  })

  it('leaves the raw name untouched in English', () => {
    expect(toolDisplayName('terminal_exec', 'en')).toBe('terminal_exec')
    expect(toolDisplayName('terminal_exec', undefined)).toBe('terminal_exec')
  })

  it('strips MCP server prefixes before lookup', () => {
    expect(normalizeToolName('mcp__ekko_studio_api__ekko_studio_api_request')).toBe('ekko_studio_api_request')
    expect(normalizeToolName('ekko-studio-interaction_ekko_studio_update_plan')).toBe('ekko_studio_update_plan')
    expect(toolDisplayName('mcp__hoptodesk__run_command', 'zh')).toBe('运行命令')
    expect(toolDisplayName('ekko-studio-interaction_ekko_studio_list_session_tasks', 'zh')).toBe('读取会话任务')
  })

  it('falls back to the raw name for unknown tools instead of guessing', () => {
    expect(toolDisplayName('some_unknown_tool', 'zh')).toBe('some_unknown_tool')
    expect(toolDisplayName('', 'zh')).toBe('')
    expect(toolDisplayName(null, 'zh')).toBe('')
  })

  it('keeps the real identifier reachable through the alias helper', () => {
    expect(toolDisplayAlias('terminal_exec', 'zh')).toBe('执行终端命令')
    expect(toolDisplayAlias('some_unknown_tool', 'zh')).toBe('')
    expect(toolDisplayAlias('terminal_exec', 'en')).toBe('')
  })
})
