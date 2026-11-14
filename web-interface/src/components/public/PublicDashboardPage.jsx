import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import PublicDashboardService from '../../services/PublicDashboardService'
import { Stage, Loading } from '../../ds-ext'
import usePageTitle from '../../util/UsePageTitle'
import OverviewDisplay from './displays/OverviewDisplay'
import WifiDisplay from './displays/WifiDisplay'
import TrafficMapDisplay, { TrafficMapOverlay } from './displays/TrafficMapDisplay'

const publicDashboardService = new PublicDashboardService()

/** How often the view re-reads its dashboard. A board on a wall is expected
 *  to be current without anyone touching it. */
const REFRESH_MS = 30000

function Unavailable () {
  return (
    <div className="fi-public-empty">
      <p className="fi-public-empty-title">This dashboard is not available.</p>
      <p>
        The board may have been disabled or deleted, or this display may not be
        allowed to show it. Ask an administrator for a current link.
      </p>
    </div>
  )
}

function KeyRequired () {
  return (
    <div className="fi-public-empty">
      <p className="fi-public-empty-title">This screen needs a display key.</p>
      <p>
        Open the board with the full link from Dashboards &amp; displays, which ends
        in <span className="fi-mono">#key=nzd_…</span>. If it does, the key may have
        been rotated or the display deleted.
      </p>
    </div>
  )
}

/* The key travels in the URL fragment, which browsers never send to a server or put in a Referer. */
function displayKeyFromLocation () {
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  return params.get('key') || ''
}

/** Pulses once per refresh so a glance says the board is still live. */
function useBeat (stamp) {
  const [beat, setBeat] = useState(false)

  useEffect(() => {
    setBeat(true)
    const timer = setTimeout(() => setBeat(false), 900)
    return () => clearTimeout(timer)
  }, [stamp])

  return beat
}

function Stamp ({ dashboard, beat }) {
  return (
    <div className="fi-wall-stamp">
      <span className={'fi-wall-beat' + (beat ? ' on' : '')} aria-hidden="true" />
      <span className="fi-wall-clock">
        {new Date(dashboard.generated_at).toLocaleTimeString()}
      </span>
      <span className="fi-wall-window">
        last {dashboard.data.window_minutes >= 60
          ? `${Math.round(dashboard.data.window_minutes / 60)}h`
          : `${dashboard.data.window_minutes}m`}
      </span>
    </div>
  )
}

function Head ({ dashboard, beat }) {
  return (
    <header className="fi-wall-head">
      <div>
        <h1 className="fi-wall-title">{dashboard.title}</h1>
        {dashboard.subtitle && <p className="fi-wall-sub">{dashboard.subtitle}</p>}
      </div>

      <Stamp dashboard={dashboard} beat={beat} />
    </header>
  )
}

/** Boards that sit on the background: a title strip, then the board. */
function Wall ({ dashboard, children }) {
  const beat = useBeat(dashboard.generated_at)

  return (
    <div className="fi-wall">
      <Head dashboard={dashboard} beat={beat} />
      {children}
    </div>
  )
}

/** The traffic board, where the map is the ground and everything floats. */
function MapWall ({ dashboard }) {
  const beat = useBeat(dashboard.generated_at)

  return (
    <div className="fi-wall fi-wall--map">
      <TrafficMapDisplay data={dashboard.data} />

      <div className="fi-wall-overlay">
        <Head dashboard={dashboard} beat={beat} />
        <TrafficMapOverlay data={dashboard.data} />
      </div>
    </div>
  )
}

export default function PublicDashboardPage () {
  const { token } = useParams()

  const [dashboard, setDashboard] = useState(null)
  const [failed, setFailed] = useState(null) // null, 'key' or 'unavailable'

  usePageTitle(dashboard ? dashboard.title : 'Dashboard')

  useEffect(() => {
    const key = displayKeyFromLocation()
    if (!key) {
      setFailed('key')
      return undefined
    }

    const load = () => publicDashboardService.fetchDashboard(
      token,
      key,
      (data) => { setDashboard(data); setFailed(null) },
      (error) => setFailed(error.response && error.response.status === 401 ? 'key' : 'unavailable')
    )

    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => clearInterval(timer)
  }, [token])

  if (failed === 'key') {
    return <Stage className="fi-public"><KeyRequired /></Stage>
  }

  if (failed) {
    return <Stage className="fi-public"><Unavailable /></Stage>
  }

  if (!dashboard) {
    return <Stage className="fi-public"><Loading>Loading dashboard</Loading></Stage>
  }

  /* Boards created before the type existed, and the demo overview fixture,
     carry no discriminator. Those are the original overview board. */
  switch (dashboard.type) {
    case 'WIFI':
      return <Wall dashboard={dashboard}><WifiDisplay data={dashboard.data} /></Wall>
    case 'TRAFFIC_MAP':
      return <MapWall dashboard={dashboard} />
    default:
      return <OverviewDisplay dashboard={dashboard} />
  }
}
