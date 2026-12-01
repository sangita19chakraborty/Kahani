/**
 * Pastel tone map. Class names are written out in full so Tailwind can detect them.
 * Use <tone>.bg for surfaces, .deep for motif/icon colour, .border for outlines,
 * .grad for soft two-tone cover backgrounds.
 */
export const TONES = {
  blush: { bg: 'bg-blush', deep: 'text-blush-deep', border: 'border-blush-deep', dot: 'bg-blush-deep', grad: 'from-blush to-blush-deep/60' },
  lavender: { bg: 'bg-lavender', deep: 'text-lavender-deep', border: 'border-lavender-deep', dot: 'bg-lavender-deep', grad: 'from-lavender to-lavender-deep/60' },
  sage: { bg: 'bg-sage', deep: 'text-sage-deep', border: 'border-sage-deep', dot: 'bg-sage-deep', grad: 'from-sage to-sage-deep/60' },
  peach: { bg: 'bg-peach', deep: 'text-peach-deep', border: 'border-peach-deep', dot: 'bg-peach-deep', grad: 'from-peach to-peach-deep/60' },
  butter: { bg: 'bg-butter', deep: 'text-butter-deep', border: 'border-butter-deep', dot: 'bg-butter-deep', grad: 'from-butter to-butter-deep/60' },
}

export const TONE_ORDER = ['blush', 'lavender', 'sage', 'peach', 'butter']

/** Stable numeric hash for deterministic variety (tones, cover motifs…). */
export const hashOf = (seed = '') => {
  let h = 0
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}

/** Deterministic tone for anything without one (avatars, clubs…). */
export const toneFor = (seed = '') => TONE_ORDER[hashOf(seed) % TONE_ORDER.length]
