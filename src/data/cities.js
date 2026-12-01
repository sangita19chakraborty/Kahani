/** Cities with sample events. Coordinates are city centres (used for manual location + distances). */
export const CITIES = [
  { id: 'seoul', name: 'Seoul', country: 'South Korea', lat: 37.5665, lng: 126.978 },
  { id: 'busan', name: 'Busan', country: 'South Korea', lat: 35.1796, lng: 129.0756 },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
  { id: 'kolkata', name: 'Kolkata', country: 'India', lat: 22.5726, lng: 88.3639 },
  { id: 'mumbai', name: 'Mumbai', country: 'India', lat: 19.076, lng: 72.8777 },
  { id: 'bangkok', name: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018 },
  { id: 'istanbul', name: 'Istanbul', country: 'Türkiye', lat: 41.0082, lng: 28.9784 },
  { id: 'london', name: 'London', country: 'United Kingdom', lat: 51.5072, lng: -0.1276 },
  { id: 'paris', name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
  { id: 'madrid', name: 'Madrid', country: 'Spain', lat: 40.4168, lng: -3.7038 },
  { id: 'mexico-city', name: 'Mexico City', country: 'Mexico', lat: 19.4326, lng: -99.1332 },
  { id: 'new-york', name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006 },
  { id: 'toronto', name: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832 },
]
export const CITY_BY_ID = Object.fromEntries(CITIES.map((c) => [c.id, c]))
