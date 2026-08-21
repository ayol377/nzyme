import React from "react";
import {useDialog} from "../../../../ds-ext";

function TrackDetectorConfigModalButton(props) {

  const dialog = useDialog();

  const formSubmitted = props.formSubmitted;
  const onSuccessModalClose = props.onSuccessModalClose;
  const onSubmit = props.onSubmit;
  const disabled = props.disabled;

  if (formSubmitted) {
    return (
        <button type="button" className="fi-btn fi-btn-ok"
                onClick={(e) => { onSuccessModalClose(e); if (dialog) dialog.close(); }}>
          <i className="fa-regular fa-thumbs-up"></i>&nbsp;
          <span>Configuration Saved &#8211; Close Dialog</span>
        </button>
    )
  } else {
    return (
        <button type="button" className="fi-btn fi-btn-light" onClick={onSubmit} disabled={disabled}>
          Save changes
        </button>
    )
  }

}

export default TrackDetectorConfigModalButton;