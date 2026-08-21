import React from 'react'
import { Dropdown, MenuItem } from '../../ds-ext'

function AlertActionMultiSelector (props) {
  const show = props.show
  const selectedRows = props.selectedRows
  const onDeleteSelected = props.onDeleteSelected
  const onResolveSelected = props.onResolveSelected

  if (!show) {
    return null
  }

  const nothingSelected = selectedRows.length === 0

  return (
    <Dropdown
      trigger={({ open, toggle }) => (
        <button className="fi-btn fi-btn-sm fi-btn-ghost" type="button" aria-expanded={open} onClick={toggle}>
          {selectedRows.length} selected …
        </button>
      )}>
      {({ close }) => (
        <React.Fragment>
          <MenuItem danger disabled={nothingSelected} onClick={(e) => { onDeleteSelected(e); close() }}>
            Delete
          </MenuItem>
          <MenuItem disabled={nothingSelected} onClick={(e) => { onResolveSelected(e); close() }}>
            Mark as resolved
          </MenuItem>
        </React.Fragment>
      )}
    </Dropdown>
  )
}

export default AlertActionMultiSelector
