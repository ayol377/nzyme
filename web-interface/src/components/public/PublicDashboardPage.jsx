import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import PublicDashboardService from '../../services/PublicDashboardService'
import {
  Stage, Panel, Stat, TinyBadge, StatusLabel, TrendChart, MicroBars,
  BucketLegend, ArcGauge, LineLegend, Grid, Col, Loading
} from '../../ds-ext'
import usePageTitle from '../../util/UsePageTitle'

const publicDashboardService = new PublicDashboardService()

/** How often the view re-reads its dashboard. Public viewers get the same
 *  live feel as the console without any control over the scope. */
const REFRESH_MS = 30000

function Unavailable () {
  return (
    <div className="fi-public-empty">
      <p className="fi-public-empty-title">This dashboard is not available.</p>
      <p>
        The link may have been revoked, or it may never have existed. Ask
        whoever shared it for a current link.
      </p>
    </div>
  )
}

export default function PublicDashboardPage () {
  const { token } = useParams()

  const [dashboard, setDashboard] = useState(null)
  const [failed, setFailed] = useState(false)

  usePageTitle(dashboard ? dashboard.title : 'Dashboard')

  useEffect(() => {
    const load = () => publicDashboardService.fetchPublicDashboard(
      token,
      (data) => { setDashboard(data); setFailed(false) },
      () => setFailed(true)
    )

    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => clearInterval(timer)
  }, [token])

  if (failed) {
    return <Stage className="fi-public"><Unavailable /></Stage>
  }

  if (!dashboard) {
    return <Stage className="fi-public"><Loading>Loading dashboard</Loading></Stage>
  }

  const { taps, alerts, subsystems, traffic, networks } = dashboard

  // Buckets that carried an alert are drawn in the danger colour.
  const alertPeaks = alerts.history
    .map((v, i) => (v > 6 ? i : -1))
    .filter((i) => i >= 0)

  return (
    <Stage className="fi-public">
      <div className="fi-public-inner">
        <header className="fi-public-head">
          <div>
            <h1 className="fi-public-title">{dashboard.title}</h1>
            <p className="fi-public-sub">{dashboard.subtitle}</p>
          </div>

          <div className="fi-public-stamp">
            <StatusLabel kind={alerts.active > 0 ? 'warn' : 'ok'}>
              {alerts.active > 0 ? 'Active detections' : 'All clear'}
            </StatusLabel>
            <span className="fi-public-time">{new Date(dashboard.generated_at).toLocaleString()}</span>
          </div>
        </header>

        <Grid>
          <Col span={3}>
            <Panel title="Taps online">
              <Stat label="Reporting now"
                    value={String(taps.online)}
                    max={String(taps.total)}
                    size="lg"
                    badge={taps.online < taps.total
                      ? { value: String(taps.total - taps.online), direction: 'down', tone: 'bad' }
                      : { value: 'all', tone: 'good' }} />
            </Panel>
          </Col>

          <Col span={3}>
            <Panel title="Active detections">
              <Stat label="Unresolved"
                    value={String(alerts.active)}
                    size="lg"
                    badge={{ value: String(alerts.severity.HIGH), direction: 'up', tone: alerts.severity.HIGH ? 'bad' : 'neutral' }} />
            </Panel>
          </Col>

          <Col span={3}>
            <Panel title="Monitored networks">
              <Stat label="Under monitoring"
                    value={String(networks.monitored)}
                    max={String(networks.total)}
                    size="lg" />
            </Panel>
          </Col>

          <Col span={3}>
            <Panel title="Throughput">
              <Stat label="Current"
                    value={traffic.current.toLocaleString()}
                    max={traffic.peak.toLocaleString()}
                    size="lg" />
            </Panel>
          </Col>

          <Col span={8}>
            <Panel title="Traffic" titleNote="last 40 hours"
                   actions={<LineLegend items={[{ label: 'observed' }]} />}>
              {/* TrendChart scales by its viewBox aspect, so `height` sets the
                  ratio rather than a pixel height. 74 against the chart's
                  300-unit width lands the hero near 200px on a wide board. */}
              <TrendChart data={traffic.series}
                          color="var(--fi-ok)"
                          height={74}
                          startLabel={traffic.start_label}
                          endLabel={traffic.end_label} />
            </Panel>
          </Col>

          <Col span={4}>
            <Panel title="Detections by severity">
              <div className="fi-public-severity">
                <ArcGauge value={alerts.active}
                          max={Math.max(alerts.active, 10)}
                          label="Unresolved detections"
                          split={0.4} />

                <BucketLegend buckets={[
                  { color: 'var(--fi-danger)', label: `High · ${alerts.severity.HIGH}` },
                  { color: 'var(--fi-warn)', label: `Medium · ${alerts.severity.MEDIUM}` },
                  { color: 'var(--fi-text-dim)', label: `Low · ${alerts.severity.LOW}` }
                ]} />
              </div>
            </Panel>
          </Col>

          <Col span={8}>
            <Panel title="Detection activity" titleNote="last 40 hours">
              <MicroBars data={alerts.history}
                         height={56}
                         alerts={alertPeaks}
                         captions={[traffic.start_label, traffic.end_label]} />
            </Panel>
          </Col>

          <Col span={4}>
            <Panel title="Subsystems">
              <div className="fi-public-subsystems">
                {subsystems.map((s) => (
                  <div key={s.name} className="fi-public-subsystem">
                    <StatusLabel kind={s.status}>{s.name}</StatusLabel>
                    <span className="fi-public-note">{s.note}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </Col>

          <Col span={12}>
            <Panel title="Sensors">
              <div className="fi-public-taps">
                {taps.roster.map((t) => (
                  <div key={t.name} className="fi-public-tap">
                    <StatusLabel kind={t.active ? 'ok' : 'danger'}>{t.name}</StatusLabel>
                    <span className="fi-public-note">{t.location}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </Col>
        </Grid>

        <footer className="fi-public-foot">
          <span>Shared dashboard · aggregate figures only</span>
          <span>nzyme</span>
        </footer>
      </div>
    </Stage>
  )
}
