import { Link } from 'react-router-dom'

/** Brand mark + wordmark. "Kahani" means "story" in Hindi and Bengali. */
export default function Logo({ className }) {
  return (
    <Link to="/" aria-label="Kahani — home" className={`group inline-flex items-center gap-2.5 ${className ?? ''}`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-6" aria-hidden>
        <rect width="64" height="64" rx="18" fill="#F2DCE1" />
        <path
          d="M32 20c-5-3-12-3-17-1v26c5-2 12-2 17 1 5-3 12-3 17-1V19c-5-2-12-2-17 1Z"
          fill="#FAF8F2"
          stroke="#51463F"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M32 20v26" stroke="#51463F" strokeWidth="3" />
        <circle cx="46" cy="14" r="4" fill="#F7EDC9" stroke="#51463F" strokeWidth="2" />
      </svg>
      <span className="font-display text-[26px] font-medium leading-none tracking-tight text-cocoa">Kahani</span>
    </Link>
  )
}
