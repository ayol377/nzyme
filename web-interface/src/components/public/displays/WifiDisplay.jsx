import React from 'react'
import numeral from 'numeral'
import moment from 'moment'

import SignalBars from './SignalBars'
import { deviceKind, deviceIcon, deviceLabel } from '../../../util/DeviceKind'

/**
 * WiFi board, sized for a wall.
 *
 * Read at three distances. From across the room: one figure, and whether the
 * exception rail is showing anything. From the middle of the room: which
 * network. From the desk: the rows.
 */
export default function WifiDisplay ({ data }) {
  const networks = data.networks || []
  const clients = data.clients || []

  const unexpected = clients.filter((c) => !c.expected_bssid)
  const hasUnexpected = data.total_unexpected_clients > 0
  const accessPoints = networks.reduce((sum, n) => sum + n.bssid_count, 0)

  const label = (c) => c.client_name || c.client_hostname || c.client_mac

  const kindOf = (c) => deviceKind({
    hostname: c.client_hostname,
    name: c.client_name,
    vendor: c.client_oui
  })

  return (
    <div className="fi-wall-body">
      <div className="fi-wall-lede">
        <div className="fi-wall-hero-figure fi-wall-glass">
          <span className="fi-wall-hero-value">
            {numeral(data.total_clients).format('0,0')}
          </span>
          <span className="fi-wall-hero-label">Clients connected</span>
        </div>

        <div className="fi-wall-rail fi-wall-glass">
          <div className={'fi-wall-rail-item' + (hasUnexpected ? ' danger' : '')}>
            <span className="fi-wall-rail-value">
              {numeral(data.total_unexpected_clients).format('0,0')}
            </span>
            <span className="fi-wall-rail-label">On unexpected access points</span>
          </div>

          <div className="fi-wall-rail-item">
            <span className="fi-wall-rail-value">{networks.length}</span>
            <span className="fi-wall-rail-label">Networks monitored</span>
          </div>

          <div className="fi-wall-rail-item">
            <span className="fi-wall-rail-value">
              {numeral(accessPoints).format('0,0')}
            </span>
            <span className="fi-wall-rail-label">Access points seen</span>
          </div>
        </div>
      </div>

      {/* Usually one quiet line. It fills only when there is something to walk
          over and look at, which is the whole point of a board on a wall. */}
      <div className={'fi-wall-exceptions' + (hasUnexpected ? ' raised' : '')}>
        <span className="fi-wall-exceptions-label">
          {hasUnexpected ? 'On access points their network does not list' : 'No clients on unexpected access points'}
        </span>

        {unexpected.length > 0 && (
          <div className="fi-wall-exceptions-list">
            {unexpected.slice(0, 8).map((c, i) => (
              <span className="fi-wall-exception" key={`${c.client_mac}-${i}`}>
                <span className="fi-wall-exception-who">
                  <i className={`fa-solid ${deviceIcon(kindOf(c))} fi-row-icon`} />
                  {label(c)}
                </span>
                <span className="fi-wall-exception-where">{c.ssid}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="fi-wall-split">
        <section className="fi-wall-panel fi-wall-glass">
          <h2 className="fi-wall-panel-title">Networks</h2>

          <div className="fi-wall-networks">
            {networks.map((n) => (
              <div key={n.ssid}
                   className={'fi-wall-network' + (n.unexpected_client_count > 0 ? ' danger' : '')}>
                <span className="fi-wall-network-ssid">{n.ssid}</span>
                <span className="fi-wall-network-count">
                  {numeral(n.client_count).format('0,0')}
                </span>
                <span className="fi-wall-network-meta">
                  {numeral(n.bssid_count).format('0,0')} access
                  point{n.bssid_count === 1 ? '' : 's'}
                  {n.unexpected_client_count > 0 &&
                    ` · ${numeral(n.unexpected_client_count).format('0,0')} unexpected`}
                </span>
              </div>
            ))}

            {networks.length === 0 && (
              <p className="fi-wall-empty">No networks are being monitored.</p>
            )}
          </div>
        </section>

        <section className="fi-wall-panel fi-wall-glass">
          <h2 className="fi-wall-panel-title">Connected clients</h2>

          {clients.length > 0
            ? (
              <div className="fi-wall-table-wrap">
              <table className="fi-wall-table">
                <thead>
                  <tr>
                    <th className="w-client">Client</th>
                    <th className="w-ap">Access point</th>
                    <th className="w-net">Network</th>
                    <th className="num">Signal</th>
                    <th className="num">Seen</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((c, i) => (
                    <tr key={`${c.client_mac}-${c.bssid}-${i}`}
                        className={c.expected_bssid ? '' : 'danger'}>
                      <td>
                        {/* The name if anything knows one, with the address kept
                            underneath as the thing you can go and search for.
                            The icon is inferred from vendor and hostname, so it
                            is a hint, not a claim — hence the title. */}
                        <span className="fi-wall-name">
                          <i className={`fa-solid ${deviceIcon(kindOf(c))} fi-row-icon`}
                             title={deviceLabel(kindOf(c))} />
                          {label(c)}
                        </span>
                        {(c.client_name || c.client_hostname) && (
                          <span className="fi-wall-sub-mac">
                            {c.client_ip_address || c.client_mac}
                          </span>
                        )}
                      </td>
                      <td>
                        <span className="fi-wall-name">
                          <i className="fa-solid fa-tower-cell fi-row-icon" title="Access point" />
                          {c.bssid_name || c.bssid}
                        </span>
                        {c.bssid_name && <span className="fi-wall-sub-mac">{c.bssid}</span>}
                      </td>
                      <td>{c.ssid}</td>
                      <td className="num">
                        <span className="fi-signal-cell">
                          <SignalBars dbm={c.signal_strength_average} />
                          {c.signal_strength_average === null || c.signal_strength_average === undefined
                            ? '–'
                            : numeral(c.signal_strength_average).format('0')}
                        </span>
                      </td>
                      <td className="num">{moment(c.last_seen).fromNow(true)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              )
            : (
              <p className="fi-wall-empty">
                This board shows counts only. Client identities are withheld unless the share was
                created to include them.
              </p>
              )}
        </section>
      </div>
    </div>
  )
}
