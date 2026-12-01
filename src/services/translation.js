/**
 * TRANSLATION SERVICE — the single integration point for review translation.
 *
 * ⚠ No real translation API is connected. In the default "demo" mode the app only shows
 * PRE-WRITTEN SAMPLE translations that ship with the sample reviews (`entry.translations`).
 * The UI says so wherever a translation is displayed ("Sample translation"), and for any
 * review/language pair without a sample it reports that none is available.
 *
 * To connect a real service (DeepL, Google Cloud Translation, an LLM endpoint, your own API…):
 *
 *   import { registerTranslationProvider } from './services/translation'
 *   registerTranslationProvider({
 *     name: 'My translator',
 *     async translate({ fields, from, to }) {
 *       // fields: { reviewTitle, body, quote }  — strings (quote may be '')
 *       // from / to: English language names, e.g. 'Korean', 'English'
 *       const res = await fetch('/api/translate', { method: 'POST', body: JSON.stringify({ fields, from, to }) })
 *       return res.json()                         // → { reviewTitle, body, quote }
 *     },
 *   })
 *
 * Call that once at startup (e.g. in main.jsx). The UI switches its wording from
 * "Sample translation" to "Machine translation by <name>" automatically.
 */

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export class TranslationUnavailable extends Error {
  constructor(message) {
    super(message)
    this.name = 'TranslationUnavailable'
  }
}

/** Demo provider: looks up translations that were written by hand alongside the sample reviews. */
const demoProvider = {
  name: 'Sample translations',
  demo: true,
  async translate({ entry, to }) {
    await wait(450) // feel like a request, so loading states are exercised
    const hit = entry?.translations?.[to]
    if (!hit) throw new TranslationUnavailable(`No sample translation to ${to} for this review.`)
    return hit
  },
}

let provider = demoProvider

export function registerTranslationProvider(next) {
  provider = next ?? demoProvider
}

export const translationInfo = () => ({ name: provider.name, demo: Boolean(provider.demo) })

/** Languages for which this exact review has a ready translation (demo mode only). */
export const availableTranslations = (entry) =>
  provider.demo ? Object.keys(entry?.translations ?? {}) : null

/**
 * @param {object} entry  journal entry (original text in entry.reviewTitle / body / quote)
 * @param {string} to     target language name, e.g. 'English'
 * @returns {Promise<{reviewTitle:string, body:string, quote:string}>}
 */
export async function translateReview(entry, to) {
  const from = entry.reviewLanguage
  const fields = { reviewTitle: entry.reviewTitle ?? '', body: entry.body ?? '', quote: entry.quote ?? '' }
  const out = await provider.translate({ entry, fields, from, to })
  return { reviewTitle: out.reviewTitle ?? '', body: out.body ?? '', quote: out.quote ?? '' }
}
