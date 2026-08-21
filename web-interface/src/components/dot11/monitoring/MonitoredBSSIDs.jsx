import React, {useState} from "react";
import MonitoredBSSIDFingerprintsModal from "./MonitoredBSSIDFingerprintsModal";
import Dot11Service from "../../../services/Dot11Service";
import {toast} from "react-toastify";
import Dot11MacAddress from "../../shared/context/macs/Dot11MacAddress";

const dot11Service = new Dot11Service();

function MonitoredBSSIDs(props) {

  const ssidUuid = props.ssidUuid;
  const bssids = props.bssids;
  const bssidAlertingEnabled = props.bssidAlertingEnabled;
  const fingerprintAlertingEnabled = props.fingerprintAlertingEnabled;

  const bumpRevision = props.bumpRevision;
  const parentIsLoading = props.parentIsLoading;

  // Which BSSID's fingerprint dialog is open, by UUID.
  const [fingerprintsOpenFor, setFingerprintsOpenFor] = useState(null);

  if (!bssids || bssids.length === 0) {
    return (
        <div className="fi-note fi-note-info">
          No monitored BSSIDs configured yet.
        </div>
    )
  }

  const deleteBSSID = function (e, bssid) {
    e.preventDefault();

    if (!confirm("Really delete BSSID monitoring configuration?")) {
      return;
    }

    dot11Service.deleteMonitoredBSSID(ssidUuid, bssid.uuid, function () {
      bumpRevision();
      toast.success("BSSID monitoring configuration deleted.");
    })
  }

  return (
      <React.Fragment>
        {bssidAlertingEnabled ? null : <div className="fi-note fi-note-warn">Alerting for unexpected BSSIDs is disabled.</div>}
        {fingerprintAlertingEnabled ? null : <div className="fi-note fi-note-warn">Alerting for unexpected fingerprints is disabled.</div>}

        <table className="fi-table fi-table-sm">
          <thead>
          <tr>
            <th>BSSID</th>
            <th>BSSID Vendor</th>
            <th>Expected Fingerprints</th>
            <th>Online in last 15 Minutes</th>
            <th>Fingerprints</th>
            <th>&nbsp;</th>
          </tr>
          </thead>
          <tbody>
          {bssids.map(function(bssid, i) {
            return (
              <tr key={"bssid-" + i}>
                <td><Dot11MacAddress addressWithContext={bssid.mac} /></td>
                <td>{bssid.mac.oui ? bssid.mac.oui : "Unknown Vendor"}</td>
                <td>{bssid.fingerprints.length}</td>
                <td>
                  {bssid.is_online ? <i className="fa-solid fa-circle-check fi-text-ok"></i>
                      : <i className="fa-solid fa-triangle-exclamation fi-text-danger"></i>}
                </td>
                <td>
                  <a href="#" onClick={(e) => { e.preventDefault(); setFingerprintsOpenFor(bssid.uuid); }}>
                    Manage monitored fingerprints
                  </a>
                </td>
                <td>
                  <a href="#" onClick={(e) => deleteBSSID(e, bssid)}>Delete</a>
                </td>
              </tr>
            )
          })}
          </tbody>
        </table>

        {bssids.map(function(bssid, i) {
          return <MonitoredBSSIDFingerprintsModal key={"bssidmodal-" + i}
                                                  open={fingerprintsOpenFor === bssid.uuid}
                                                  onClose={() => setFingerprintsOpenFor(null)}
                                                  bssid={bssid}
                                                  bumpRevision={bumpRevision}
                                                  parentIsLoading={parentIsLoading} />
        })}
      </React.Fragment>
  )

}

export default MonitoredBSSIDs;