import { useEffect, useState } from 'react'
import { detectLanguage } from '../../utils/language'

/**
 * Auto-detects the language of `text` as it's typed (debounced) until the writer picks one manually.
 * Returns props for <LanguageSelect/>: { lang, detected, manual, onChange, onAuto, reset }.
 */
export function useLanguageDetect(text, initial = 'English') {
  const [lang, setLang] = useState(initial)
  const [manual, setManual] = useState(false)
  const [detected, setDetected] = useState(null)
  useEffect(() => {
    const t = setTimeout(() => {
      const d = detectLanguage(text)
      setDetected(d)
      if (d && !manual) setLang(d.language)
    }, 300)
    return () => clearTimeout(t)
  }, [text, manual])
  return {
    lang,
    detected,
    manual,
    onChange: (v) => {
      setManual(true)
      setLang(v)
    },
    onAuto: () => {
      setManual(false)
      if (detected) setLang(detected.language)
    },
    reset: () => {
      setManual(false)
      setLang(initial)
      setDetected(null)
    },
  }
}
