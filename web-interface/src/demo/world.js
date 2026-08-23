/*
 * The fictional deployment the demo runs against.
 *
 * Northwind Logistics — a mid-sized operator with a campus, a warehouse and
 * a small data centre. Everything downstream (taps, networks, clients,
 * alerts, sessions) is derived from these entities so the screens agree
 * with each other: a MAC seen on the WiFi overview is the same MAC on the
 * asset page.
 */

import { makeRandom, vendorFor } from './rng'

export const NOW = new Date()

export function minutesAgo (m) { return new Date(NOW.getTime() - m * 60000) }
export function hoursAgo (h) { return minutesAgo(h * 60) }
export function daysAgo (d) { return hoursAgo(d * 24) }
export function iso (date) { return date.toISOString() }

export const ORGANIZATION = {
  id: '4b1f0a2e-9f3d-4c77-8a21-2f6b1c9d0e11',
  name: 'Northwind Logistics',
  description: 'Regional freight and warehousing operator.'
}

export const TENANT = {
  id: '7c9e2d51-3b64-4f0a-9d18-5e2a7b40c3f2',
  name: 'HQ Campus',
  description: 'Head office, warehouse and the Ashford data centre.'
}

export const USER = {
  id: 'a1d4f6c8-2e70-4b93-b5c1-9d3e8f07a244',
  email: 'dana.reyes@northwind.example',
  name: 'Dana Reyes',
  is_superadmin: true,
  is_orgadmin: false,
  organization_id: ORGANIZATION.id,
  tenant_id: TENANT.id,
  feature_permissions: [
    'alerts_view', 'alerts_manage', 'dot11_monitoring_manage', 'uav_monitoring_manage',
    'taps_manage', 'events_manage', 'crypto_manage', 'mac_aliases_manage'
  ],
  subsystems: ['dot11', 'bluetooth', 'ethernet', 'uav'],
  has_mfa_disabled: false,
  unit_system: 'METRIC'
}

export const BRANDING = {
  sidebar_title_text: 'nzyme',
  sidebar_subtitle_text: ''
}

export const LOCATIONS = [
  { id: 'b2c3d4e5-0001-4000-8000-000000000001', name: 'HQ Ashford', floors: ['Ground', 'First', 'Second'] },
  { id: 'b2c3d4e5-0002-4000-8000-000000000002', name: 'Warehouse North', floors: ['Bay'] },
  { id: 'b2c3d4e5-0003-4000-8000-000000000003', name: 'Ashford DC', floors: ['Hall A'] }
]

export const TAPS = [
  {
    uuid: 'd1e2f3a4-0001-4000-8000-000000000001',
    name: 'hq-ground-01',
    location: LOCATIONS[0], floor: 'Ground',
    active: true, rpi: 'true', lat: 51.1465, lon: 0.8735
  },
  {
    uuid: 'd1e2f3a4-0002-4000-8000-000000000002',
    name: 'hq-first-01',
    location: LOCATIONS[0], floor: 'First',
    active: true, rpi: 'true', lat: 51.1467, lon: 0.8738
  },
  {
    uuid: 'd1e2f3a4-0003-4000-8000-000000000003',
    name: 'hq-second-01',
    location: LOCATIONS[0], floor: 'Second',
    active: true, rpi: 'false', lat: 51.1466, lon: 0.8741
  },
  {
    uuid: 'd1e2f3a4-0004-4000-8000-000000000004',
    name: 'warehouse-bay-01',
    location: LOCATIONS[1], floor: 'Bay',
    active: true, rpi: 'false', lat: 51.1602, lon: 0.8904
  },
  {
    uuid: 'd1e2f3a4-0005-4000-8000-000000000005',
    name: 'dc-hall-a-01',
    location: LOCATIONS[2], floor: 'Hall A',
    active: false, rpi: 'false', lat: 51.1388, lon: 0.8612
  }
].map((tap) => {
  const tr = makeRandom(tap.uuid)
  const memoryTotal = 8 * 1024 * 1024 * 1024
  const memoryUsed = Math.floor(memoryTotal * tr.float(0.31, 0.68))

  return {
    ...tap,
    version: '2.0.0-alpha.20',
    description: `${tap.location.name} · ${tap.floor}`,
    cpu_load: Number(tr.float(4, 46).toFixed(1)),
    memory_total: memoryTotal,
    memory_used: memoryUsed,
    memory_free: memoryTotal - memoryUsed,
    clock_drift_ms: tr.int(-40, 40),
    remote_address: `10.12.0.${tr.int(20, 60)}`,
    last_report: tap.active ? minutesAgo(tr.int(0, 2)) : hoursAgo(tr.int(9, 40)),
    created_at: daysAgo(tr.int(120, 400)),
    processed_bytes: tr.int(180_000_000, 4_200_000_000)
  }
})

