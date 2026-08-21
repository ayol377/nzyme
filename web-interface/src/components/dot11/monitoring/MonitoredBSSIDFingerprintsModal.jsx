import React, {useState} from "react";
import {Modal} from "../../../ds-ext";
import MonitoredFingerprintsTable from "./MonitoredFingerprintsTable";
import Dot11Service from "../../../services/Dot11Service";
import {toast} from "react-toastify";
import RefreshGears from "../../misc/RefreshGears";

const dot11Service = new Dot11Service();

function MonitoredBSSIDFingerprintsModal(props) {
  const open = props.open;
  const onClose = props.onClose;

  const bssid = props.bssid;
  const bumpRevision = props.bumpRevision;
  const parentIsLoading = props.parentIsLoading;

  const [newFingerprint, setNewFingerprint] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);

  const formReady = function() {
    const existingFingerprints = bssid.fingerprints.map(function(fp) {
      return fp.fingerprint;
    });

    return newFingerprint.trim().length === 64 && !existingFingerprints.includes(newFingerprint.trim().toLowerCase())
  }

  const addFingerprint = function (fingerprint) {
    setFormSubmitting(true);

    dot11Service.createMonitoredBSSIDFingerprint(bssid.ssid_uuid, bssid.uuid, fingerprint.trim(), function () {
      bumpRevision();
      toast.success("Fingerprint added.");
      setFormSubmitting(false);
      setNewFingerprint("");
    }, function () {
      toast.error("Could not add fingerprint. Please check nzyme log file.");
      setFormSubmitting(false);
    })
  }

  const deleteFingerprint = function (fingerprintUUID) {
    if (!confirm("Really delete fingerprint?")) {
      return;
    }

    dot11Service.deleteMonitoredBSSIDFingerprint(bssid.ssid_uuid, bssid.uuid, fingerprintUUID, function() {
      bumpRevision();
      toast.success("Fingerprint deleted.");
    })
  }

  return (
      <Modal open={open}
             onClose={onClose}
             size="lg"
             title={`Monitored fingerprints of BSSID "${bssid.mac.address}"`}>
            {parentIsLoading ? <RefreshGears /> : null}
              <MonitoredFingerprintsTable fingerprints={bssid.fingerprints} onDelete={deleteFingerprint} />

              <div className="fi-inputgroup fi-mb-3">
                <input type="text"
                       className="fi-input"
                       placeholder="e54f990fd67dcb754163ee9f663622d769caee9f864662101a8682506199573a"
                       value={newFingerprint}
                       onChange={(e) => setNewFingerprint(e.target.value)} />
                <button className="fi-btn fi-btn-ghost"
                        disabled={!formReady()}
                        onClick={() => { addFingerprint(newFingerprint) }}>
                  {formSubmitting ? "Please wait..." : "Add Fingerprint"}
                </button>
              </div>
      </Modal>
  )
}

export default MonitoredBSSIDFingerprintsModal;