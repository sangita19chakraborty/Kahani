import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Check } from 'lucide-react'

const ToastContext = createContext(() => {})

/** Lightweight toast: `const toast = useToast(); toast('Saved')`. Auto-dismisses after 3s. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const toast = useCallback((message) => {
    const id = ++nextId.current
    setToasts((t) => [...t.slice(-2), { id, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3000)
  }, [])

  const value = useMemo(() => toast, [toast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-8"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex animate-fade-in items-center gap-2 rounded-full bg-cocoa px-5 py-3 text-sm font-medium text-ivory shadow-lift"
          >
            <Check size={15} aria-hidden /> {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
