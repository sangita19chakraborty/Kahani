import { useState } from 'react'
import { MOTIFS } from '../ui/CoverArt'
import { LANGUAGE_GLYPHS } from '../../data/places'
import { TONES } from '../../utils/tones'
import { cn } from '../../utils/cn'

/**
 * A club's cover: the uploaded image if there is one, otherwise original generated art —
 * pastel gradient, a motif, and a big faint character from the club's language (한 · 日 · বা …).
 */
export default function ClubCover({ club, ratio = 'aspect-[16/7]', glyphSize = 'text-7xl', className }) {
  const [broken, setBroken] = useState(false)
  const t = TONES[club.tone] ?? TONES.lavender
  const glyph = LANGUAGE_GLYPHS[club.language] ?? '文A'
  return (
    <div className={cn('relative w-full overflow-hidden', ratio, className)} role="img" aria-label={`${club.name} cover`}>
      {club.cover && !broken ? (
        <img src={club.cover} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <>
          <div className={cn('absolute inset-0 bg-gradient-to-br', t.grad)} aria-hidden />
          <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMid slice" className={cn('absolute inset-0 h-full w-full', t.deep)} aria-hidden>
            {MOTIFS[(club.motif ?? 0) % MOTIFS.length]}
          </svg>
          <span aria-hidden className={cn('pointer-events-none absolute -bottom-3 right-5 select-none font-display font-medium leading-none opacity-40', glyphSize, t.deep)}>
            {glyph}
          </span>
        </>
      )}
    </div>
  )
}