export const SSIDS = [
  { name: 'Northwind-Corp', security: ['WPA2-EAP-CCMP'], monitored: true },
  { name: 'Northwind-Guest', security: ['WPA2-PSK-CCMP'], monitored: true },
  { name: 'NW-Warehouse-IOT', security: ['WPA2-PSK-CCMP'], monitored: true },
  { name: 'NW-Legacy-Scanner', security: ['WPA-PSK-TKIP'], monitored: false },
  { name: 'Ashford-Visitor', security: ['NONE'], monitored: false }
]

/** Access points. A handful are deliberately suspicious so the monitoring
 *  and alert screens have something real to point at. */
export const BSSIDS = (() => {
  const out = []

  SSIDS.forEach((ssid, si) => {
    const count = si < 3 ? 4 : 2
    for (let i = 0; i < count; i++) {
      const br = makeRandom(`${ssid.name}-${i}`)
      const mac = br.mac()
      const tap = TAPS[br.int(0, 3)]

      out.push({
        bssid: mac,
        oui: vendorFor(mac),
        ssid: ssid.name,
        security: ssid.security,
        signal_strength_average: br.int(-82, -41),
        channels: br.pickMany([1, 6, 11, 36, 40, 44, 48, 149, 157], br.int(1, 3)),
        frequencies: [2437, 5180, 5745].slice(0, br.int(1, 3)),
        hidden_ssid: false,
        client_count: br.int(0, 34),
        is_monitored: ssid.monitored,
        // The rogue: a Northwind-Corp SSID on hardware that is not ours.
        rogue: ssid.name === 'Northwind-Corp' && i === 3,
        tap_uuid: tap.uuid,
        first_seen: daysAgo(br.int(30, 300)),
        last_seen: minutesAgo(br.int(0, 25))
      })
    }
  })

  return out
})()

export const CLIENTS = Array.from({ length: 64 }, (_, i) => {
  const cr = makeRandom(`client-${i}`)
  const mac = cr.mac()
  const connected = cr.bool(0.62)
  const bssid = cr.pick(BSSIDS)

  return {
    mac,
    oui: vendorFor(mac),
    connected,
    bssid: connected ? bssid.bssid : null,
    ssid: connected ? bssid.ssid : null,
    signal_strength: cr.int(-88, -38),
    probe_requests: cr.pickMany(SSIDS.map((s) => s.name), cr.int(0, 3)),
    tap_uuid: cr.pick(TAPS).uuid,
    first_seen: daysAgo(cr.int(1, 180)),
    last_seen: minutesAgo(cr.int(0, connected ? 3 : 240)),
    frames: cr.int(120, 480_000)
  }
})

