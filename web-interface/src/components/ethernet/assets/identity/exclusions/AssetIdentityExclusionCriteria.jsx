import React from "react";
import {typeTitle} from "./AssetIdentityExclusionForm";

export default function AssetIdentityExclusionCriteria({exclusion}) {

  return (
    <React.Fragment>
      <span className="fi-nowrap">
        {exclusion.mac_is_prefix ? "Vendor prefix" : "MAC"}{' '}
        <span className="machine-data">{exclusion.mac}</span>
      </span>
      {exclusion.types && exclusion.types.length > 0 ?
        <React.Fragment>
          <span className="fi-text-muted"> and </span>
          <span className="fi-nowrap">Types {exclusion.types.map((t) => typeTitle(t)).join(", ")}</span>
        </React.Fragment>
        : <span className="fi-text-muted"> (all detection types)</span>}
    </React.Fragment>
  )

}
