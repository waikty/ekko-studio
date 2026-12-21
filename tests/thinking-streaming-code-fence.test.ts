import { describe, expect, it } from 'vitest'
import { parseThinking } from '../packages/client/src/utils/thinking-parser'

describe('thinking tags in streaming Markdown', () => {
  it('keeps a thinking tag inside an unfinished code fence in the answer', () => {
    const content = '示例：\n```xml\n<think>不是思考内容'
    const parsed = parseThinking(content, { streaming: true })
    expect(parsed.body).toBe(content)
    expect(parsed.hasThinking).toBe(false)
  })

  it('preserves Markdown and extracts a real unclosed thinking block', () => {
    const markdown = '# 计划\n\n- 检查\n\n```ts\nconst n = 1\n```'
    const parsed = parseThinking(`<think>${markdown}`, { streaming: true })
    expect(parsed.pending).toBe(markdown)
    expect(parsed.body).toBe('')
  })

  it('extracts thinking after a completed fenced code example', () => {
    const code = '```xml\n<think>example</think>\n```'
    const parsed = parseThinking(`${code}\n<think>真实思考</think>\n正文`, { streaming: false })
    expect(parsed.segments).toEqual(['真实思考'])
    expect(parsed.body).toBe(`${code}\n\n正文`)
  })
})
