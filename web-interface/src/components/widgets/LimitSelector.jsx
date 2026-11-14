import React from 'react'
import { Dropdown, MenuItem } from '../../ds-ext'

const LIMITS = [10, 25, 50, 100]

function LimitSelector (props) {
  const limit = props.limit
  const setLimit = props.setLimit
  const style = props.style

  // Histograms with a fixed set of rows have no limit to select.
  if (!setLimit) {
    return null;
  }

  return (
    <span style={style}>
      <Dropdown
        trigger={({ open, toggle }) => (
          <button className="fi-btn fi-btn-ghost fi-btn-sm" type="button" aria-expanded={open} onClick={toggle}>
            Limit: {limit}
          </button>
        )}>
        {({ close }) => LIMITS.map((l) => (
          <MenuItem key={l} active={l === limit} onClick={() => { setLimit(l); close() }}>
            Limit {l}
          </MenuItem>
        ))}
      </Dropdown>
    </span>
  )
}

export const DEFAULT_LIMIT = 10
export default LimitSelector
