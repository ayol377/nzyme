import React from "react";

export default function TapConfiguration({configuration}) {

  if (!configuration || configuration === "{}") {
    return <div className="fi-note fi-note-info fi-mb-0">This tap is not reporting configuration information.</div>
  }

  return (
      <pre>
        {JSON.stringify(JSON.parse(configuration), null, 2)}
      </pre>
  )

}