export const ASSETS = Array.from({ length: 48 }, (_, i) => {
  const ar = makeRandom(`asset-${i}`)
  const mac = ar.mac()
  const kind = ar.weighted([['workstation', 5], ['server', 2], ['printer', 1], ['iot', 3], ['mobile', 4]])

  return {
    uuid: `e5f6a7b8-${String(1000 + i)}-4000-8000-${String(100000000000 + i)}`,
    mac,
    oui: vendorFor(mac),
    kind,
    name: `${kind}-${String(i).padStart(3, '0')}`,
    ip: ar.ipv4(),
    hostname: `${kind}-${String(i).padStart(3, '0')}.northwind.internal`,
    first_seen: daysAgo(ar.int(2, 400)),
    last_seen: minutesAgo(ar.int(0, 90)),
    bytes: ar.int(1_000_000, 90_000_000_000)
  }
})

export const ALERTS = [
  {
    id: 'f1a2b3c4-0001-4000-8000-000000000001',
    detection_type: 'DOT11_MONITOR_BSSID',
    subsystem: 'DOT11',
    is_resolved: false,
    severity: 'HIGH',
    details: 'Unexpected BSSID advertising monitored network "Northwind-Corp".',
    tap: TAPS[1]
  },
  {
    id: 'f1a2b3c4-0002-4000-8000-000000000002',
    detection_type: 'DOT11_MONITOR_SIGNAL_TRACK',
    subsystem: 'DOT11',
    is_resolved: false,
    severity: 'MEDIUM',
    details: 'Signal track anomaly for BSSID on channel 6 — two transmitters likely.',
    tap: TAPS[0]
  },
  {
    id: 'f1a2b3c4-0003-4000-8000-000000000003',
    detection_type: 'DOT11_DISCO_ACTIVITY',
    subsystem: 'DOT11',
    is_resolved: false,
    severity: 'HIGH',
    details: 'Deauthentication burst: 412 frames in 60 seconds.',
    tap: TAPS[1]
  },
  {
    id: 'f1a2b3c4-0004-4000-8000-000000000004',
    detection_type: 'BLUETOOTH_MONITOR_DEVICE',
    subsystem: 'BLUETOOTH',
    is_resolved: true,
    severity: 'LOW',
    details: 'Unrecognised Bluetooth device present in the Ashford DC hall.',
    tap: TAPS[4]
  },
  {
    id: 'f1a2b3c4-0005-4000-8000-000000000005',
    detection_type: 'UAV_MONITOR',
    subsystem: 'UAV',
    is_resolved: false,
    severity: 'MEDIUM',
    details: 'UAV detected inside the warehouse perimeter for 4 minutes.',
    tap: TAPS[3]
  }
].map((alert) => {
  const alr = makeRandom(alert.id)
  return {
    ...alert,
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    created_at: hoursAgo(alr.int(1, 70)),
    // The two highest-severity detections are still firing right now.
    last_seen: alert.severity === 'HIGH' && !alert.is_resolved
      ? minutesAgo(alr.int(0, 3))
      : minutesAgo(alr.int(20, 200)),
    frame_count: alr.int(3, 900)
  }
})

/** A time series over the last `points` buckets, with a believable shape:
 *  a daily rhythm plus noise, and an optional spike near the end. */
export function series (key, points = 48, base = 400, spread = 260, spike = false) {
  const sr = makeRandom(key)
  const out = {}

  for (let i = points - 1; i >= 0; i--) {
    const at = hoursAgo(i)
    const hour = at.getHours()
    // Working hours carry the load.
    const rhythm = 0.45 + 0.55 * Math.sin(((hour - 4) / 24) * Math.PI * 2) ** 2
    let value = base * rhythm + sr.float(-spread * 0.2, spread * 0.2) + sr.float(0, spread * 0.35)

    if (spike && i > 2 && i < 6) {
      value *= sr.float(2.4, 3.6)
    }

    out[iso(at)] = Math.max(0, Math.round(value))
  }

  return out
}

export function bucketed (key, points, base, spread, spike) {
  return series(key, points, base, spread, spike)
}

