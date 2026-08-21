import React from 'react'
import { useDialog } from '../../../ds-ext'

// ATTENTION: This component is not only used in the default configuration modals.

function ConfigurationCloseButton (props) {
  const dialog = useDialog()

  if (props.submittedSuccessfully) {
    return null
  }

  const onClick = () => {
    if (props.onClick) props.onClick()
    if (dialog) dialog.close()
  }

  return (
    <button type="button"
            className="fi-btn fi-btn-ghost"
            onClick={onClick}
            disabled={props.submitting}>
      Cancel
    </button>
  )
}

export default ConfigurationCloseButton
