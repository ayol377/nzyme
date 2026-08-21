import { geoContains } from 'd3-geo'
import { feature } from 'topojson-client'
import landTopo from 'world-atlas/land-110m.json'

/*
 * Which destinations the dot map can actually represent.
 *
 * The design system's map rasterizes Natural Earth's 110m land layer, and
 * that layer simply has no geometry for very small territories — the
 * Maldives is absent from it entirely. A hotspot placed there has no land
 * beneath it, so its falloff lights up whichever coastline is nearest and
 * the traffic is attributed to the wrong country.
 *
 * Rather than let that happen silently, every destination is tested for land
 * within its falloff radius first. Anything that fails is kept off the map
 * and reported separately, so the figures still add up.
 */

const land = feature(landTopo, landTopo.objects.land)

/** Ring offsets, in degrees, walked outwards from a point. */
const RINGS = [0, 1, 2, 3]
const BEARINGS = 8

/**
 * True when there is landmass within `radiusDeg` of the given coordinate.
 *
 * A country centroid legitimately falls on water for archipelagos —
 * Indonesia's sits in the sea — so this asks whether the hotspot would land
 * on anything at all, not whether the centroid itself is dry.
 */
export function hasLandNear (lon, lat, radiusDeg = 3) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
    return false
  }

  for (const ring of RINGS) {
    if (ring > radiusDeg) break

    if (ring === 0) {
      if (geoContains(land, [lon, lat])) return true
      continue
    }

    for (let i = 0; i < BEARINGS; i++) {
      const angle = (i / BEARINGS) * Math.PI * 2
      const testLon = lon + Math.cos(angle) * ring
      const testLat = lat + Math.sin(angle) * ring

      if (testLat > 90 || testLat < -90) continue

      if (geoContains(land, [((testLon + 540) % 360) - 180, testLat])) {
        return true
      }
    }
  }

  return false
}
