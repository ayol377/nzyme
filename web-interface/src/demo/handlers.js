/*
 * The demo backend.
 *
 * A small routing table over the fictional Northwind deployment. Paths are
 * matched in order; the first hit wins. Anything not listed here falls
 * through to a tolerant placeholder (see `fallback`) so a screen that has
 * no fixture yet renders empty rather than throwing.
 */

import {
  ORGANIZATION, TENANT, USER, BRANDING, LOCATIONS, TAPS, SSIDS, BSSIDS,
  CLIENTS, ASSETS, ALERTS, TOTALS, PUBLIC_DASHBOARDS, DASHBOARD_DISPLAYS, publicDashboardPayload,
  monitoredNetworkClients, publicWifiPayload, publicTrafficMapPayload,
  series, iso, minutesAgo, hoursAgo, daysAgo, NOW
} from './world'
import { makeRandom, vendorFor } from './rng'

const SESSION_TOKEN = 'demo-session-token'

function tapHighLevel (tap) {
  return {
    uuid: tap.uuid,
    name: tap.name,
    location_name: tap.location.name,
    floor_name: tap.floor,
    active: tap.active
  }
}

function tapDetails (tap) {
  return {
    uuid: tap.uuid,
    name: tap.name,
    version: tap.version,
    clock: iso(NOW),
    processed_bytes: { total: tap.processed_bytes, average: Math.round(tap.processed_bytes / 60) },
    memory_total: tap.memory_total,
    memory_free: tap.memory_free,
    memory_used: tap.memory_used,
    cpu_load: tap.cpu_load,
    active: tap.active,
    clock_drift_ms: tap.clock_drift_ms,
    rpi: tap.rpi,
    created_at: iso(tap.created_at),
    updated_at: iso(tap.last_report),
    last_report: iso(tap.last_report),
    description: tap.description,
    buses: [{
      id: 1,
      name: 'Ethernet',
      channels: ['dot11_frames', 'ethernet_packets'].map((name, i) => ({
        name,
        capacity: 512,
        watermark: 128 + i * 40,
        errors: { total: 0, average: 0 },
        throughput_bytes: { total: 91_000_000, average: 1_500_000 },
        throughput_messages: { total: 421_000, average: 7_000 }
      }))
    }],
    captures: [
      { interface_name: 'wlan0', capture_type: 'WiFi', is_running: tap.active, received: 4_120_000, dropped_buffer: 12, dropped_interface: 0 },
      { interface_name: 'eth0', capture_type: 'Ethernet', is_running: tap.active, received: 18_400_000, dropped_buffer: 0, dropped_interface: 3 }
    ],
    remote_address: tap.remote_address,
    dot11_frequencies: [2412, 2437, 2462, 5180, 5745],
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    location_id: tap.location.id,
    location_name: tap.location.name,
    floor_id: `${tap.location.id.slice(0, -1)}f`,
    floor_name: tap.floor,
    latitude: tap.lat,
    longitude: tap.lon,
    configuration: '{}'
  }
}

function alertDetails (alert) {
  return {
    id: alert.id,
    dot11_monitored_network_id: null,
    detection_type: alert.detection_type,
    subsystem: alert.subsystem,
    details: alert.details,
    attributes: {
      bssid: BSSIDS[0].bssid,
      ssid: SSIDS[0].name,
      channel: '6'
    },
    is_resolved: alert.is_resolved,
    // The console calls an alert active when it was seen in the last five
    // minutes; two of the demo detections are still firing.
    is_active: !alert.is_resolved && (NOW.getTime() - alert.last_seen.getTime()) < 5 * 60 * 1000,
    organization_id: alert.organization_id,
    tenant_id: alert.tenant_id,
    organization_name: ORGANIZATION.name,
    tenant_name: TENANT.name,
    created_at: iso(alert.created_at),
    last_seen: iso(alert.last_seen),
    frame_count: alert.frame_count,
    comment_count: 0,
    severity: alert.severity
  }
}