export const TOTALS = {
  taps_online: TAPS.filter((t) => t.active).length,
  taps_total: TAPS.length,
  bssids: BSSIDS.length,
  clients: CLIENTS.length,
  clients_connected: CLIENTS.filter((c) => c.connected).length,
  assets: ASSETS.length,
  alerts_active: ALERTS.filter((a) => !a.is_resolved).length
}

/* ── Public dashboards ───────────────────────────────────────────────────
 *
 * A share is a long random token that stands in for a credential: anyone
 * holding the link sees the dashboard. What it exposes is deliberately
 * narrow — counts, health and trends. No MACs, no client identities, no
 * per-device rows ever cross this boundary.
 */

export const PUBLIC_DASHBOARDS = [
  {
    token: '7f3c9a1e4b8d20653ac1f0d9e7b45182',
    title: 'Northwind — network health',
    subtitle: 'HQ Campus · updated continuously',
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    created_at: daysAgo(23),
    last_viewed_at: minutesAgo(6),
    view_count: 1284,
    revoked: false
  },
  {
    token: 'c4e81b06fa27d3915ee0427c8d1b6a3f',
    title: 'Warehouse North — floor status',
    subtitle: 'HQ Campus · warehouse only',
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    created_at: daysAgo(4),
    last_viewed_at: hoursAgo(19),
    view_count: 37,
    revoked: false
  },
  {
    token: 'wifi000000000000000000000000wall',
    dashboard_type: 'WIFI',
    title: 'Northwind — WiFi',
    subtitle: 'HQ Campus',
    include_identities: true,
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    created_at: daysAgo(2),
    last_viewed_at: minutesAgo(1),
    view_count: 8,
    revoked: false
  },
  {
    token: 'map0000000000000000000000000wall',
    dashboard_type: 'TRAFFIC_MAP',
    title: 'Northwind — egress',
    subtitle: 'HQ Campus',
    include_identities: false,
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    created_at: daysAgo(2),
    last_viewed_at: minutesAgo(1),
    view_count: 8,
    revoked: false
  },
  {
    token: '2a9d5c7e01f8b4366d3a9e15c0748bb2',
    title: 'Q2 board review',
    subtitle: 'HQ Campus · superseded',
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    created_at: daysAgo(96),
    last_viewed_at: daysAgo(61),
    view_count: 412,
    revoked: true
  }
]

/** The aggregate payload a public dashboard is allowed to show. */
export function publicDashboardPayload (share) {
  const severity = { HIGH: 0, MEDIUM: 0, LOW: 0 }
  ALERTS.filter((a) => !a.is_resolved).forEach((a) => { severity[a.severity] += 1 })

  const trend = Object.values(series(`public-${share.token}`, 40, 620, 300))

  return {
    title: share.title,
    subtitle: share.subtitle,
    generated_at: iso(NOW),
    taps: {
      online: TOTALS.taps_online,
      total: TOTALS.taps_total,
      // Names only — a tap name is a place, not a person or a device.
      roster: TAPS.map((t) => ({ name: t.name, location: t.location.name, active: t.active }))
    },
    alerts: {
      active: TOTALS.alerts_active,
      severity,
      // Which of the last 40 buckets carried an alert.
      history: Object.values(series(`public-alerts-${share.token}`, 40, 3, 6, true))
    },
    subsystems: [
      { name: 'WiFi', status: 'warn', note: '2 active detections' },
      { name: 'Ethernet', status: 'ok', note: 'nominal' },
      { name: 'Bluetooth', status: 'ok', note: 'nominal' },
      { name: 'UAV', status: 'warn', note: '1 active detection' }
    ],
    traffic: {
      series: trend,
      current: trend[trend.length - 1],
      peak: Math.max(...trend),
      start_label: iso(hoursAgo(40)).slice(0, 10).replace(/-/g, '.'),
      end_label: iso(NOW).slice(0, 10).replace(/-/g, '.')
    },
    networks: {
      monitored: SSIDS.filter((s) => s.monitored).length,
      total: SSIDS.length
    }
  }
}

