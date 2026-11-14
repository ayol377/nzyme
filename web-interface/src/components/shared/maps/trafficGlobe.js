import { countryName } from '../../../util/CountryNames'
import { countryCentroid } from '../../../util/CountryCentroids'

/*
 * Traffic map data as ConnectionGlobe props.
 *
 * Sites are the origins. Destination countries are the points: GeoIP gives a
 * country code but no coordinates, so a country sits on its centroid unless
 * the row carries real coordinates. A country leans OUTBOUND when more bytes
 * left than arrived.
 *
 * With per-site flows (the console's traffic map), each flow is an arc from
 * its site to its country with its own bytes and sessions. Without them (a
 * public board, which only carries per-country totals), there is one arc
 * from each site to each country, shaped by the country's total; those arcs
 * do not claim a per-site figure, so callers turn flow labels off.
 */

const direction = (row) => (row.bytes_out || 0) > (row.bytes_in || 0) ? 'OUTBOUND' : 'INBOUND'

const located = (row) => {
  const centroid = countryCentroid(row.country_code)
  const lat = row.latitude == null ? (centroid ? centroid[1] : null) : row.latitude
  const lng = row.longitude == null ? (centroid ? centroid[0] : null) : row.longitude
  return lat == null || lng == null ? null : { lat, lng }
}

export function trafficGlobe ({ sites, countries, flows }) {
  const origins = (sites || [])
    .filter((s) => s.latitude != null && s.longitude != null)
    .map((s, i) => ({
      id: s.id || s.name || String(i),
      lat: s.latitude,
      lng: s.longitude,
      label: s.name,
      detail: s.tap_count ? s.tap_count + (s.tap_count === 1 ? ' tap' : ' taps') : null,
      note: 'Site'
    }))

  const points = (countries || []).flatMap((c) => {
    const at = located(c)
    if (!at) return []
    return [{
      id: c.country_code,
      lat: at.lat,
      lng: at.lng,
      label: countryName(c.country_code),
      detail: null,
      country_code: c.country_code,
      bytes: c.bytes,
      sessions: c.sessions,
      direction: direction(c)
    }]
  })

  const known = new Set(points.map((p) => p.id))

  let globeFlows
  if (flows) {
    const pairs = new Map()
    flows.forEach((f) => {
      const originId = f.site_id || f.site_name
      if (!known.has(f.country_code)) return
      const key = originId + '|' + f.country_code
      const pair = pairs.get(key) || { originId, pointId: f.country_code, bytes: 0, bytes_in: 0, bytes_out: 0, sessions: 0 }
      pair.bytes += f.bytes || 0
      pair.bytes_in += f.bytes_in || 0
      pair.bytes_out += f.bytes_out || 0
      pair.sessions += f.sessions || 0
      pairs.set(key, pair)
    })
    globeFlows = [...pairs.values()].map((p) => ({ ...p, direction: direction(p) }))
  } else {
    globeFlows = origins.flatMap((o) => points.map((p) => ({
      originId: o.id, pointId: p.id, bytes: p.bytes, sessions: p.sessions, direction: p.direction
    })))
  }

  return { origins, points, flows: globeFlows }
}
