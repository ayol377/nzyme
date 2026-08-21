import React, { useEffect, useState } from 'react'

import PublicDashboardService from '../../../services/PublicDashboardService'
import ApiRoutes from '../../../util/ApiRoutes'
import usePageTitle from '../../../util/UsePageTitle'
import LoadingSpinner from '../../misc/LoadingSpinner'
import {
  PageHeader, Breadcrumbs, Panel, Grid, Col, Table, Th, Td, EmptyState,
  Button, Alert, Chip, Tooltip
} from '../../../ds-ext'

const publicDashboardService = new PublicDashboardService()

/** The share link a viewer would be given. */
function shareUrl (token) {
  return `${window.location.origin}${ApiRoutes.PUBLIC.DASHBOARD(token)}`
}

function CopyLinkButton ({ token, disabled }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    const url = shareUrl(token)

    // The clipboard API needs a secure context; fall back to a selection.
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(() => setCopied(true))
    } else {
      const field = document.createElement('textarea')
      field.value = url
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      try { document.execCommand('copy'); setCopied(true) } finally { field.remove() }
    }

    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button variant="ghost" onClick={copy} disabled={disabled}
            icon={<i className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'} />}>
      {copied ? 'Copied' : 'Copy link'}
    </Button>
  )
}

export default function PublicDashboardsPage () {
  usePageTitle('Public Dashboards')

  const [shares, setShares] = useState(null)

  useEffect(() => {
    publicDashboardService.findAllShares(setShares)
  }, [])

  if (!shares) {
    return <LoadingSpinner />
  }

  const live = shares.dashboards.filter((d) => !d.revoked)

  return (
    <React.Fragment>
      <PageHeader
        crumbs={<Breadcrumbs items={[
          { label: 'System', href: ApiRoutes.SYSTEM.CLUSTER.INDEX },
          { label: 'Public dashboards' }
        ]} />}
        title="Public dashboards"
        subtitle="Read-only boards that anyone holding the link can open, with no sign-in."
        actions={<Button variant="light" icon={<i className="fa-solid fa-plus" />}>New dashboard</Button>} />

      <Grid>
        <Col span={12}>
          <Alert kind="warn">
            A share link is the only credential. Anyone who has it — including anyone it is
            forwarded to — can read the dashboard until the share is revoked. Public dashboards
            carry aggregate figures only: no MAC addresses, client identities or per-device rows.
          </Alert>
        </Col>

        <Col span={12}>
          <Panel title="Shares" titleNote={`${live.length} live`}>
            {shares.dashboards.length === 0
              ? <EmptyState>No public dashboards have been created.</EmptyState>
              : (
                <Table>
                  <thead>
                    <tr>
                      <Th>Title</Th>
                      <Th>Token</Th>
                      <Th>Created</Th>
                      <Th>Last viewed</Th>
                      <Th numeric>Views</Th>
                      <Th>Status</Th>
                      <Th />
                    </tr>
                  </thead>
                  <tbody>
                    {shares.dashboards.map((d) => (
                      <tr key={d.token}>
                        <Td strong>
                          {d.revoked
                            ? d.title
                            : <a href={ApiRoutes.PUBLIC.DASHBOARD(d.token)} target="_blank" rel="noreferrer">{d.title}</a>}
                          <div className="fi-share-token">{d.subtitle}</div>
                        </Td>
                        <Td mono>
                          <Tooltip text={shareUrl(d.token)}>
                            <span>{d.token.slice(0, 8)}…{d.token.slice(-4)}</span>
                          </Tooltip>
                        </Td>
                        <Td mono>{new Date(d.created_at).toLocaleDateString()}</Td>
                        <Td mono>{new Date(d.last_viewed_at).toLocaleString()}</Td>
                        <Td numeric mono>{d.view_count.toLocaleString()}</Td>
                        <Td>
                          {d.revoked
                            ? <Chip tone="danger">Revoked</Chip>
                            : <Chip tone="ok">Live</Chip>}
                        </Td>
                        <Td>
                          <div className="fi-share-link">
                            <CopyLinkButton token={d.token} disabled={d.revoked} />
                            {!d.revoked && <Button variant="text">Revoke</Button>}
                          </div>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                )}
          </Panel>
        </Col>
      </Grid>
    </React.Fragment>
  )
}
