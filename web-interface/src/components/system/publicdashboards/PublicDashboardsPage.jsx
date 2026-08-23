import React, { useEffect, useState } from 'react'
import moment from 'moment'

import PublicDashboardService from '../../../services/PublicDashboardService'
import useSelectedTenant from '../tenantselector/useSelectedTenant'
import usePageTitle from '../../../util/UsePageTitle'
import ApiRoutes from '../../../util/ApiRoutes'
import LoadingSpinner from '../../misc/LoadingSpinner'
import {
  Table, Th, Td, EmptyState, Alert, Button, Field, Input, Select, Checkbox, Tooltip
} from '../../../ds-ext'

const service = new PublicDashboardService()

const TYPES = [
  { value: 'WIFI', label: 'WiFi' },
  { value: 'TRAFFIC_MAP', label: 'Traffic map' },
  { value: 'OVERVIEW', label: 'Overview' }
]

function shareUrl (token) {
  return `${window.location.origin}${ApiRoutes.PUBLIC.DASHBOARD(token)}`
}

function CopyLinkButton ({ token, disabled }) {
  const [copied, setCopied] = useState(false)

  const copy = (e) => {
    e.preventDefault()
    navigator.clipboard.writeText(shareUrl(token)).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <Button variant="ghost" onClick={copy} disabled={disabled}>
      {copied ? 'Copied' : 'Copy link'}
    </Button>
  )
}

function CreateShare ({ organizationId, tenantId, onCreated }) {
  const [type, setType] = useState('WIFI')
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [includeIdentities, setIncludeIdentities] = useState(false)
  const [expiresInDays, setExpiresInDays] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    setSaving(true)

    service.createShare(
      organizationId, tenantId, type, title, subtitle || null, [],
      includeIdentities,
      expiresInDays === '' ? null : Number(expiresInDays),
      () => { setSaving(false); setTitle(''); setSubtitle(''); onCreated() },
      () => setSaving(false)
    )
  }

  return (
    <form onSubmit={submit}>
      <div className="fi-row">
        <div className="fi-col-3">
          <Field label="Board">
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
          </Field>
        </div>

        <div className="fi-col-3">
          <Field label="Title" help="Shown at the top of the board.">
            <Input value={title} required
                   onChange={(e) => setTitle(e.target.value)}
                   placeholder="Operations wall" />
          </Field>
        </div>

        <div className="fi-col-3">
          <Field label="Subtitle" help="Optional.">
            <Input value={subtitle}
                   onChange={(e) => setSubtitle(e.target.value)}
                   placeholder="HQ Campus" />
          </Field>
        </div>

        <div className="fi-col-3">
          <Field label="Expires in days" help="Leave empty for a link that never expires.">
            <Input type="number" min="1" value={expiresInDays}
                   onChange={(e) => setExpiresInDays(e.target.value)}
                   placeholder="No expiry" />
          </Field>
        </div>
      </div>

      <div className="fi-row">
        <div className="fi-col-9">
          <Checkbox checked={includeIdentities}
                    onChange={(e) => setIncludeIdentities(e.target.checked)}
                    label="Include client identities" />
          <p className="fi-text-muted">
            Off by default. With it off the board shows counts only. With it on the board carries
            MAC addresses, hostnames and IP addresses, and anyone holding the link sees them.
          </p>
        </div>

        <div className="fi-col-3 fi-text-end">
          <Button type="submit" disabled={saving || title.trim() === ''}>
            {saving ? 'Creating…' : 'Create share'}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default function PublicDashboardsPage () {
  usePageTitle('Public Dashboards')

  const [organizationId, tenantId] = useSelectedTenant()
  const [shares, setShares] = useState(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    setShares(null)
    if (organizationId && tenantId) {
      service.findAllShares(organizationId, tenantId, setShares)
    }
  }, [organizationId, tenantId, revision])

  const reload = () => setRevision((r) => r + 1)

  const toggle = (share) => (e) => {
    e.preventDefault()
    service.setShareEnabled(share.uuid, organizationId, tenantId, !share.enabled, reload)
  }

  const remove = (share) => (e) => {
    e.preventDefault()
    if (!window.confirm(`Delete "${share.title}"? The link stops working immediately.`)) {
      return
    }
    service.deleteShare(share.uuid, organizationId, tenantId, reload)
  }

  const table = () => {
    if (!shares) {
      return <LoadingSpinner />
    }

    if (shares.shares.length === 0) {
      return <EmptyState>No dashboards are shared. Create one above.</EmptyState>
    }

    return (
      <Table>
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Board</Th>
            <Th>Link</Th>
            <Th>Identities</Th>
            <Th>Expires</Th>
            <Th>Last opened</Th>
            <Th>&nbsp;</Th>
          </tr>
        </thead>
        <tbody>
          {shares.shares.map((d) => (
            <tr key={d.uuid}>
              <Td strong>
                {d.enabled
                  ? <a href={ApiRoutes.PUBLIC.DASHBOARD(d.share_token)}
                       target="_blank" rel="noreferrer">{d.title}</a>
                  : <span className="fi-text-muted">{d.title}</span>}
                {d.subtitle && <div className="fi-text-muted">{d.subtitle}</div>}
              </Td>
              <Td>{(TYPES.find((t) => t.value === d.dashboard_type) || {}).label || d.dashboard_type}</Td>
              <Td mono>
                <Tooltip text={shareUrl(d.share_token)}>
                  <span>{d.share_token.slice(0, 8)}…{d.share_token.slice(-4)}</span>
                </Tooltip>
              </Td>
              <Td>
                {d.include_identities
                  ? <span className="fi-chip" data-tone="warn">Included</span>
                  : <span className="fi-chip">Counts only</span>}
              </Td>
              <Td>{d.expires_at ? moment(d.expires_at).format() : 'Never'}</Td>
              <Td>{d.last_accessed_at ? moment(d.last_accessed_at).fromNow() : 'Never'}</Td>
              <Td>
                <CopyLinkButton token={d.share_token} disabled={!d.enabled} />{' '}
                <Button variant="ghost" onClick={toggle(d)}>
                  {d.enabled ? 'Revoke' : 'Restore'}
                </Button>{' '}
                <Button variant="ghost" onClick={remove(d)}>Delete</Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    )
  }

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <h1>Public Dashboards</h1>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <Alert kind="warning">
            The token in the link is the entire credential. Anyone who has the link — including
            anyone it is forwarded to — can open the board without signing in, until the share is
            revoked. Revoked and unknown links answer identically, so a dead link cannot be told
            apart from one that never existed.
          </Alert>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>Share a dashboard</h3>
              <CreateShare organizationId={organizationId}
                           tenantId={tenantId}
                           onCreated={reload} />
            </div>
          </div>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>Shared dashboards</h3>
              {table()}
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )
}