/* ── Traffic map ─────────────────────────────────────────────────────────
 *
 * Country-resolution flow aggregation, the shape the traffic map renders.
 *
 * The interesting half is the internal endpoints. GeoIP cannot resolve an
 * RFC1918 address, so a private endpoint has no coordinates of its own —
 * it inherits the coordinates of the site whose tap observed the flow.
 * That is the only thing in the system that knows where 10.12.4.21
 * physically is.
 *
 * External endpoints sit on their country's centroid, which is what the
 * `*_geo_country_latitude/longitude` columns actually store. Everything to
 * one country therefore stacks on a single point — accurate to what is
 * recorded, and deliberately not pretending to city precision.
 */

const COUNTRIES = [
  { code: 'US', name: 'United States', lat: 39.8, lon: -98.6 },
  { code: 'DE', name: 'Germany', lat: 51.2, lon: 10.4 },
  { code: 'GB', name: 'United Kingdom', lat: 54.0, lon: -2.0 },
  { code: 'IE', name: 'Ireland', lat: 53.4, lon: -8.0 },
  { code: 'NL', name: 'Netherlands', lat: 52.1, lon: 5.3 },
  { code: 'FR', name: 'France', lat: 46.2, lon: 2.2 },
  { code: 'SE', name: 'Sweden', lat: 62.0, lon: 15.0 },
  { code: 'SG', name: 'Singapore', lat: 1.35, lon: 103.8 },
  { code: 'JP', name: 'Japan', lat: 36.2, lon: 138.3 },
  { code: 'IN', name: 'India', lat: 20.6, lon: 79.0 },
  { code: 'BR', name: 'Brazil', lat: -14.2, lon: -51.9 },
  { code: 'AU', name: 'Australia', lat: -25.3, lon: 133.8 },
  { code: 'CN', name: 'China', lat: 35.9, lon: 104.2 },
  { code: 'RU', name: 'Russia', lat: 61.5, lon: 105.3 },
  // Deliberately included: the base map has no landmass this small, so this
  // is the destination that proves the map reports what it cannot draw.
  { code: 'MV', name: 'Maldives', lat: 3.2, lon: 73.5 }
]

const ASNS = [
  { number: 13335, name: 'Cloudflare, Inc.', domain: 'cloudflare.com' },
  { number: 15169, name: 'Google LLC', domain: 'google.com' },
  { number: 16509, name: 'Amazon.com, Inc.', domain: 'amazon.com' },
  { number: 8075, name: 'Microsoft Corporation', domain: 'microsoft.com' },
  { number: 20940, name: 'Akamai International B.V.', domain: 'akamai.com' },
  { number: 24940, name: 'Hetzner Online GmbH', domain: 'hetzner.com' },
  { number: 16276, name: 'OVH SAS', domain: 'ovh.com' },
  { number: 14061, name: 'DigitalOcean, LLC', domain: 'digitalocean.com' },
  { number: 45102, name: 'Alibaba Cloud', domain: 'alibabacloud.com' }
]

