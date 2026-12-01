/**
 * Languages a review can be written in / translated to. `id` is the English name — the same
 * string catalogue items use for `language` — so everything lines up.
 */
export const REVIEW_LANGUAGES = [
  { id: 'English', code: 'en', native: 'English' },
  { id: 'Korean', code: 'ko', native: '한국어' },
  { id: 'Japanese', code: 'ja', native: '日本語' },
  { id: 'Mandarin', code: 'zh', native: '中文' },
  { id: 'Hindi', code: 'hi', native: 'हिन्दी' },
  { id: 'Bengali', code: 'bn', native: 'বাংলা' },
  { id: 'Thai', code: 'th', native: 'ไทย' },
  { id: 'Spanish', code: 'es', native: 'Español' },
  { id: 'French', code: 'fr', native: 'Français' },
]

export const LANGUAGE_BY_ID = Object.fromEntries(REVIEW_LANGUAGES.map((l) => [l.id, l]))
/** BCP-47 tag for the `lang` attribute (helps screen readers and font selection). */
export const langCode = (name) => LANGUAGE_BY_ID[name]?.code ?? 'en'
export const langLabel = (name) => {
  const l = LANGUAGE_BY_ID[name]
  return l && l.id !== l.native ? `${l.id} · ${l.native}` : name
}

const SCRIPTS = [
  ['Korean', /[ᄀ-ᇿ㄰-㆏가-힯]/g],
  ['Kana', /[぀-ヿ]/g],
  ['Han', /[㐀-䶿一-鿿]/g],
  ['Hindi', /[ऀ-ॿ]/g],
  ['Bengali', /[ঀ-৿]/g],
  ['Thai', /[฀-๿]/g],
  ['Latin', /[A-Za-zÀ-ɏ]/g],
]

const STOPWORDS = {
  English: 'the and is was of to a in it that i with for this but her his they are not very have has you my so on as at be one'.split(' '),
  Spanish: 'el la de que y en un una los las por con es se no pero como muy lo del al más su para me mi esto'.split(' '),
  French: 'le la les de des et un une est que pas pour dans qui je il elle très mais au du ce sur avec ne se mon'.split(' '),
}

/**
 * Best-effort, on-device language detection for what the reviewer is typing.
 * Non-Latin scripts are reliable; Latin-script text is guessed from common words, so it is
 * reported with `confidence: 'low'` when the sample is short. Returns null for tiny samples.
 * (A production build could call a detection API instead — same return shape.)
 */
export function detectLanguage(text = '') {
  const counts = Object.fromEntries(SCRIPTS.map(([name, re]) => [name, (text.match(re) ?? []).length]))
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  if (total < 6) return null

  if (counts.Kana > 0 && counts.Kana + counts.Han > total * 0.4) return { language: 'Japanese', confidence: 'high' }
  const [top, n] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  if (top !== 'Latin') {
    const language = top === 'Han' ? 'Mandarin' : top
    return { language, confidence: n / total > 0.5 ? 'high' : 'low' }
  }

  const words = text.toLowerCase().match(/[a-zàâçéèêëîïôûùüÿñáíóúü]+/g) ?? []
  const score = { English: 0, Spanish: 0, French: 0 }
  for (const w of words) for (const [lang, list] of Object.entries(STOPWORDS)) if (list.includes(w)) score[lang] += 1
  if (/[ñ¿¡]/i.test(text)) score.Spanish += 3
  if (/[çêèàùâîôû]/i.test(text)) score.French += 2
  const [best, hits] = Object.entries(score).sort((a, b) => b[1] - a[1])[0]
  if (hits < 2) return { language: 'English', confidence: 'low' }
  const runnerUp = Object.values(score).sort((a, b) => b - a)[1]
  return { language: best, confidence: hits >= 4 && hits > runnerUp * 1.5 ? 'high' : 'low' }
}
