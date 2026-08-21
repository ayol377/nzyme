import React, {useState} from 'react';

export default function ProbeRequestForm(props) {

  const onSubmit = props.onSubmit;
  const submitText = props.submitText;
  const [ssid, setSsid] = useState(props.ssid ? props.ssid : "");
  const [notes, setNotes] = useState(props.notes ? props.notes : "");

  const updateValue = function(e, setter) {
    setter(e.target.value);
  }

  const formIsReady = function() {
    return ssid && ssid.trim().length > 0
  }

  const submit = function(e) {
    e.preventDefault();
    onSubmit(ssid, notes);
  }

  return (
      <form>
        <div className="fi-mb-3">
          <label htmlFor="ssid" className="fi-label">SSID</label>
          <input type="text" className="fi-input" id="ssid" aria-describedby="ssid"
                 value={ssid} onChange={(e) => { updateValue(e, setSsid) }} />
          <div className="fi-help">The SSID in probe requests to monitor for.</div>
        </div>

        <div className="fi-mb-3">
          <label htmlFor="notes" className="fi-label">Notes <small>Optional</small></label>
          <textarea className="fi-input" id="notes" rows="3"
                    value={notes} onChange={(e) => { updateValue(e, setNotes) }} />
          <div className="fi-help">
            Optional notes that may help you or others understand why this SSID is monitored.
          </div>
        </div>

        <button className="fi-btn fi-btn-sm fi-btn-light" onClick={submit} disabled={!formIsReady()}>
          {submitText}
        </button>
      </form>
  )

}