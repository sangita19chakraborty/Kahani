import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MAP_CONFIG } from '../../config/map'
import { CATEGORY_BY_ID, TONE_HEX } from '../../data/eventCategories'

const pin = (ev, active) => {
  const color = TONE_HEX[CATEGORY_BY_ID[ev.category].tone]
  const size = active ? 40 : 32
  return L.divIcon({
    className: 'kahani-pin',
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 6],
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2px solid #4A3B38;box-shadow:0 4px 10px rgba(74,59,56,.25);${active ? 'background:#4A3B38;' : ''}"><span style="display:block;width:10px;height:10px;margin:${size / 2 - 7}px;border-radius:50%;background:${active ? color : '#FFFDF9'};border:2px solid #4A3B38"></span></span>`,
  })
}

/**
 * Leaflet + OpenStreetMap map of events. Markers are small pastel pins coloured by category.
 * Props: events, selectedId, onSelect(id), origin ({lat,lng} | null), single (detail page: one fixed marker).
 * Tiles come from MAP_CONFIG (config/map.js) — swap the URL there to use another provider.
 */
export default function EventMap({ events, selectedId, onSelect, origin, single = false, className }) {
  const el = useRef(null)
  const map = useRef(null)
  const layer = useRef(null)
  const markers = useRef({})
  const select = useRef(onSelect)
  select.current = onSelect

  useEffect(() => {
    const m = L.map(el.current, { zoomControl: true, scrollWheelZoom: !single, attributionControl: true }).setView([20, 10], 2)
    L.tileLayer(MAP_CONFIG.tileUrl, { attribution: MAP_CONFIG.attribution, maxZoom: MAP_CONFIG.maxZoom }).addTo(m)
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    return () => { m.remove(); map.current = null }
  }, [single])

  // (Re)draw markers when the events change, and fit the view around them.
  useEffect(() => {
    const m = map.current
    if (!m) return
    layer.current.clearLayers()
    markers.current = {}
    const pts = []
    events.forEach((ev) => {
      const mk = L.marker([ev.lat, ev.lng], { icon: pin(ev, false), title: ev.title, alt: ev.title, keyboard: true, riseOnHover: true })
      mk.on('click', () => select.current?.(ev.id))
      mk.addTo(layer.current)
      markers.current[ev.id] = mk
      pts.push([ev.lat, ev.lng])
    })
    if (origin) {
      L.circleMarker([origin.lat, origin.lng], { radius: 8, color: '#4A3B38', weight: 2, fillColor: '#F2DCE1', fillOpacity: 1 }).bindTooltip('You are here').addTo(layer.current)
      if (!single) pts.push([origin.lat, origin.lng])
    }
    if (pts.length === 1) m.setView(pts[0], single ? 15 : 13)
    else if (pts.length > 1) m.fitBounds(pts, { padding: [40, 40], maxZoom: 14 })
    setTimeout(() => m.invalidateSize(), 50)
  }, [events, origin, single])

  // Highlight the selected pin and pan to it.
  useEffect(() => {
    Object.entries(markers.current).forEach(([id, mk]) => {
      const ev = events.find((e) => e.id === id)
      if (ev) { mk.setIcon(pin(ev, id === selectedId)); mk.setZIndexOffset(id === selectedId ? 1000 : 0) }
    })
    const sel = markers.current[selectedId]
    if (sel && map.current && !single) map.current.panTo(sel.getLatLng(), { animate: true })
  }, [selectedId, events, single])

  return <div ref={el} className={className} role="application" aria-label="Map of events" />
}
