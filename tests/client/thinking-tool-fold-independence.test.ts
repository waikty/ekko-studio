import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const source = readFileSync(
  resolve(__dirname, '../../packages/client/src/components/hermes/chat/MessageItem.vue'),
  'utf-8',
)

/** Returns the `<div class="tool-details" …>…</div>` block, braces balanced. */
function toolDetailsBlock(): string {
  const start = source.indexOf('class="tool-details"')
  expect(start).toBeGreaterThan(-1)
  const open = source.lastIndexOf('<div', start)
  let depth = 0
  let i = open
  while (i < source.length) {
    if (source.startsWith('<div', i)) { depth++; i += 4; continue }
    if (source.startsWith('</div>', i)) {
      depth--
      i += 6
      if (depth === 0) return source.slice(open, i)
      continue
    }
    i++
  }
  throw new Error('unbalanced tool-details block')
}

describe('thinking and tool folds are independent', () => {
  it('never renders reasoning inside the tool call card', () => {
    const block = toolDetailsBlock()
    expect(block).not.toContain('message.reasoning')
    expect(block).not.toContain('thinkingLabel')
    expect(block).not.toContain('MarkdownRenderer')
  })

  it('does not count reasoning as tool detail, so a think-only tool has no drawer', () => {
    const start = source.indexOf('const hasToolDetails')
    expect(start).toBeGreaterThan(-1)
    const block = source.slice(start, source.indexOf(')', source.indexOf('props.message', start)) + 1)
    expect(block).not.toContain('reasoning')
    expect(block).toContain('toolArgsPayload')
    expect(block).toContain('toolResultPayload')
  })

  it('keeps a separate expand state for each fold', () => {
    expect(source).toContain('const toolExpanded = ref(false)')
    expect(source).toContain('const thinkingOverride = ref<boolean | null>(null)')
  })

  it('does not let one toggle write the other fold state', () => {
    const toggleStart = source.indexOf('function toggleThinking()')
    expect(toggleStart).toBeGreaterThan(-1)
    const toggleBody = source.slice(toggleStart, source.indexOf('}', toggleStart) + 1)
    expect(toggleBody).toContain('thinkingOverride')
    expect(toggleBody).not.toContain('toolExpanded')

    const lineStart = source.indexOf('function handleToolLineClick()')
    expect(lineStart).toBeGreaterThan(-1)
    const lineBody = source.slice(lineStart, source.indexOf('\n}', lineStart))
    expect(lineBody).toContain('toolExpanded')
    expect(lineBody).not.toContain('thinkingOverride')
  })
})
