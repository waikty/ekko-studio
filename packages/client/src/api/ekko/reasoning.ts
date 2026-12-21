import { request } from '@/api/client'

/**
 * Ask the backend to translate reasoning text into zh-CN.
 *
 * Thinking is requested in Chinese by prompt; this endpoint is the fallback for
 * runs where the model still answers in English. It runs server-side, so no
 * browser model download and no manual paste step is involved.
 */
export async function translateReasoningText(text: string, signal?: AbortSignal): Promise<string> {
  const res = await request<{ translated?: string }>('/api/studio/reasoning/translate', {
    method: 'POST',
    body: JSON.stringify({ text }),
    signal,
  })
  const translated = (res?.translated || '').trim()
  if (!translated) throw new Error('Empty translation')
  return translated
}
