/**
 * Decides whether reasoning text still needs a Chinese translation.
 *
 * Thinking is requested in Chinese by prompt, so most of the time nothing needs
 * translating. Text counts as "English" only when it carries almost no Han
 * characters but a substantial amount of Latin prose. Fenced code and inline
 * code are dropped first so identifiers and snippets do not count as prose.
 */
export function looksEnglishReasoning(text: string): boolean {
  const prose = text.replace(/```[\s\S]*?```|`[^`]*`/g, ' ').trim()
  if (prose.length < 40) return false
  const han = (prose.match(/\p{Script=Han}/gu) || []).length
  const latin = (prose.match(/\p{Script=Latin}/gu) || []).length
  return han < 5 && latin >= 30
}
