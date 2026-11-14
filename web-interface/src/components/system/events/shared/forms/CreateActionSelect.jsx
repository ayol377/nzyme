import React from "react";

function CreateActionSelect(props) {

  const type = props.type;
  const setType = props.setType;

  return (
      <React.Fragment>
        <label htmlFor="actiontype" className="fi-label">Action Type</label>
        <select id="actiontype"
                className="fi-select"
                value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Please select an action type</option>
          <option value="email">Send email</option>
          <option value="webhook">Call Webhook</option>
          <option value="syslog">Send Syslog Message</option>
          <option value="telegram">Send Telegram Message</option>
          <option value="sentinelone">Send to SentinelOne Data Lake</option>
          <option value="sentinelone-uam">Raise in SentinelOne Unified Alerts</option>
        </select>
      </React.Fragment>
  )

}

export default CreateActionSelect;