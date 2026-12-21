import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { translateReasoning } from '../packages/server/src/modules/studio/controllers/reasoning-translate'

function fakeCtx(body: Record<string, unknown>) {
  return { request: { body }, status: 200, body: undefined } as any
}

describe('POST /api/studio/reasoning/translate handler', () => {
  const realFetch = globalThis.fetch
  afterEach(() => { globalThis.fetch = realFetch; vi.restoreAllMocks() })
  beforeEach(() => { vi.restoreAllMocks() })

  it('rejects empty text', async () => {
    const ctx = fakeCtx({ text: '   ' })
    await translateReasoning(ctx)
    expect(ctx.status).toBe(400)
    expect(ctx.body).toEqual({ error: 'Text must contain 1–12000 characters' })
  })

  it('rejects text over the 12000 character cap', async () => {
    const ctx = fakeCtx({ text: 'a'.repeat(12001) })
    await translateReasoning(ctx)
    expect(ctx.status).toBe(400)
  })

  it('posts to Google gtx with zh-CN target and returns joined segments', async () => {
    const calls: any[] = []
    globalThis.fetch = (async (url: any, init: any) => {
      calls.push({ url: String(url), init })
      return {
        ok: true,
        json: async () => [[['第一段', 'First part', null], ['第二段', 'second part', null]]],
      } as any
    }) as any
    const ctx = fakeCtx({ text: 'First part second part' })
    await translateReasoning(ctx)
    expect(ctx.status).toBe(200)
    expect(ctx.body).toEqual({ translated: '第一段第二段' })
    expect(calls[0].url).toBe('https://translate.googleapis.com/translate_a/single')
    expect(calls[0].init.method).toBe('POST')
    const form = new URLSearchParams(calls[0].init.body)
    expect(form.get('client')).toBe('gtx')
    expect(form.get('sl')).toBe('auto')
    expect(form.get('tl')).toBe('zh-CN')
    expect(form.get('dt')).toBe('t')
    expect(form.get('q')).toBe('First part second part')
    expect(calls[0].init.signal).toBeInstanceOf(AbortSignal)
  })

  it('reports 502 when the upstream call fails', async () => {
    globalThis.fetch = (async () => ({ ok: false, status: 429, json: async () => ({}) } as any)) as any
    const ctx = fakeCtx({ text: 'some english reasoning text long enough to translate' })
    await translateReasoning(ctx)
    expect(ctx.status).toBe(502)
    expect(ctx.body).toEqual({ error: 'Google Translate returned 429' })
  })

  it('reports 502 on a malformed upstream payload', async () => {
    globalThis.fetch = (async () => ({ ok: true, json: async () => ({ nope: true }) } as any)) as any
    const ctx = fakeCtx({ text: 'some english reasoning text long enough to translate' })
    await translateReasoning(ctx)
    expect(ctx.status).toBe(502)
    expect(ctx.body).toEqual({ error: 'Invalid translation response' })
  })
})
