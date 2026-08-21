import React, {useEffect, useState} from "react";
import TapsService from "../../services/TapsService";
import LoadingSpinner from "../misc/LoadingSpinner";
import useSelectedTenant from "../system/tenantselector/useSelectedTenant";

const tapsService = new TapsService();

function InlineTapSelector(props) {

  const [organizationId, tenantId] = useSelectedTenant();
  const onTapSelected = props.onTapSelected;

  const [selectedTapUuid, setSelectedTapUuid] = useState("");
  const [taps, setTaps] = useState(null);

  useEffect(() => {
    tapsService.findAllTapsHighLevel(organizationId, tenantId, (response) => {
      setTaps(response.data.taps);
    })
  }, [organizationId, tenantId]);

  useEffect(() => {
    if (taps && taps.length > 0) {
      setSelectedTapUuid(taps[0].uuid);
      onTapSelected(taps[0].uuid);
    }
  }, [taps]);

  if (taps && taps.length === 0) {
    return (
        <div className="fi-note fi-note-warn fi-mt-3 fi-mb-0">
          You have no Nzyme taps. You need Nzyme taps to perform the selected action.
        </div>
    )
  }

  if (!selectedTapUuid) {
    return (
        <div className="fi-mt-4">
          <LoadingSpinner />
        </div>
    )
  }

  return (
      <React.Fragment>
        <div className="fi-inputgroup">
          <span className="fi-inputgroup-text">Select Tap:</span>
          <select className="fi-select"
                  name="method"
                  value={selectedTapUuid}
                  onChange={(e) => { setSelectedTapUuid(e.target.value); onTapSelected(e.target.value) }}>
          {taps.map((tap, i) => {
            return (
                <option key={i} value={tap.uuid}>
                  {tap.name} {tap.is_online ? null : "(Offline)"}
                </option>
            )
          })}
          </select>
        </div>
      </React.Fragment>
  )

}

export default InlineTapSelector;