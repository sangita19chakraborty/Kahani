import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Filters + view + tab live in the URL (?cat=…&city=…&view=map) so a filtered page can be shared. */
export function useEventFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => ({
    q: params.get('q') ?? '',
    cats: (params.get('cat') ?? '').split(',').filter(Boolean),
    country: params.get('country') ?? 'all',
    city: params.get('city') ?? 'all',
    price: params.get('price') ?? 'all',
    date: params.get('date') ?? 'any',
    dist: params.get('dist') ?? 'any',
  }), [params])
  const view = params.get('view') === 'map' ? 'map' : 'list'
  const tab = ['saved', 'going'].includes(params.get('tab')) ? params.get('tab') : 'discover'

  const patch = useCallback((changes) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      Object.entries(changes).forEach(([k, v]) => {
        const empty = v == null || v === '' || v === 'all' || v === 'any' || (Array.isArray(v) && !v.length) || (k === 'view' && v === 'list') || (k === 'tab' && v === 'discover')
        if (empty) next.delete(k)
        else next.set(k, Array.isArray(v) ? v.join(',') : v)
      })
      return next
    }, { replace: true })
  }, [setParams])

  const set = useCallback((key, value) => patch({ [key === 'cats' ? 'cat' : key]: value }), [patch])
  const clear = useCallback(() => patch({ q: '', cat: '', country: '', city: '', price: '', date: '', dist: '' }), [patch])
  const active = filters.q || filters.cats.length || filters.country !== 'all' || filters.city !== 'all' || filters.price !== 'all' || filters.date !== 'any' || filters.dist !== 'any'
  return { filters, view, tab, set, setView: (v) => patch({ view: v }), setTab: (t) => patch({ tab: t }), clear, active: Boolean(active) }
}
