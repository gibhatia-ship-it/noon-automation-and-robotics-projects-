/**
 * Map service — handles zone lookups and future KML/GeoJSON import.
 * To connect real KML: replace getKMLUrl() return value with your hosted KML endpoint,
 * then use leaflet-omnivore or @mapbox/leaflet-omnivore to load it in MapInner.tsx.
 */

export function getKMLUrl(country: string): string | null {
  // Return null for placeholder mode; set real URLs when KML files are available
  const urls: Record<string, string> = {
    UAE: '', // e.g. '/kml/uae-zones.kml'
    KSA: '', // e.g. '/kml/ksa-zones.kml'
  };
  return urls[country] || null;
}

export function buildGeoJSON(coordinates: [number, number][][]) {
  return {
    type: 'Feature' as const,
    geometry: {
      type: 'Polygon' as const,
      coordinates: coordinates.map((ring) =>
        ring.map(([lat, lng]) => [lng, lat])
      ),
    },
    properties: {},
  };
}
