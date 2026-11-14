/* global window, navigator, setTimeout */
import React, { useEffect, useState } from 'react'
import moment from 'moment'

import PublicDashboardService from '../../../services/PublicDashboardService'
import useSelectedTenant from '../tenantselector/useSelectedTenant'
import usePageTitle from '../../../util/UsePageTitle'
import ApiRoutes from '../../../util/ApiRoutes'
import LoadingSpinner from '../../misc/LoadingSpinner'
import {
  Table, Th, Td, EmptyState, Alert, Button, Field, Input, Select, Checkbox, Modal
} from '../../../ds-ext'

const service = new PublicDashboardService()

const TYPES = [
  { value: 'WIFI', label: 'WiFi' },
  { value: 'TRAFFIC_MAP', label: 'Traffic map' },
  { value: 'OVERVIEW', label: 'Overview' }
]

function boardUrl (token, key) {
  return `${window.location.origin}${ApiRoutes.PUBLIC.DASHBOARD(token)}#key=${key}`
}

function CopyButton ({ text }) {
  const [copied, setCopied] = useState(false)

  // The clipboard API exists only in secure contexts and may be refused; a refusal leaves the key in its
  // read-only field to be selected and copied by hand, rather than surfacing as an unhandled error.
  const copy = (e) => {
    e.preventDefault()
    if (!navigator.clipboard) {
      return
    }
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }

  return <Button variant="ghost" onClick={copy}>{copied ? 'Copied' : 'Copy'}</Button>
}

/** Shows a display's key and its board links, once: the key cannot be read back later. */
function KeyReveal ({ revealed, boards, onDone }) {
  if (!revealed) {
    return null
  }

  const granted = boards.filter((b) => revealed.display.shares.includes(b.uuid))

  return (
    <Modal open onClose={onDone} title={`Key for ${revealed.display.name}`}
           footer={<Button onClick={onDone}>Done</Button>}>
      <Alert kind="warning">
        This is the only time the key is shown. Put the links on the screen now, or rotate the key later
        to get a new one.
      </Alert>

      <Field label="Display key">
        <div className="fi-flex fi-items-center fi-gap-2">
          <Input readOnly value={revealed.key} className="fi-mono" />
          <CopyButton text={revealed.key} />
        </div>
      </Field>

      {granted.length === 0
        ? <p className="fi-text-muted">This display may not show any boards yet. Edit it to grant some.</p>
        : granted.map((b) => (
          <Field key={b.uuid} label={b.title}>
            <div className="fi-flex fi-items-center fi-gap-2">
              <Input readOnly value={boardUrl(b.share_token, revealed.key)} className="fi-mono" />
              <CopyButton text={boardUrl(b.share_token, revealed.key)} />
            </div>
          </Field>
        ))}
    </Modal>
  )
}

/** Name and granted boards of a display, for creating and editing it. */
function DisplayForm ({ boards, initialName = '', initialShares = [], submitLabel, onSubmit, saving }) {
  const [name, setName] = useState(initialName)
  const [shares, setShares] = useState(initialShares)

  const toggle = (uuid) => (e) => setShares(e.target.checked
    ? [...shares, uuid]
    : shares.filter((s) => s !== uuid))

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(name.trim(), shares) }}>
      <Field label="Name" help="Where the screen is, so a key can be rotated for the right one.">
        <Input value={name} required onChange={(e) => setName(e.target.value)} placeholder="NOC wall 1" />
      </Field>

      <Field label="Boards it may show">
        {boards.length === 0
          ? <p className="fi-text-muted">Create a board first.</p>
          : boards.map((b) => (
            <Checkbox key={b.uuid} checked={shares.includes(b.uuid)} onChange={toggle(b.uuid)}
                      label={`${b.title} (${typeLabel(b.dashboard_type)})`} />
          ))}
      </Field>

      <Button type="submit" disabled={saving || name.trim() === ''}>{saving ? 'Saving…' : submitLabel}</Button>
    </form>
  )
}

