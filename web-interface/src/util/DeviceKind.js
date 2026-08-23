/**
 * What kind of device this probably is.
 *
 * nzyme has no device-type field. DHCP fingerprints are stored raw with no
 * classifier behind them, so the only signals available are the vendor the OUI
 * resolves to and whatever the hostname says about itself. Both are guesses —
 * a hostname is whatever the device claims, and a vendor sells more than one
 * kind of hardware — so this is used to pick an icon and never to state a fact.
 */

const BY_HOSTNAME = [
  [/iphone|android|pixel|galaxy|phone|mobile/i, 'mobile'],
  [/ipad|tablet|surface/i, 'tablet'],
  [/macbook|laptop|thinkpad|latitude|elitebook|xps/i, 'laptop'],
  [/desktop|imac|workstation|optiplex|precision|pc-/i, 'desktop'],
  [/print|mfp|scanner/i, 'printer'],
  [/cam|camera|nvr|dvr/i, 'camera'],
  [/tv|roku|chromecast|appletv|firestick/i, 'media'],
  [/sensor|meter|plc|hvac|thermostat|iot|esp|rpi|raspberry/i, 'iot'],
  [/ap-|accesspoint|switch|router|gw-|gateway/i, 'network']
]

const BY_VENDOR = [
  [/apple/i, 'mobile'],
  [/samsung|xiaomi|oneplus|huawei|oppo|vivo|motorola|nothing/i, 'mobile'],
  [/google/i, 'mobile'],
  [/dell|lenovo|hewlett|hp inc|asus|acer|msi|framework/i, 'laptop'],
  [/intel|realtek|micro-star/i, 'desktop'],
  [/brother|canon|epson|xerox|lexmark|kyocera|ricoh/i, 'printer'],
  [/hikvision|dahua|axis comm|ubiquiti.*cam|reolink/i, 'camera'],
  [/roku|sonos|amazon technologies|vizio/i, 'media'],
  [/espressif|raspberry|texas instruments|particle|shelly|tuya/i, 'iot'],
  [/ubiquiti|cisco|aruba|ruckus|mikrotik|juniper|tp-link|netgear|zyxel/i, 'network']
]

const ICONS = {
  mobile: 'fa-mobile-screen-button',
  tablet: 'fa-tablet-screen-button',
  laptop: 'fa-laptop',
  desktop: 'fa-desktop',
  printer: 'fa-print',
  camera: 'fa-video',
  media: 'fa-tv',
  iot: 'fa-microchip',
  network: 'fa-tower-broadcast',
  unknown: 'fa-circle-question'
}

const LABELS = {
  mobile: 'Probably a phone',
  tablet: 'Probably a tablet',
  laptop: 'Probably a laptop',
  desktop: 'Probably a desktop',
  printer: 'Probably a printer',
  camera: 'Probably a camera',
  media: 'Probably a media device',
  iot: 'Probably an embedded device',
  network: 'Probably network hardware',
  unknown: 'Device kind unknown'
}

/** Hostname wins over vendor: a device that names itself is more specific. */
export function deviceKind ({ hostname, name, vendor } = {}) {
  const label = name || hostname
  if (label) {
    for (const [pattern, kind] of BY_HOSTNAME) {
      if (pattern.test(label)) return kind
    }
  }

  if (vendor) {
    for (const [pattern, kind] of BY_VENDOR) {
      if (pattern.test(vendor)) return kind
    }
  }

  return 'unknown'
}

export function deviceIcon (kind) {
  return ICONS[kind] || ICONS.unknown
}

export function deviceLabel (kind) {
  return LABELS[kind] || LABELS.unknown
}
