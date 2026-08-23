import React from 'react'

/**
 * Signal strength as four bars.
 *
 * The number is what matters to an analyst, so it stays; the bars are there so
 * a weak client is visible from across the room without reading it. Thresholds
 * are the usual 802.11 rules of thumb: better than -55 is excellent, worse
 * than -80 is barely usable.
 */
const STEPS = [-80, -70, -60, -55]

export default function SignalBars ({ dbm }) {
  if (dbm === null || dbm === undefined) {
    return <span className="fi-signal" data-level="0" aria-hidden="true" />
  }

  const level = STEPS.filter((step) => dbm >= step).length

  return (
    <span className="fi-signal" data-level={level} title={`${Math.round(dbm)} dBm`}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className={i < level ? 'on' : ''} />
      ))}
    </span>
  )
}
