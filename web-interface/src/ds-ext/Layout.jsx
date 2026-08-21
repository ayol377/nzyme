import React from 'react'

/** 12-column scene grid. Replaces the Bootstrap row/col pair with a
 *  CSS grid that collapses to a single column below 900px. */
export function Grid ({ children, gap, className, style }) {
  return (
    <div className={`fi-grid${className ? ` ${className}` : ''}`} data-gap={gap} style={style}>
      {children}
    </div>
  )
}

/** A grid cell. `span` is 1–12 and applies at >=900px; below that every
 *  cell is full width. */
export function Col ({ span = 12, children, className, style }) {
  return (
    <div className={`fi-col${className ? ` ${className}` : ''}`} data-span={String(span)} style={style}>
      {children}
    </div>
  )
}

/** Page canvas. `narrow` mirrors nzyme's existing narrow-mode preference. */
export function Page ({ narrow, children, className }) {
  return (
    <div className={`fi-page${className ? ` ${className}` : ''}`} data-narrow={narrow ? 'true' : undefined}>
      {children}
    </div>
  )
}

export function PageHeader ({ title, subtitle, actions, crumbs }) {
  return (
    <header className="fi-pagehead">
      <div style={{ minWidth: 0 }}>
        {crumbs}
        <h1 className="fi-pagehead-title">{title}</h1>
        {subtitle && <p className="fi-pagehead-sub">{subtitle}</p>}
      </div>
      {actions && <div className="fi-pagehead-actions">{actions}</div>}
    </header>
  )
}

/** Quiet mono trail. `items` is [{label, href}] — the last entry renders
 *  as the current location and is never a link. */
export function Breadcrumbs ({ items }) {
  if (!items || items.length === 0) return null

  return (
    <nav className="fi-crumbs" aria-label="Breadcrumb">
      {items.map((item, i) => {
        const last = i === items.length - 1
        return (
          <React.Fragment key={`${item.label}-${i}`}>
            {i > 0 && <span className="fi-crumbs-sep" aria-hidden="true">/</span>}
            {last || !item.href
              ? <span className="fi-crumbs-current" aria-current={last ? 'page' : undefined}>{item.label}</span>
              : item.link ? item.link : <a href={item.href}>{item.label}</a>}
          </React.Fragment>
        )
      })}
    </nav>
  )
}
