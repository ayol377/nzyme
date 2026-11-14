import React from 'react'
import { Dropdown, MenuItem } from '../../ds-ext'
import numeral from 'numeral'

function AlertActionMultiSelector (props) {
  const show = props.show
  const selectedRows = props.selectedRows
  const onDeleteSelected = props.onDeleteSelected
  const onResolveSelected = props.onResolveSelected

  // Optional. Actions on every alert that matches the current filters and time range, not only the selected rows.
  const matchingCount = props.matchingCount;
  const onDeleteMatching = props.onDeleteMatching;
  const onResolveMatching = props.onResolveMatching;

  if (!show) {
    return null
  }

  const nothingSelected = selectedRows.length === 0
  const hasMatching = onDeleteMatching && onResolveMatching
  const noneMatching = !matchingCount || matchingCount === 0
  const count = numeral(matchingCount ? matchingCount : 0).format('0,0')

  return (
    <Dropdown
      trigger={({ open, toggle }) => (
        <button className="fi-btn fi-btn-sm fi-btn-ghost" type="button" aria-expanded={open} onClick={toggle}>
          {selectedRows.length} selected …
        </button>
      )}>
      {({ close }) => (
        <React.Fragment>
          <MenuItem disabled={nothingSelected} onClick={(e) => { onResolveSelected(e); close() }}>
            Mark as resolved
          </MenuItem>
          <MenuItem danger disabled={nothingSelected} onClick={(e) => { onDeleteSelected(e); close() }}>
            Delete
          </MenuItem>
          {hasMatching && (
            <React.Fragment>
              <MenuItem disabled={noneMatching} onClick={(e) => { onResolveMatching(e); close() }}>
                Mark all {count} matching as resolved
              </MenuItem>
              <MenuItem danger disabled={noneMatching} onClick={(e) => { onDeleteMatching(e); close() }}>
                Delete all {count} matching
              </MenuItem>
            </React.Fragment>
          )}
        </React.Fragment>
      )}
    </Dropdown>
  )
}

export default AlertActionMultiSelector
