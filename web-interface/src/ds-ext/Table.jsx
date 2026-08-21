import React from 'react'

/** Hairline data table in the DS idiom: mono column heads, no zebra,
 *  hover raises the row's ink rather than painting a band.
 *
 *  Low-level on purpose — pass normal <tr>/<td> children so existing
 *  nzyme row renderers port over without restructuring.
 */
export function Table ({ children, dense, className }) {
  return (
    <div className="fi-dt-wrap">
      <table className={`fi-dt${className ? ` ${className}` : ''}`} data-dense={dense ? 'true' : undefined}>
        {children}
      </table>
    </div>
  )
}

/** Column head. `numeric` right-aligns; `sort` makes it a sort control. */
export function Th ({ children, numeric, sort, className }) {
  if (!sort) {
    return <th data-num={numeric ? 'true' : undefined} className={className}>{children}</th>
  }

  const { active, direction, onSort } = sort

  return (
    <th data-num={numeric ? 'true' : undefined} className={className}>
      <button type="button" className="fi-dt-sort" data-active={active ? 'true' : undefined} onClick={onSort}>
        {children}
        <span className="fi-dt-sort-arrow" aria-hidden="true">
          {active ? (direction === 'asc' ? '▲' : '▼') : '▽'}
        </span>
      </button>
    </th>
  )
}

/** Cell. `numeric` right-aligns, `strong` lifts the ink to primary,
 *  `mono` switches to the micro-numeric face for IDs, MACs and times. */
export function Td ({ children, numeric, strong, mono, colSpan, className, ...rest }) {
  return (
    <td
      colSpan={colSpan}
      data-num={numeric ? 'true' : undefined}
      data-strong={strong ? 'true' : undefined}
      className={`${mono ? 'fi-dt-mono' : ''}${className ? ` ${className}` : ''}`.trim() || undefined}
      {...rest}>
      {children}
    </td>
  )
}

export function EmptyState ({ children }) {
  return <div className="fi-empty">{children}</div>
}

/** Page control. Renders a windowed range around the current page with
 *  elided gaps, matching the mono/light-pill vocabulary. */
export function Pagination ({ page, totalPages, onPage, window: win = 2 }) {
  if (!totalPages || totalPages < 2) return null

  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - win && i <= page + win)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <nav className="fi-pager" aria-label="Pagination">
      <button type="button" className="fi-pager-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>‹</button>
      {pages.map((p, i) => p === '…'
        ? <span key={`gap-${i}`} className="fi-pager-gap">…</span>
        : (
          <button
            key={p}
            type="button"
            className="fi-pager-btn"
            aria-current={p === page ? 'true' : undefined}
            onClick={() => onPage(p)}>
            {p}
          </button>
          ))}
      <button type="button" className="fi-pager-btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>›</button>
    </nav>
  )
}