export function trafficMap () {
  const flows = []

  LOCATIONS.forEach((location, li) => {
    const tapsHere = TAPS.filter((t) => t.location.id === location.id)
    if (tapsHere.length === 0) return

    const lr = makeRandom(`traffic-${location.id}`)

    // A site talks to a handful of countries, not all of them. The warehouse
    // reaches fewer places than the head office.
    const reach = li === 0 ? 11 : li === 1 ? 6 : 8

    lr.pickMany(COUNTRIES, reach).forEach((country, ci) => {
      const asn = lr.pick(ASNS)

      // The home country carries most of the volume; the tail falls away.
      const weight = country.code === 'GB' ? lr.float(4, 7) : 1 / (ci + 1)
      const total = Math.round(lr.float(40_000_000, 900_000_000) * weight)

      /* Nearly all sessions are opened from inside — someone asks for a page
         and receives it — so most volume sits on outbound-initiated flows and
         most bytes travel inward. */
      const openedInsideShare = lr.float(0.78, 0.94)

      /* Two destinations are deliberately upload-heavy, which is what makes
         the map worth looking at: a place you send far more to than you
         receive from is the shape exfiltration has. */
      const uploadHeavy = country.code === 'NL' || country.code === 'SG'

      ;[
        { direction: 'EGRESS', bytes: Math.round(total * openedInsideShare) },
        { direction: 'INGRESS', bytes: Math.round(total * (1 - openedInsideShare)) }
      ].forEach(({ direction, bytes }) => {
        /* tx is client-to-server and rx is the reverse, so a session opened
           from inside sends a little and receives a lot; one opened from
           outside is the mirror image. */
        const outShare = direction === 'EGRESS'
          ? (uploadHeavy ? 0.86 : 0.11)
          : (uploadHeavy ? 0.11 : 0.86)

        flows.push({
        direction,
        bytes_out: Math.round(bytes * outShare),
        bytes_in: Math.round(bytes * (1 - outShare)),
        site_id: location.id,
        site_name: location.name,
        site_latitude: tapsHere[0].lat,
        site_longitude: tapsHere[0].lon,
        tap_count: tapsHere.length,

        country_code: country.code,
        // The bundled GeoIP database returns no coordinates, so neither does
        // the real endpoint. The map resolves a centroid from the country code.
        latitude: null,
        longitude: null,

        asn_number: asn.number,
        asn_name: asn.name,
        asn_domain: asn.domain,

        bytes,
        sessions: lr.int(20, 4200)
        })
      })
    })
  })

  // Private-to-private traffic never leaves the site, so it has no country
  // and no arc — it is reported as a single figure per site.
  const internal = LOCATIONS.map((location) => {
    const ir = makeRandom(`internal-${location.id}`)
    return {
      site_id: location.id,
      site_name: location.name,
      bytes: ir.int(2_000_000_000, 14_000_000_000),
      sessions: ir.int(9_000, 140_000)
    }
  }).filter((s) => TAPS.some((t) => t.location.id === s.site_id))

  const sites = internal.map((s) => {
    const tapsHere = TAPS.filter((t) => t.location.id === s.site_id)
    const outbound = flows.filter((f) => f.site_id === s.site_id)

    return {
      id: s.site_id,
      name: s.site_name,
      latitude: tapsHere[0].lat,
      longitude: tapsHere[0].lon,
      tap_count: tapsHere.length,
      internal_bytes: s.bytes,
      internal_sessions: s.sessions,
      // Byte direction, not connection direction — matches the real endpoint.
      egress_bytes: outbound.reduce((sum, f) => sum + f.bytes_out, 0),
      ingress_bytes: outbound.reduce((sum, f) => sum + f.bytes_in, 0),
      external_sessions: outbound.reduce((sum, f) => sum + f.sessions, 0)
    }
  })

  const countries = {}
  flows.forEach((f) => {
    const c = countries[f.country_code] || (countries[f.country_code] = {
      country_code: f.country_code,
      latitude: f.latitude,
      longitude: f.longitude,
      bytes: 0,
      bytes_out: 0,
      bytes_in: 0,
      sessions: 0
    })
    c.bytes += f.bytes
    c.bytes_out += f.bytes_out
    c.bytes_in += f.bytes_in
    c.sessions += f.sessions
  })

  const asns = {}
  flows.forEach((f) => {
    const a = asns[f.asn_number] || (asns[f.asn_number] = {
      asn_number: f.asn_number,
      asn_name: f.asn_name,
      asn_domain: f.asn_domain,
      bytes: 0,
      bytes_out: 0,
      bytes_in: 0,
      sessions: 0
    })
    a.bytes += f.bytes
    a.bytes_out += f.bytes_out
    a.bytes_in += f.bytes_in
    a.sessions += f.sessions
  })

  const byBytes = (a, b) => b.bytes - a.bytes

  return {
    generated_at: iso(NOW),
    sites,
    flows: flows.sort(byBytes),
    countries: Object.values(countries).sort(byBytes),
    asns: Object.values(asns).sort(byBytes),
    totals: {
      egress_bytes: flows.reduce((sum, f) => sum + f.bytes_out, 0),
      ingress_bytes: flows.reduce((sum, f) => sum + f.bytes_in, 0),
      external_sessions: flows.reduce((sum, f) => sum + f.sessions, 0),
      internal_bytes: internal.reduce((sum, s) => sum + s.bytes, 0),
      internal_sessions: internal.reduce((sum, s) => sum + s.sessions, 0),
      country_count: Object.keys(countries).length,
      site_count: sites.length
    }
  }
}


