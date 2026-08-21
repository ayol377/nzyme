import React from 'react'

/** Banner. The kind drives only the 3px mark — the surface itself stays
 *  colorless, per the DS rule that color belongs to data and status. */
export function Alert ({ kind = 'info', children, className }) {
  return (
    <div className={`fi-alert${className ? ` ${className}` : ''}`} data-kind={kind} role={kind === 'danger' ? 'alert' : undefined}>
      <span className="fi-alert-mark" aria-hidden="true" />
      <div className="fi-alert-body">{children}</div>
    </div>
  )
}

/** Small pill for tags, counts and identifiers. */
export function Chip ({ tone, mono, onRemove, children, ...rest }) {
  return (
    <span className="fi-chip" data-tone={tone} data-mono={mono ? 'true' : undefined} {...rest}>
      {children}
      {onRemove && <button type="button" onClick={onRemove} aria-label="Remove">×</button>}
    </span>
  )
}

export function KeyValue ({ children, className, style }) {
  return <dl className={`fi-kv${className ? ` ${className}` : ''}`} style={style}>{children}</dl>
}

export function Code ({ block, children, className }) {
  const Tag = block ? 'pre' : 'code'
  return <Tag className={`fi-code${className ? ` ${className}` : ''}`}>{children}</Tag>
}

export function Spinner ({ size }) {
  return <span className="fi-spinner" data-size={size} role="status" aria-label="Loading" />
}

export function Loading ({ children = 'Loading' }) {
  return (
    <div className="fi-loading">
      <Spinner />
      <span>{children}</span>
    </div>
  )
}

/** Hover/focus tooltip. Kept uncontrolled so it can wrap anything. */
export function Tooltip ({ text, children }) {
  const [open, setOpen] = React.useState(false)

  return (
    <span
      className="fi-tip"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}>
      {children}
      {open && <span className="fi-tip-bubble" role="tooltip">{text}</span>}
    </span>
  )
}
