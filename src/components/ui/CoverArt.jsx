import { useState } from 'react'
import { cn } from '../../utils/cn'
import { TONES } from '../../utils/tones'
import { LANGUAGE_GLYPHS } from '../../data/places'

/**
 * Cover / poster. Uses `image` when provided (and loadable); otherwise draws original
 * generated art — so the app works offline with zero external assets.
 * Each generated cover carries a faint character from the work's original script (한 · 日 · বা …)
 * so the source language reads at a glance.
 * All motifs draw with `currentColor`, set to the tone's "deep" shade.
 */
export const MOTIFS = [
  // sun + small moon
  <g key="0" fill="currentColor">
    <circle cx="140" cy="95" r="58" opacity=".55" />
    <circle cx="55" cy="190" r="26" opacity=".4" />
  </g>,
  // arch
  <g key="1" fill="currentColor">
    <path d="M35 300V150a65 65 0 0 1 130 0v150Z" opacity=".5" />
    <circle cx="100" cy="150" r="22" opacity=".55" />
  </g>,
  // stripes
  <g key="2" fill="currentColor" opacity=".5">
    <rect x="-10" y="40" width="220" height="22" rx="11" />
    <rect x="-10" y="84" width="220" height="22" rx="11" opacity=".7" />
    <rect x="-10" y="128" width="220" height="22" rx="11" opacity=".5" />
  </g>,
  // dots
  <g key="3" fill="currentColor" opacity=".5">
    {[0, 1, 2, 3].flatMap((r) =>
      [0, 1, 2, 3].map((c) => <circle key={`${r}${c}`} cx={40 + c * 40} cy={46 + r * 40} r={r % 2 ? 9 : 14} />),
    )}
  </g>,
  // waves
  <g key="4" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" opacity=".55">
    <path d="M-10 80q30-30 60 0t60 0 60 0 60 0" />
    <path d="M-10 130q30-30 60 0t60 0 60 0 60 0" opacity=".7" />
    <path d="M-10 180q30-30 60 0t60 0 60 0 60 0" opacity=".45" />
  </g>,
  // petals
  <g key="5" fill="currentColor" opacity=".5">
    <circle cx="100" cy="70" r="34" />
    <circle cx="136" cy="106" r="34" />
    <circle cx="100" cy="142" r="34" />
    <circle cx="64" cy="106" r="34" />
  </g>,
  // horizon
  <g key="6" fill="currentColor">
    <path d="M-10 170a110 110 0 0 1 220 0Z" opacity=".5" />
    <rect x="-10" y="182" width="220" height="10" rx="5" opacity=".4" />
    <rect x="30" y="204" width="140" height="10" rx="5" opacity=".3" />
  </g>,
  // windows
  <g key="7" fill="currentColor" opacity=".5">
    <rect x="30" y="30" width="62" height="86" rx="31" />
    <rect x="108" y="30" width="62" height="86" rx="31" opacity=".7" />
    <rect x="30" y="130" width="62" height="60" rx="14" opacity=".6" />
    <rect x="108" y="130" width="62" height="60" rx="14" opacity=".4" />
  </g>,
]

export default function CoverArt({
  title,
  creator,
  tone = 'blush',
  motif = 0,
  label,
  language,
  image,
  kind = 'poster',
  compact = false,
  ratio = 'aspect-[2/3]',
  className,
}) {
  const [broken, setBroken] = useState(false)
  const t = TONES[tone]
  const glyph = language && LANGUAGE_GLYPHS[language]
  const showImage = image && !broken

  return (
    <div
      role="img"
      aria-label={`${title}${creator ? ` by ${creator}` : ''}`}
      className={cn('relative w-full overflow-hidden', compact ? 'rounded-lg' : 'rounded-2xl', ratio, className)}
    >
      {showImage ? (
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <>
          <div className={cn('absolute inset-0 bg-gradient-to-br', t.grad)} aria-hidden />
          <svg
            viewBox="0 0 200 300"
            preserveAspectRatio="xMidYMid slice"
            className={cn('absolute inset-0 h-full w-full', t.deep)}
            aria-hidden
          >
            {MOTIFS[motif % MOTIFS.length]}
          </svg>
          {glyph && !compact && (
            <span
              aria-hidden
              className={cn(
                'pointer-events-none absolute right-2 top-12 select-none font-display text-[88px] font-medium leading-none opacity-40',
                t.deep,
              )}
            >
              {glyph}
            </span>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-paper/75 via-paper/10 to-transparent" aria-hidden />
          {kind === 'book' && (
            <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-cocoa/15 to-transparent" aria-hidden />
          )}
          <div className={cn('absolute inset-x-0 bottom-0', compact ? 'p-1.5' : 'p-4')}>
            <p
              className={cn(
                'font-display font-medium text-cocoa',
                compact ? 'line-clamp-3 text-[9px] leading-tight' : 'line-clamp-3 text-[17px] leading-[1.15]',
              )}
            >
              {title}
            </p>
            {creator && !compact && (
              <p className="mt-1.5 line-clamp-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
                {creator}
              </p>
            )}
          </div>
        </>
      )}
      {label && !compact && (
        <span className="absolute left-3 top-3 rounded-full bg-paper/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-soft">
          {label}
        </span>
      )}
    </div>
  )
}