/**
 * Connected clients grouped by the monitored network they are on.
 *
 * Matches `/api/dot11/monitoring/clients`. A network is matched by advertised
 * SSID, so the rogue Northwind-Corp access point contributes clients on an
 * unexpected BSSID — which is the case the screen exists to show.
 */
export function monitoredNetworkClients () {
  const monitored = SSIDS.filter((s) => s.monitored)

  const rows = []
  monitored.forEach((ssid, si) => {
    const aps = BSSIDS.filter((b) => b.ssid === ssid.name)

    aps.forEach((ap) => {
      const r = makeRandom(`mnc-${ssid.name}-${ap.bssid}`)
      const count = ap.rogue ? r.int(2, 5) : r.int(1, 9)

      for (let i = 0; i < count; i++) {
        const cr = makeRandom(`mnc-${ap.bssid}-${i}`)
        const mac = cr.mac()

        /* Most clients are known to the wired side by a DHCP hostname; a few
           are named by hand; the rest are only ever a MAC. */
        const hostname = cr.bool(0.55)
          ? `${cr.pick(['nw', 'wh', 'ops', 'lab'])}-${cr.pick(['laptop', 'desk', 'scanner', 'tablet', 'phone'])}-${cr.int(10, 99)}`
          : null
        const named = cr.bool(0.15) ? `${cr.pick(['Reception', 'Forklift', 'Kiosk', 'Printer'])} ${cr.int(1, 9)}` : null

        rows.push({
          monitored_network_id: `a1b2c3d4-${String(2000 + si)}-4000-8000-${String(200000000000 + si)}`,
          ssid: ssid.name,
          bssid: { address: ap.bssid, oui: ap.oui, is_randomized: null, context: null },
          client: { address: mac, oui: vendorFor(mac), is_randomized: cr.bool(0.25), context: null },
          client_name: named,
          client_hostname: hostname,
          client_ip_address: hostname ? `10.12.${cr.int(1, 6)}.${cr.int(10, 240)}` : null,
          bssid_name: ap.rogue ? null : `AP ${ap.bssid.slice(-5)}`,
          expected_bssid: !ap.rogue,
          signal_strength_average: cr.int(-88, -38),
          last_seen: minutesAgo(cr.int(0, 12))
        })
      }
    })
  })

  // Unexpected BSSIDs first, matching the endpoint's ordering.
  rows.sort((a, b) => (a.expected_bssid === b.expected_bssid ? 0 : (a.expected_bssid ? 1 : -1)))

  const networks = monitored.map((ssid, si) => {
    const mine = rows.filter((row) => row.ssid === ssid.name)
    const unexpected = mine.filter((row) => !row.expected_bssid)

    return {
      monitored_network_id: `a1b2c3d4-${String(2000 + si)}-4000-8000-${String(200000000000 + si)}`,
      ssid: ssid.name,
      enabled: true,
      client_count: new Set(mine.map((row) => row.client.address)).size,
      unexpected_client_count: new Set(unexpected.map((row) => row.client.address)).size,
      bssid_count: new Set(mine.map((row) => row.bssid.address)).size,
      unexpected_bssid_count: new Set(unexpected.map((row) => row.bssid.address)).size
    }
  }).sort((a, b) => b.client_count - a.client_count)

  return { networks, rows }
}


