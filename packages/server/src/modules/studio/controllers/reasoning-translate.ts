import type { Context } from 'koa'

const MAX_TEXT = 12_000
const ENDPOINT = 'https://translate.googleapis.com/translate_a/single'
const TIMEOUT_MS = 15_000

/**
 * Server-side zh-CN translation for model reasoning text.
 *
 * Thinking is requested in Chinese by prompt; this endpoint is the fallback for
 * the cases where the model still answers in English. It runs on the server so
 * no browser-side model download or manual paste step is needed.
 */
export async function translateReasoning(ctx: Context) {
  const body = (ctx.request.body || {}) as Record<string, unknown>
  const text = typeof body.text === 'string' ? body.text.trim() : ''
  if (!text || text.length > MAX_TEXT) {
    ctx.status = 400
    ctx.body = { error: 'Text must contain 1–12000 characters' }
    return
  }
  try {
    const form = new URLSearchParams({ client: 'gtx', sl: 'auto', tl: 'zh-CN', dt: 't', q: text })
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) throw new Error(`Google Translate returned ${res.status}`)
    const data = await res.json()
    if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('Invalid translation response')
    const translated = (data[0] as unknown[])
      .filter(segment => Array.isArray(segment) && typeof segment[0] === 'string')
      .map(segment => (segment as string[])[0])
      .join('')
      .trim()
    if (!translated) throw new Error('Empty translation')
    ctx.body = { translated }
  } catch (err) {
    ctx.status = 502
    ctx.body = { error: err instanceof Error ? err.message : 'Translation failed' }
  }
}