function paginate (list, params) {
  const limit = Number(params.limit ?? params.per_page ?? 25)
  const offset = Number(params.offset ?? 0)
  return list.slice(offset, offset + limit)
}

/* ── Route table ─────────────────────────────────────────────────────── */

export const ROUTES = [
  /* Handshake and session */
  ['GET', /^\/ping$/, (m, params, body, flags) => ({
    show_setup_wizard: flags.has('setup'),
    login_image: null
  })],

  ['POST', /^\/system\/authentication\/session$/, () => ({ token: SESSION_TOKEN })],
  ['DELETE', /^\/system\/authentication\/session$/, () => ({})],
  ['POST', /^\/system\/authentication\/session\/touch$/, () => ({})],
  ['GET', /^\/system\/authentication\/session$/, (m, params, body, flags) => ({
    user: USER,
    mfa_valid: !(flags.has('mfa') || flags.has('mfasetup')),
    mfa_setup: !flags.has('mfasetup'),
    mfa_entry_expires_at: iso(new Date(NOW.getTime() + 4 * 60 * 1000)),
    branding: BRANDING,
    has_active_alerts: TOTALS.alerts_active > 0,
    health_indicator_level: 'ORANGE'
  })],

  /* Taps */
  ['GET', /^\/taps\/highlevel$/, () => ({ taps: TAPS.map(tapHighLevel) })],
  ['GET', /^\/taps\/show\/([^/]+)\/highlevel$/, (m) => {
    const tap = TAPS.find((t) => t.uuid === m[1]) || TAPS[0]
    return tapHighLevel(tap)
  }],
  ['GET', /^\/taps\/show\/([^/]+)\/metrics$/, () => ({
    gauges: {
      'system.captures.throughput_bytes': { metric_name: 'system.captures.throughput_bytes', metric_value: 1_480_000 },
      'os.memory.bytes_used': { metric_name: 'os.memory.bytes_used', metric_value: 3_120_000_000 }
    },
    timers: {}
  })],
  ['GET', /^\/taps\/show\/([^/]+)$/, (m) => {
    const tap = TAPS.find((t) => t.uuid === m[1]) || TAPS[0]
    return tapDetails(tap)
  }],
  ['GET', /^\/taps$/, () => ({ taps: TAPS.map(tapDetails) })],

  /* Alerts */
  ['GET', /^\/alerts\/detections\/types$/, () => ({
    types: [...new Set(ALERTS.map((a) => a.detection_type))].map((t) => ({
      id: t,
      name: t,
      subsystem: ALERTS.find((a) => a.detection_type === t).subsystem,
      subscriptions: []
    }))
  })],
  ['GET', /^\/alerts\/show\/([^/]+)\/timeline$/, (m, params) => {
    const alert = ALERTS.find((a) => a.id === m[1]) || ALERTS[0]
    const tr = makeRandom(`timeline-${alert.id}`)

    const entries = Array.from({ length: 4 }, (_, i) => {
      const from = hoursAgo(4 * (i + 1))
      const seconds = tr.int(120, 5400)
      return {
        seen_from: iso(from),
        seen_to: iso(new Date(from.getTime() + seconds * 1000)),
        duration_seconds: seconds,
        duration_human_readable: `${Math.floor(seconds / 60)} minutes`
      }
    })

    return { entries: paginate(entries, params), total: entries.length }
  }],
  ['GET', /^\/alerts\/show\/([^/]+)$/, (m) => {
    const alert = ALERTS.find((a) => a.id === m[1]) || ALERTS[0]
    return alertDetails(alert)
  }],
  ['GET', /^\/alerts$/, (m, params) => {
    const list = ALERTS.filter((a) => (params.active_only === true || params.active_only === 'true') ? !a.is_resolved : true)
    return {
      alerts: paginate(list, params).map(alertDetails),
      total: list.length,
      total_active: ALERTS.filter((a) => !a.is_resolved).length
    }
  }],

  /* 802.11 */
  ['GET', /^\/dot11\/networks\/bssids$/, (m, params) => ({
    bssids: paginate(BSSIDS, params).map((b) => ({
      bssid: b.bssid,
      oui: b.oui,
      signal_strength_average: b.signal_strength_average,
      total_frames: 128_000,
      first_seen: iso(b.first_seen),
      last_seen: iso(b.last_seen),
      hidden_ssid: b.hidden_ssid,
      ssids: [b.ssid],
      security_protocols: b.security,
      is_wps: false,
      infrastructure_types: ['ACCESS_POINT'],
      client_count: b.client_count,
      channels: b.channels,
      has_fingerprint_beacon: true
    })),
    total: BSSIDS.length
  })],
  ['GET', /^\/dot11\/clients\/connected$/, (m, params) => {
    const list = CLIENTS.filter((c) => c.connected)
    return { clients: paginate(list, params).map(clientResponse), total: list.length }
  }],
  ['GET', /^\/dot11\/clients\/disconnected$/, (m, params) => {
    const list = CLIENTS.filter((c) => !c.connected)
    return { clients: paginate(list, params).map(clientResponse), total: list.length }
  }],
  ['GET', /^\/dot11\/clients\/histogram/, () => ({ values: series('dot11-clients', 48, 340, 160) })],

  ['GET', /^\/dot11\/monitoring\/clients$/, (m, params) => {
    const { networks, rows } = monitoredNetworkClients()
    const scoped = params.network_id
      ? rows.filter((r) => r.monitored_network_id === params.network_id)
      : rows
    const limit = Number(params.limit) || 25
    const offset = Number(params.offset) || 0

    return {
      networks,
      total_clients: networks.reduce((sum, n) => sum + n.client_count, 0),
      total_unexpected_clients: networks.reduce((sum, n) => sum + n.unexpected_client_count, 0),
      client_rows_total: scoped.length,
      clients: scoped.slice(offset, offset + limit)
    }
  }],
  ['GET', /^\/dot11\/monitoring\/ssids$/, () => ({
    ssids: SSIDS.filter((s) => s.monitored).map((s, i) => ({
      uuid: `aa11bb22-000${i}-4000-8000-00000000000${i}`,
      ssid: s.name,
      organization_id: ORGANIZATION.id,
      tenant_id: TENANT.id,
      is_enabled: true,
      alerts: i === 0 ? 1 : 0
    })),
    total: SSIDS.filter((s) => s.monitored).length
  })],

  /* Chart series. The console reads these as { values: { <iso>: {...} } },
     so each bucket carries every parameter a caller might ask for. */
  ['GET', /^\/dot11\/networks\/bssids\/histogram$/, () => {
    const bssids = series('hist-bssids', 24, 14, 6)
    const ssids = series('hist-ssids', 24, 5, 3)
    const values = {}
    Object.keys(bssids).forEach((at) => {
      values[at] = { bssid_count: bssids[at], ssid_count: ssids[at] }
    })
    return { values }
  }],
  ['GET', /^\/dot11\/disco\/histogram$/, () => {
    const frames = series('hist-disco', 24, 40, 70, true)
    const buckets = {}
    Object.keys(frames).forEach((at) => {
      buckets[at] = { frame_count: frames[at] }
    })
    // This endpoint returns the bucket map itself, with no wrapper.
    return buckets
  }],
  ['GET', /^\/ethernet\/dns\/global\/charts\/([a-z_]+)$/, (m) => {
    const shape = {
      request_bytes: [92_000, 40_000, false],
      response_bytes: [210_000, 90_000, false],
      nxdomain_count: [120, 90, true]
    }[m[1]] || [500, 300, false]

    return series(`dns-${m[1]}`, 24, shape[0], shape[1], shape[2])
  }],

  /* Traffic map — flows aggregated to (site, country). */

  /* Ethernet */
  ['GET', /^\/ethernet\/assets$/, (m, params) => ({
    assets: paginate(ASSETS, params).map(assetResponse),
    total: ASSETS.length
  })],
  /* An asset's hostnames and addresses are their own paginated endpoints,
     each row carrying where the observation came from. */
  ['GET', /^\/ethernet\/assets\/show\/([^/]+)\/hostnames$/, (m, params) => {
    const asset = ASSETS.find((a) => a.uuid === m[1]) || ASSETS[0]

    const hostnames = [
      { hostname: asset.hostname, source: 'Dhcp' },
      { hostname: `${asset.name}.local`, source: 'PtrDns' },
      { hostname: `${asset.name}.northwind.example`, source: 'PtrDns' }
    ].map((h, i) => ({
      id: `${asset.uuid}-hostname-${i}`,
      hostname: h.hostname,
      source: h.source,
      first_seen: iso(daysAgo(30 - i * 9)),
      last_seen: iso(minutesAgo(i * 17))
    }))

    return { hostnames: paginate(hostnames, params), total: hostnames.length }
  }],
  ['GET', /^\/ethernet\/assets\/show\/([^/]+)\/ip_addresses$/, (m, params) => {
    const asset = ASSETS.find((a) => a.uuid === m[1]) || ASSETS[0]
    const ar = makeRandom(`ips-${asset.uuid}`)

    const addresses = [
      { address: asset.ip, source: 'Dhcp' },
      { address: ar.ipv4('10.12'), source: 'Arp' }
    ].map((a, i) => ({
      id: `${asset.uuid}-address-${i}`,
      address: a.address,
      source: a.source,
      first_seen: iso(daysAgo(21 - i * 8)),
      last_seen: iso(minutesAgo(i * 24))
    }))

    return { addresses: paginate(addresses, params), total: addresses.length }
  }],
  ['GET', /^\/ethernet\/assets\/show\/([^/]+)$/, (m) => {
    const asset = ASSETS.find((a) => a.uuid === m[1]) || ASSETS[0]
    return assetResponse(asset)
  }],
  ['GET', /^\/ethernet\/dns\/statistics$/, () => ({
    queries: series('dns-queries', 48, 9200, 3400),
    responses: series('dns-responses', 48, 9100, 3400),
    nxdomain: series('dns-nxdomain', 48, 120, 90, true)
  })],

  /* System */
  ['GET', /^\/system\/version$/, () => ({
    version: '2.0.0-alpha.20',
    built_at: iso(daysAgo(6)),
    checks_version: true,
    new_version_available: false
  })],
  ['GET', /^\/system\/cluster\/nodes$/, () => ({
    nodes: [{
      uuid: 'c0ffee00-0001-4000-8000-000000000001',
      name: 'nzyme-node-01',
      version: '2.0.0-alpha.20',
      last_seen: iso(minutesAgo(0)),
      transport_address: 'https://10.12.0.10:22900/',
      memory_bytes_total: 16 * 1024 ** 3,
      memory_bytes_used: 7 * 1024 ** 3,
      cpu_system_load: 18.4,
      process_start_time: iso(daysAgo(11)),
      clock: iso(NOW),
      deleted: false
    }],
    total: 1
  })],
  /* The console reads indicators by key, not as a list. One tap is offline
     in this deployment and one is drifting, so those two are not green. */
  ['GET', /^\/system\/health\/indicators$/, () => {
    const indicator = (id, level) => ({ id, level, active: true, expired: false })

    return {
      indicators: {
        crypto_sync: indicator('crypto_sync', 'GREEN'),
        db_clock: indicator('db_clock', 'GREEN'),
        node_clock: indicator('node_clock', 'GREEN'),
        tap_clock: indicator('tap_clock', 'ORANGE'),
        node_offline: indicator('node_offline', 'GREEN'),
        tls_exp: indicator('tls_exp', 'GREEN'),
        tap_offline: indicator('tap_offline', 'RED'),
        tap_tpx: indicator('tap_tpx', 'GREEN'),
        tap_drop: indicator('tap_drop', 'GREEN'),
        tap_buffer: indicator('tap_buffer', 'GREEN'),
        tap_error: indicator('tap_error', 'GREEN'),
        tasks_queue_task_stuck: indicator('tasks_queue_task_stuck', 'GREEN'),
        tasks_queue_task_failure: indicator('tasks_queue_task_failure', 'GREEN'),
        message_bus_message_failure: indicator('message_bus_message_failure', 'GREEN'),
        message_bus_message_stuck: indicator('message_bus_message_stuck', 'GREEN')
      }
    }
  }],
  ['GET', /^\/system\/monitoring\/summary$/, () => ({
    metrics: { 'system.captures.throughput_bytes': { metric_name: 'throughput', metric_value: 4_180_000 } }
  })],

  /* Authentication management */
  ['GET', /^\/system\/authentication\/mgmt\/organizations$/, () => ({
    organizations: [{
      id: ORGANIZATION.id,
      name: ORGANIZATION.name,
      description: ORGANIZATION.description,
      created_at: iso(daysAgo(410)),
      updated_at: iso(daysAgo(3)),
      tenants_count: 1,
      users_count: 4,
      taps_count: TAPS.length,
      is_deletable: false
    }],
    count: 1
  })],
  ['GET', /^\/system\/authentication\/mgmt\/organizations\/show\/([^/]+)\/tenants$/, () => ({
    tenants: [{
      id: TENANT.id,
      organization_id: ORGANIZATION.id,
      name: TENANT.name,
      description: TENANT.description,
      created_at: iso(daysAgo(410)),
      updated_at: iso(daysAgo(3)),
      users_count: 4,
      taps_count: TAPS.length,
      is_deletable: false
    }],
    count: 1
  })],
  ['GET', /^\/system\/authentication\/mgmt\/organizations\/show\/([^/]+)$/, () => ({
    id: ORGANIZATION.id,
    name: ORGANIZATION.name,
    description: ORGANIZATION.description,
    created_at: iso(daysAgo(410)),
    updated_at: iso(daysAgo(3)),
    tenants_count: 1,
    users_count: 4,
    taps_count: TAPS.length,
    is_deletable: false
  })],

  /* Locations */
  /* This endpoint hands back the list itself, not a wrapper. */
  ['GET', /^\/locations\/organizations\/([^/]+)\/tenants\/([^/]+)$/, () => {
    /* Matches LocationEnvironmentDataResponse: `condition` is an object with
       a display name and a numeric severity, not a bare string. */
    const weather = [
      {
        station_id: 'KLTN',
        metar: 'KLTN 212350Z 24012KT 9000 OVC018 11/09 Q1011',
        condition: { display_name: 'Overcast', severity: 0 },
        temperature: 11.4, wind_direction: 240, wind_speed: 14.2, wind_gust: 22.6,
        visibility: 9000, alerts: []
      },
      {
        station_id: 'KWHN',
        metar: 'KWHN 212350Z 25022G38KT 4200 -RA BKN009 10/09 Q1008',
        condition: { display_name: 'Light rain', severity: 3 },
        temperature: 10.1, wind_direction: 250, wind_speed: 21.7, wind_gust: 38.4,
        visibility: 4200,
        alerts: [{ event: 'Wind advisory', severity: 'Moderate' }]
      },
      {
        station_id: 'KASH',
        metar: 'KASH 212350Z 27006KT 10000 FEW040 13/07 Q1013',
        condition: { display_name: 'Clear', severity: 0 },
        temperature: 12.8, wind_direction: 270, wind_speed: 6.3, wind_gust: 9.1,
        visibility: 10000, alerts: []
      }
    ]

    return LOCATIONS.map((l, i) => ({
      id: l.id,
      name: l.name,
      description: null,
      floor_count: l.floors.length,
      tap_count: TAPS.filter((t) => t.location.id === l.id).length,
      alert_count: l.id === LOCATIONS[0].id ? 2 : 0,
      environment: weather[i % weather.length],
      created_at: iso(daysAgo(300)),
      updated_at: iso(daysAgo(20))
    }))
  }],

  /* Crypto */
  ['GET', /^\/system\/crypto\/summary$/, () => {
    const timer = (mean) => ({
      max: Math.round(mean * 4.2),
      min: Math.round(mean * 0.4),
      mean,
      percentile_99: Math.round(mean * 3.1),
      stddev: Math.round(mean * 0.6),
      count: 18_400
    })

    return {
      tls_certificates: {
        'c0ffee00-0001-4000-8000-000000000001': {
          node_id: 'c0ffee00-0001-4000-8000-000000000001',
          node_name: 'nzyme-node-01',
          sourceType: 'INDIVIDUAL',
          source_type: 'INDIVIDUAL',
          fingerprint: '9C:41:B2:0D:77:5A:E8:31:6F:2C:04:9B:D3:71:AE:58',
          expires_at: iso(daysAgo(-274)),
          valid_from: iso(daysAgo(91))
        }
      },
      tls_wildcard_certificates: {},
      pgp_keys_in_sync: true,
      pgp_keys: [{
        node_id: 'c0ffee00-0001-4000-8000-000000000001',
        node_name: 'nzyme-node-01',
        fingerprint: 'A41C 9F2B 77D0 4E15 8B3A  6C29 D5E7 1F04 92BB 3A7E',
        created_at: iso(daysAgo(410)),
        checksum: '4f2c9a1e'
      }],
      metrics: {
        cluster_metrics: {
          pgp_encryption_timer: timer(412),
          pgp_decryption_timer: timer(388)
        },
        node_metrics: {
          'nzyme-node-01': {
            pgp_encryption_timer: timer(412),
            pgp_decryption_timer: timer(388)
          }
        }
      }
    }
  }],

  /* RTSP streams */
  ['GET', /^\/ethernet\/rtsp\/streams$/, (m, params) => {
    const streams = [
      { url: 'rtsp://10.12.4.21:554/cam/dock-north', server: '10.12.4.21', client: '10.12.1.44' },
      { url: 'rtsp://10.12.4.22:554/cam/bay-02', server: '10.12.4.22', client: '10.12.1.44' },
      { url: 'rtsp://10.12.4.23:554/cam/gate', server: '10.12.4.23', client: '10.12.1.51' }
    ].map((st, i) => ({
      id: `rtsp-${i}`,
      url: st.url,
      server_address: st.server,
      server_port: 554,
      client_address: st.client,
      client_port: 51000 + i,
      total_bytes: 41_000_000 + i * 9_000_000,
      terminated: false,
      established_at: iso(hoursAgo(i + 2)),
      most_recent_segment_time: iso(minutesAgo(i)),
      tap_uuid: TAPS[i % TAPS.length].uuid
    }))

    return { streams: paginate(streams, params), total: streams.length }
  }],

  /* Registry — the UI reads branding and similar values from here. */
  ['GET', /^\/system\/registry\/show\//, () => ({ value: null })],

  /*
   * Dashboard boards.
   *
   * Read with a display key as the bearer token, never a session. A missing
   * or unknown key answers 401; a revoked board, or one the display may not
   * show, answers 404 exactly as an unknown token does.
   */
  ['GET', /^\/dashboards\/([0-9a-z]{32})$/, (m, params, data, flags, headers) => {
    const auth = headers.Authorization || headers.authorization || ''
    const display = DASHBOARD_DISPLAYS.find((d) => auth === 'Bearer ' + d.key)
    if (!display) {
      const unauthorized = new Error('Display key missing or invalid.')
      unauthorized.demoStatus = 401
      throw unauthorized
    }

    const share = PUBLIC_DASHBOARDS.find((d) => d.token === m[1] && !d.revoked && display.tokens.includes(d.token))
    if (!share) {
      const notFound = new Error('No such public dashboard.')
      notFound.demoStatus = 404
      throw notFound
    }

    switch (share.dashboard_type) {
      case 'WIFI': return publicWifiPayload(share)
      case 'TRAFFIC_MAP': return publicTrafficMapPayload(share)
      default: return publicDashboardPayload(share)
    }
  }],

  /* Display management. A key is answered only on create and rotate. */
  ['GET', /^\/system\/public-dashboards\/displays$/, () => ({
    total: DASHBOARD_DISPLAYS.length,
    displays: DASHBOARD_DISPLAYS.map(displayResponse)
  })],
  ['POST', /^\/system\/public-dashboards\/displays$/, (m, params, data) => {
    const display = {
      uuid: `d15p1a70-0000-4000-8000-${String(DASHBOARD_DISPLAYS.length + 1).padStart(12, '0')}`,
      name: data.name,
      key: `nzd_demo-${Date.now().toString(36)}`,
      tokens: shareTokensOf(data.shares),
      key_created_at: new Date(),
      last_used_at: null,
      created_at: new Date()
    }
    DASHBOARD_DISPLAYS.push(display)
    return { display: displayResponse(display), key: display.key }
  }],
  ['PUT', /^\/system\/public-dashboards\/displays\/show\/([0-9a-z-]+)$/, (m, params, data) => {
    const display = DASHBOARD_DISPLAYS.find((d) => d.uuid === m[1])
    display.name = data.name
    display.tokens = shareTokensOf(data.shares)
    return displayResponse(display)
  }],
  ['POST', /^\/system\/public-dashboards\/displays\/show\/([0-9a-z-]+)\/key$/, (m) => {
    const display = DASHBOARD_DISPLAYS.find((d) => d.uuid === m[1])
    display.key = `nzd_demo-${Date.now().toString(36)}`
    display.key_created_at = new Date()
    return { display: displayResponse(display), key: display.key }
  }],
  ['DELETE', /^\/system\/public-dashboards\/displays\/show\/([0-9a-z-]+)$/, (m) => {
    DASHBOARD_DISPLAYS.splice(DASHBOARD_DISPLAYS.findIndex((d) => d.uuid === m[1]), 1)
    return {}
  }],

  /* Share management — authenticated, and never exposes dashboard data. */
  ['GET', /^\/system\/public-dashboards$/, () => ({
    total: PUBLIC_DASHBOARDS.length,
    shares: PUBLIC_DASHBOARDS.map((d, i) => ({
      uuid: shareUuid(i),
      share_token: d.token,
      dashboard_type: d.dashboard_type || 'OVERVIEW',
      title: d.title,
      subtitle: d.subtitle,
      tap_count: null,
      include_identities: Boolean(d.include_identities),
      enabled: !d.revoked,
      expires_at: null,
      last_accessed_at: iso(d.last_viewed_at),
      created_at: iso(d.created_at)
    }))
  })]
]

function shareUuid (i) {
  return `b2c3d4e5-${String(3000 + i)}-4000-8000-${String(300000000000 + i)}`
}

function shareTokensOf (uuids) {
  return PUBLIC_DASHBOARDS.filter((d, i) => (uuids || []).includes(shareUuid(i))).map((d) => d.token)
}

function displayResponse (d) {
  return {
    uuid: d.uuid,
    name: d.name,
    shares: PUBLIC_DASHBOARDS.map((s, i) => [s, i]).filter(([s]) => d.tokens.includes(s.token)).map(([, i]) => shareUuid(i)),
    key_created_at: iso(d.key_created_at),
    last_used_at: d.last_used_at ? iso(d.last_used_at) : null,
    created_at: iso(d.created_at)
  }
}

function clientResponse (c) {
  return {
    mac: { address: c.mac, oui: c.oui, is_randomized: false },
    signal_strength: c.signal_strength,
    last_seen: iso(c.last_seen),
    first_seen: iso(c.first_seen),
    probe_request_ssids: c.probe_requests,
    connected_bssid: c.bssid ? { bssid: c.bssid, oui: vendorFor(c.bssid), ssids: [c.ssid] } : null,
    connected_ssid: c.ssid,
    frames: c.frames
  }
}

function assetResponse (a) {
  return {
    uuid: a.uuid,
    // A MAC always travels with its context, never as a bare string.
    mac: { address: a.mac, oui: a.oui, is_randomized: false, context: null },
    oui: a.oui,
    is_active: (NOW.getTime() - a.last_seen.getTime()) < 15 * 60 * 1000,
    seen_arp: true,
    seen_dhcp: a.kind !== 'server',
    seen_tcp: true,
    seen_udp: a.kind !== 'printer',
    name: a.name,
    hostname: a.hostname,
    ip_address: a.ip,
    first_seen: iso(a.first_seen),
    last_seen: iso(a.last_seen),
    organization_id: ORGANIZATION.id,
    tenant_id: TENANT.id,
    bytes: a.bytes,
    hostnames: [a.hostname],
    ip_addresses: [a.ip],
    is_monitored: false
  }
}

/**
 * Placeholder for endpoints with no fixture yet.
 *
 * A screen that has no fixture should render empty, not throw. The hard part
 * is that a caller has no way to know it is holding a placeholder: it will
 * call `.trim()` on what it thinks is a description, `.map()` on what it
 * thinks is a list, and read `.length` on either.
 *
 * So the placeholder answers to all of it. The proxy target is a boxed empty
 * string — which supplies every string method and a length of 0 — and the
 * list operations are intercepted to behave as they would on an empty array.
 * Unknown properties resolve to another placeholder, so deep access stays
 * safe rather than throwing part-way down.
 */
export function fallback (path) {
  const COUNTISH = /(total|count|size|bytes|seconds|ms|average|value|level|percent)$/i

  // Names that are ordinary API fields rather than the methods they collide
  // with. Resolving `entries` to Array.prototype.entries would hand a caller
  // a function where it expected a list.
  const DATA_NAMES = new Set(['entries', 'keys', 'values'])

  const EMPTY_LIST_METHODS = {
    map: () => [],
    filter: () => [],
    forEach: () => undefined,
    find: () => undefined,
    findIndex: () => -1,
    reduce: (fn, initial) => initial,
    some: () => false,
    every: () => true,
    sort: () => [],
    reverse: () => [],
    slice: () => [],
    flat: () => [],
    flatMap: () => [],
    join: () => '',
    push: () => 0,
    pop: () => undefined,
    shift: () => undefined
  }

  return new Proxy(new String(''), {
    get (target, prop, receiver) {
      if (prop === Symbol.toPrimitive) return () => ''
      if (prop === Symbol.iterator) return function * () {}

      if (typeof prop !== 'string') {
        return Reflect.get(target, prop, receiver)
      }

      if (prop === 'then') return undefined // never look thenable
      if (prop === '_demo_placeholder') return path
      // moment() takes anything answering _isAMomentObject for a moment
      // and reads its internals, which a placeholder does not have.
      if (prop === '_isAMomentObject') return undefined

      if (Object.prototype.hasOwnProperty.call(EMPTY_LIST_METHODS, prop)) {
        return EMPTY_LIST_METHODS[prop]
      }

      // String methods and `length` come from the target itself.
      if (!DATA_NAMES.has(prop) && prop in target) {
        const value = Reflect.get(target, prop)
        return typeof value === 'function' ? value.bind(target) : value
      }

      if (COUNTISH.test(prop)) return 0

      return fallback(`${path}.${prop}`)
    },

    has () { return true }
  })
}
