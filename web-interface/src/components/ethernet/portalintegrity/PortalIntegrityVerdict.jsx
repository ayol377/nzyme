import React from "react";

export default function PortalIntegrityVerdict({verdict, setFilters}) {

  const format = () => {
    switch (verdict) {
      case "OK":
        return <span className="fi-text-ok">OK</span>
      case "MISSING":
        return <span className="fi-text-danger">Missing</span>
      case "MISMATCH":
        return <span className="fi-text-danger">Mismatch</span>
      case "INCONCLUSIVE":
        return <span className="fi-text-warn">Inconclusive</span>
      case "NONE":
      default:
        return <span className="fi-text-muted">n/a</span>
    }
  }

  return (
    <>
      {format()}

      {setFilters ? "" : null}
    </>
  )

}