/** WiFi wall board, matching the WIFI payload of /api/public/dashboards. */
export function publicWifiPayload (share) {
  const { networks, rows } = monitoredNetworkClients()

  return {
    type: 'WIFI',
    title: share.title,
    subtitle: share.subtitle,
    includes_identities: share.include_identities,
    generated_at: iso(NOW),
    data: {
      window_minutes: 15,
      networks: networks.map((n) => ({
        ssid: n.ssid,
        enabled: n.enabled,
        client_count: n.client_count,
        unexpected_client_count: n.unexpected_client_count,
        bssid_count: n.bssid_count,
        unexpected_bssid_count: n.unexpected_bssid_count
      })),
      total_clients: networks.reduce((sum, n) => sum + n.client_count, 0),
      total_unexpected_clients: networks.reduce((sum, n) => sum + n.unexpected_client_count, 0),
      clients: share.include_identities
        ? rows.slice(0, 14).map((r) => ({
          ssid: r.ssid,
          bssid: r.bssid.address,
          client_mac: r.client.address,
          client_oui: r.client.oui,
          client_name: r.client_name,
          client_hostname: r.client_hostname,
          client_ip_address: r.client_ip_address,
          bssid_name: r.bssid_name,
          expected_bssid: r.expected_bssid,
          signal_strength_average: r.signal_strength_average,
          last_seen: r.last_seen
        }))
        : []
    }
  }
}

/** Traffic map wall board, matching the TRAFFIC_MAP payload. */
export function publicTrafficMapPayload (share) {
  const tm = trafficMap()

  return {
    type: 'TRAFFIC_MAP',
    title: share.title,
    subtitle: share.subtitle,
    includes_identities: false,
    generated_at: iso(NOW),
    data: {
      window_minutes: 1440,
      countries: tm.countries,
      asns: tm.asns,
      sites: tm.sites.map((s) => ({
        name: s.name,
        latitude: s.latitude,
        longitude: s.longitude,
        tap_count: s.tap_count,
        internal_bytes: s.internal_bytes
      })),
      egress_bytes: tm.totals.egress_bytes,
      ingress_bytes: tm.totals.ingress_bytes,
      internal_bytes: tm.totals.internal_bytes,
      external_sessions: tm.totals.external_sessions,
      internal_sessions: tm.totals.internal_sessions,
      country_count: tm.totals.country_count
    }
  }
}


/**
 * VLANs seen on the wire. Matches `/api/ethernet/vlans`.
 *
 * The untagged row is deliberately present and large: on a trunk mirror the
 * native VLAN arrives without a tag, and that is worth seeing rather than
 * folding into an "other" bucket.
 */
export function vlanSummaries () {
  const defs = [
    { id: null, share: 0.11 },
    { id: 20, share: 0.31 },
    { id: 21, share: 0.24 },
    { id: 30, share: 0.19 },
    { id: 100, share: 0.08 },
    { id: 11, share: 0.04 },
    { id: 200, share: 0.02 },
    { id: 10, share: 0.01 }
  ]

  const total = 41_800_000_000

  const vlans = defs.map((d) => {
    const r = makeRandom(`vlan-${d.id === null ? 'untagged' : d.id}`)
    return {
      vlan_id: d.id,
      bytes_total: Math.round(total * d.share),
      session_count: r.int(400, 68_000),
      internal_addresses: r.int(2, 140),
      external_destinations: r.int(4, 900),
      first_seen: hoursAgo(r.int(18, 24)),
      last_seen: minutesAgo(r.int(0, 4))
    }
  }).sort((a, b) => b.bytes_total - a.bytes_total)

  return {
    total: vlans.length,
    tagged_traffic_seen: vlans.some((v) => v.vlan_id !== null),
    bytes_total: vlans.reduce((sum, v) => sum + v.bytes_total, 0),
    vlans
  }
}
