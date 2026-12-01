/**
 * MAP INTEGRATION POINT.
 * The map uses Leaflet with OpenStreetMap raster tiles (free, no API key; please respect
 * https://operations.osmfoundation.org/policies/tiles/ — fine for a demo, use a hosted tile
 * provider for production traffic). To switch provider (MapTiler, Stadia, self-hosted…) change
 * `tileUrl` and `attribution` here — nothing else in the app needs to change.
 */
export const MAP_CONFIG = {
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 18,
}
