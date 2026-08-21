import React from 'react'
import { useDialog } from '../../../ds-ext'

// ATTENTION: This component is not only used in the default configuration modals.

function ConfigurationSubmitButton (props) {
  const dialog = useDialog()

  if (props.submittedSuccessfully) {
    const onFinished = () => {
      if (props.onFinishedClick) props.onFinishedClick()
      if (dialog) dialog.close()
    }

    return (
      <button type="button"
              onClick={onFinished}
              className="fi-btn fi-btn-ok configuration-submitted">
        <i className="fa-regular fa-thumbs-up"></i>&nbsp;
        <span>Configuration saved &#8211; close dialog</span>
      </button>
    )
  }

  return (
    <button type="button"
            className="fi-btn fi-btn-light configuration-submit"
            onClick={props.onClick}
            disabled={props.disabled}>
      {props.submitting
        ? <span><i className="fa-solid fa-circle-notch fa-spin"></i> &nbsp;Saving …</span>
        : 'Save changes'}
    </button>
  )
}

export default ConfigurationSubmitButton