function typeLabel (type) {
  return (TYPES.find((t) => t.value === type) || {}).label || type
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
          <Field label="Expires in days" help="Leave empty for a board that never expires.">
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
            MAC addresses, hostnames and IP addresses, and every display allowed to show it sees them.
          </p>
        </div>

        <div className="fi-col-3 fi-text-end">
          <Button type="submit" disabled={saving || title.trim() === ''}>
            {saving ? 'Creating…' : 'Create board'}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default function PublicDashboardsPage () {
  usePageTitle('Dashboards & displays')

  const [organizationId, tenantId] = useSelectedTenant()
  const [shares, setShares] = useState(null)
  const [displays, setDisplays] = useState(null)
  const [revision, setRevision] = useState(0)

  const [creatingDisplay, setCreatingDisplay] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [revealed, setRevealed] = useState(null)

  useEffect(() => {
    setShares(null)
    setDisplays(null)
    if (organizationId && tenantId) {
      service.findAllShares(organizationId, tenantId, setShares)
      service.findAllDisplays(organizationId, tenantId, setDisplays)
    }
  }, [organizationId, tenantId, revision])

  const reload = () => setRevision((r) => r + 1)
  const boards = shares ? shares.shares : []

  const toggle = (share) => (e) => {
    e.preventDefault()
    service.setShareEnabled(share.uuid, organizationId, tenantId, !share.enabled, reload)
  }

  const removeBoard = (share) => (e) => {
    e.preventDefault()
    if (!window.confirm(`Delete "${share.title}"? Every display stops showing it immediately.`)) {
      return
    }
    service.deleteShare(share.uuid, organizationId, tenantId, reload)
  }

  const createDisplay = (name, granted) => {
    setSaving(true)
    service.createDisplay(organizationId, tenantId, name, granted, (created) => {
      setSaving(false)
      setCreatingDisplay(false)
      setRevealed(created)
      reload()
    }, () => setSaving(false))
  }

  const updateDisplay = (name, granted) => {
    setSaving(true)
    service.updateDisplay(editing.uuid, organizationId, tenantId, name, granted, () => {
      setSaving(false)
      setEditing(null)
      reload()
    }, () => setSaving(false))
  }

  const rotate = (display) => (e) => {
    e.preventDefault()
    if (!window.confirm(`Rotate the key of "${display.name}"? Its current links stop working immediately.`)) {
      return
    }
    service.rotateDisplayKey(display.uuid, organizationId, tenantId, (rotated) => {
      setRevealed(rotated)
      reload()
    })
  }

  const removeDisplay = (display) => (e) => {
    e.preventDefault()
    if (!window.confirm(`Delete "${display.name}"? Its screen stops showing boards immediately.`)) {
      return
    }
    service.deleteDisplay(display.uuid, organizationId, tenantId, reload)
  }

  const boardsTable = () => {
    if (!shares) {
      return <LoadingSpinner />
    }

    if (boards.length === 0) {
      return <EmptyState>No boards yet. Create one above.</EmptyState>
    }

    return (
      <Table>
        <thead>
          <tr>
            <Th>Title</Th>
            <Th>Board</Th>
            <Th>Identities</Th>
            <Th>Expires</Th>
            <Th>Last opened</Th>
            <Th>&nbsp;</Th>
          </tr>
        </thead>
        <tbody>
          {boards.map((d) => (
            <tr key={d.uuid}>
              <Td strong>
                <span className={d.enabled ? undefined : 'fi-text-muted'}>{d.title}</span>
                {d.subtitle && <div className="fi-text-muted">{d.subtitle}</div>}
                {!d.enabled && <div className="fi-text-muted">Disabled</div>}
              </Td>
              <Td>{typeLabel(d.dashboard_type)}</Td>
              <Td>
                {d.include_identities
                  ? <span className="fi-chip" data-tone="warn">Included</span>
                  : <span className="fi-chip">Counts only</span>}
              </Td>
              <Td>{d.expires_at ? moment(d.expires_at).format() : 'Never'}</Td>
              <Td>{d.last_accessed_at ? moment(d.last_accessed_at).fromNow() : 'Never'}</Td>
              <Td>
                <Button variant="ghost" onClick={toggle(d)}>{d.enabled ? 'Disable' : 'Enable'}</Button>
                <Button variant="ghost" onClick={removeBoard(d)}>Delete</Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    )
  }

  const displaysTable = () => {
    if (!displays) {
      return <LoadingSpinner />
    }

    if (displays.displays.length === 0) {
      return <EmptyState>No displays yet. A board shows nowhere until a display may show it.</EmptyState>
    }

    return (
      <Table>
        <thead>
          <tr>
            <Th>Name</Th>
            <Th>Boards</Th>
            <Th>Key created</Th>
            <Th>Last used</Th>
            <Th>&nbsp;</Th>
          </tr>
        </thead>
        <tbody>
          {displays.displays.map((d) => (
            <tr key={d.uuid}>
              <Td strong>{d.name}</Td>
              <Td>
                {d.shares.length === 0
                  ? <span className="fi-text-muted">None</span>
                  : boards.filter((b) => d.shares.includes(b.uuid)).map((b) => b.title).join(', ')}
              </Td>
              <Td>{moment(d.key_created_at).fromNow()}</Td>
              <Td>{d.last_used_at ? moment(d.last_used_at).fromNow() : 'Never'}</Td>
              <Td>
                <Button variant="ghost" onClick={() => setEditing(d)}>Edit</Button>
                <Button variant="ghost" onClick={rotate(d)}>Rotate key</Button>
                <Button variant="ghost" onClick={removeDisplay(d)}>Delete</Button>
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
          <h1>Dashboards &amp; displays</h1>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <Alert kind="info">
            A board is shown by a display: an identity for one screen, with a key that cannot log in and
            may show only the boards you grant it. The key goes in the board link, after <span className="fi-mono">#key=</span>,
            and is shown once, when the display is created or its key rotated. Rotate or delete a display to
            take its screen off the air.
          </Alert>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>Create a board</h3>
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
              <h3>Boards</h3>
              {boardsTable()}
            </div>
          </div>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <div className="fi-flex fi-items-center fi-justify-between">
                <h3 className="fi-mb-0">Displays</h3>
                <Button onClick={() => setCreatingDisplay(true)} disabled={!shares}>Create display</Button>
              </div>
              <div className="fi-mt-3">{displaysTable()}</div>
            </div>
          </div>
        </div>
      </div>

      <Modal open={creatingDisplay} onClose={() => setCreatingDisplay(false)} title="Create display">
        <DisplayForm boards={boards} submitLabel="Create display" saving={saving} onSubmit={createDisplay} />
      </Modal>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing ? `Edit ${editing.name}` : ''}>
        {editing && (
          <DisplayForm key={editing.uuid} boards={boards} initialName={editing.name}
                       initialShares={editing.shares} submitLabel="Save" saving={saving} onSubmit={updateDisplay} />
        )}
      </Modal>

      <KeyReveal revealed={revealed} boards={boards} onDone={() => setRevealed(null)} />
    </React.Fragment>
  )
}
