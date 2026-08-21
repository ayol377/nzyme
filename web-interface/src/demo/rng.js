/*
 * Deterministic randomness for the demo dataset.
 *
 * Everything the demo shows is generated from a fixed seed, so the same
 * numbers appear on every load and in every screenshot. Nothing here uses
 * Math.random().
 */

/** mulberry32 — small, fast, good enough for fixture data. */
export function rng (seed) {
  let a = seed >>> 0

  return function next () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Stable 32-bit hash of a string — lets each entity seed its own stream. */
export function hash (str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function makeRandom (key) {
  const next = rng(hash(String(key)))

  const api = {
    next,
    float: (min, max) => min + next() * (max - min),
    int: (min, max) => Math.floor(min + next() * (max - min + 1)),
    bool: (probability = 0.5) => next() < probability,
    pick: (list) => list[Math.floor(next() * list.length)],
    pickMany: (list, count) => {
      const pool = [...list]
      const out = []
      for (let i = 0; i < count && pool.length; i++) {
        out.push(pool.splice(Math.floor(next() * pool.length), 1)[0])
      }
      return out
    },
    /** Weighted pick. `weights` is [[value, weight], …]. */
    weighted: (weights) => {
      const total = weights.reduce((sum, w) => sum + w[1], 0)
      let roll = next() * total
      for (const [value, weight] of weights) {
        roll -= weight
        if (roll <= 0) return value
      }
      return weights[weights.length - 1][0]
    },
    mac: () => {
      const oui = api.pick(OUIS)
      const tail = [0, 1, 2].map(() => api.int(0, 255).toString(16).padStart(2, '0').toUpperCase())
      return `${oui.prefix}:${tail.join(':')}`
    },
    ipv4: (subnet = '10.12') => `${subnet}.${api.int(0, 12)}.${api.int(2, 250)}`
  }

  return api
}

export const OUIS = [
  { prefix: '3C:22:FB', vendor: 'Apple, Inc.' },
  { prefix: 'F0:18:98', vendor: 'Apple, Inc.' },
  { prefix: 'B8:27:EB', vendor: 'Raspberry Pi Foundation' },
  { prefix: 'DC:A6:32', vendor: 'Raspberry Pi Trading Ltd' },
  { prefix: '00:1B:63', vendor: 'Apple, Inc.' },
  { prefix: '18:66:DA', vendor: 'Dell Inc.' },
  { prefix: '54:BF:64', vendor: 'Dell Inc.' },
  { prefix: '00:50:56', vendor: 'VMware, Inc.' },
  { prefix: '2C:54:91', vendor: 'Cisco Systems, Inc' },
  { prefix: '00:0C:29', vendor: 'VMware, Inc.' },
  { prefix: 'E4:5F:01', vendor: 'Raspberry Pi Trading Ltd' },
  { prefix: '44:65:0D', vendor: 'Amazon Technologies Inc.' },
  { prefix: '78:E1:03', vendor: 'Ubiquiti Inc.' },
  { prefix: 'FC:EC:DA', vendor: 'Ubiquiti Inc.' },
  { prefix: '00:11:22', vendor: 'CIMSYS Inc' },
  { prefix: '5C:E0:C5', vendor: 'Intel Corporate' },
  { prefix: '8C:16:45', vendor: 'Intel Corporate' },
  { prefix: 'A4:83:E7', vendor: 'Apple, Inc.' }
]

export function vendorFor (mac) {
  const prefix = mac.slice(0, 8)
  const match = OUIS.find((o) => o.prefix === prefix)
  return match ? match.vendor : 'Unknown'
}
