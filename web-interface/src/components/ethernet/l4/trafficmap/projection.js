import { geoEquirectangular } from 'd3-geo'
import { feature } from 'topojson-client'
import landTopo from 'world-atlas/land-110m.json'

/*
 * Where a coordinate lands on the dot map, as a percentage of its box.
 *
 * The design system's map builds its projection with
 * `geoEquirectangular().fitSize([cols, rows], land)` over the 110m land
 * layer, so this repeats that exactly. Same layer, same call, same grid —
 * otherwise an overlaid marker would drift away from the dots beneath it.
 */

const land = feature(landTopo, landTopo.objects.land)

const cache = new Map()

function projectionFor (cols, rows) {
  const key = `${cols}x${rows}`

  if (!cache.has(key)) {
    cache.set(key, geoEquirectangular().fitSize([cols, rows], land))
  }

  return cache.get(key)
}

/** Viewbox units per grid cell, matching the design system's map. */
export const CELL_SIZE = 8

/**
 * Where to draw a dot for a coordinate, in the map's own viewBox units.
 *
 * The result is snapped to the same cell lattice the map draws on, so an
 * added dot sits in the grid rather than floating between rows.
 */
export function projectToCell (lon, lat, cols, rows) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
    return null
  }

  const point = projectionFor(cols, rows)([lon, lat])

  if (!point || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
    return null
  }

  const col = Math.floor(point[0])
  const row = Math.floor(point[1])

  if (col < 0 || col >= cols || row < 0 || row >= rows) {
    return null
  }

  return {
    cx: col * CELL_SIZE + CELL_SIZE / 2,
    cy: row * CELL_SIZE + CELL_SIZE / 2
  }
}

/**
 * Returns `{ x, y }` as percentages of the map box, or null when the
 * coordinate cannot be projected.
 */
export function projectToMapPercent (lon, lat, cols, rows) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
    return null
  }

  const point = projectionFor(cols, rows)([lon, lat])

  if (!point || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) {
    return null
  }

  const x = (point[0] / cols) * 100
  const y = (point[1] / rows) * 100

  if (x < 0 || x > 100 || y < 0 || y > 100) {
    return null
  }

  return { x, y }
}
