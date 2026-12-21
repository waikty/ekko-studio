import { describe, expect, it } from 'vitest'
import { looksEnglishReasoning } from '../packages/client/src/utils/thinking-translation'

describe('thinking translation fallback predicate', () => {
  it('leaves Chinese thinking alone', () => {
    const chinese = '用户要改聊天区折叠。先看组件里折叠状态是谁持有的，再决定改哪里。工具卡和思考块必须各自维护展开状态，不能互相覆盖，思考也不能嵌进工具卡。'
    expect(looksEnglishReasoning(chinese)).toBe(false)
  })

  it('asks for a translation when the model still reasons in English', () => {
    const english = 'The user wants the folding states separated. Read the component that owns the expand state before editing anything.'
    expect(looksEnglishReasoning(english)).toBe(true)
  })

  it('ignores short fragments that are cheaper to read than to translate', () => {
    expect(looksEnglishReasoning('Now check.')).toBe(false)
    expect(looksEnglishReasoning('   ')).toBe(false)
  })

  it('does not treat code alone as English prose', () => {
    const codeOnly = '```ts\nexport function groupCompletedToolsByRun(messages) { return messages }\n```\n`a` `b`'
    expect(looksEnglishReasoning(codeOnly)).toBe(false)
  })

  it('still translates English prose that wraps a code block', () => {
    const mixed = '```ts\nconst a = 1\n```\nThe grouping walk needs to stay contiguous so an intervening message splits the card.'
    expect(looksEnglishReasoning(mixed)).toBe(true)
  })
})
