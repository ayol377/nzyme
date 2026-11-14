import React from 'react'

function RestartRequired (props) {
  if (props.required) {
    return (
            <div className="fi-note fi-note-warn fi-mt-2">
                Changing this value <strong>does require a restart of Nzyme</strong> to take effect.
            </div>
    )
  } else {
    return (
            <div className="fi-note fi-note-primary fi-mt-2">
                Changing this value does <strong>not</strong> require a restart of Nzyme to take effect.
            </div>
    )
  }
}

export default RestartRequired
