import React from 'react'

export default function IncompleteConfigurationWarning (props) {
  if (props.show) {
    return (
      <div className="fi-row">
        <div className="fi-col-12">
          <div className="fi-note fi-note-warn fi-mb-0">
            Required settings are missing and marked in red on this page. Please set all variables and
            restart nzyme if required. The configuration dialog will tell you if a restart is required
            or not.
          </div>
        </div>
      </div>
    )
  } else {
    return null
  }
}