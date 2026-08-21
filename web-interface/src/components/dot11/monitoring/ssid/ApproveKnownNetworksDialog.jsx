import React, {useEffect, useState} from "react";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import Dot11Service from "../../../../services/Dot11Service";
import KnownNetworksTable from "./KnownNetworksTable";
import {toast} from "react-toastify";

const dot11Service = new Dot11Service();

export default function ApproveKnownNetworksDialog({onClose, onComplete}) {

  const [organizationId, tenantId] = useSelectedTenant();

  const [regex, setRegex] = useState("");
  const [testClick, setTestClick] = useState(null);

  const [matchedSsids, setMatchedSsids] = useState(null);
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [orderColumn, setOrderColumn] = useState("ssid");
  const [orderDirection, setOrderDirection] = useState("ASC");

  const [showError, setShowError] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);

  const formReady = () => {
    return regex && regex.trim().length > 0
  }

  const testReady = () => {
    return !complete && regex && regex.trim().length > 0
  }

  const submitButton = () => {
    if (complete) {
      return (
        <button type="button" className="fi-btn fi-btn-ok fi-w-full" onClick={onClose}>
          Done! Close dialog.
        </button>
      )
    } else {
      return (
        <button type="button"
                disabled={!formReady() || isSubmitting}
                className="fi-btn fi-btn-light"
                onClick={onSubmit}>
          { isSubmitting ? <span><i className="fa-solid fa-circle-notch fa-spin"></i> &nbsp;Approving ...</span> : "Approve All Matching SSIDs" }
        </button>
      )
    }
  }

  const test = (e) => {
    e.preventDefault();

    if (!testReady()) {
      setTestClick(null);
    }

    setTestClick(new Date());
  }

  const matchedTable = () => {
    if (matchedSsids === null) {
      return <div className="fi-note fi-note-info">
        Click the <em>Test</em> button to test the regular expression. <em>(Optional)</em>
      </div>
    }

    if (matchedSsids.networks.length === 0) {
      return <div className="fi-note fi-note-warn">No SSIDs matched.</div>
    }

    return (
      <KnownNetworksTable networks={matchedSsids}
                          page={page}
                          setPage={setPage}
                          perPage={perPage}
                          orderColumn={orderColumn}
                          setOrderColumn={setOrderColumn}
                          orderDirection={orderDirection}
                          setOrderDirection={setOrderDirection} />
    )
  }

  const onSubmit = (e) => {
    e.preventDefault();
    setShowError(false);
    setIsSubmitting(true);

    dot11Service.approveAllKnownNetworksByPattern(organizationId, tenantId, regex, () => {
      setIsSubmitting(false);
      setComplete(true);
      onComplete();
    }, () => {
      toast.error("Could not approve networks.");
      setIsSubmitting(false);
    })
  }

  useEffect(() => {
    setMatchedSsids(null);
    setShowError(false);

    if (testClick !== null) {
      dot11Service.findAllKnownNetworksByPattern(
        organizationId, tenantId, regex, orderColumn, orderDirection, perPage, (page-1)*perPage, setMatchedSsids, () => {
          setShowError(true);
        }
      )
    }
  }, [testClick, complete, page, orderColumn, orderDirection, organizationId, tenantId]);

  return (
    <>
      <div className="fi-dialog-backdrop fade show"></div>
      <div className="fi-dialog fade show" style={{display: "block"}}>
        <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-centered fi-dialog-scrollable">
          <div className="fi-dialog-content">
            <div className="fi-dialog-header">
              <h1 className="fi-dialog-title fi-text-lg">Approve Known SSIDs/Networks by Pattern</h1>
              <button type="button" className="fi-btn-close" onClick={onClose}></button>
            </div>
            <div className="fi-dialog-body">

              <div className="fi-mb-3">
                <label htmlFor="regex" className="fi-label">Regular Expression</label>

                <div className="fi-inputgroup">
                  <input type="text"
                         className="fi-input"
                         id="regex"
                         value={regex}
                         onChange={e => setRegex(e.target.value)}/>
                  <button className="fi-btn fi-btn-light"
                          type="button"
                          onClick={test}
                          disabled={!testReady() || isSubmitting}>
                    Test
                  </button>
                </div>
                <div className="fi-help" onClick={test}>
                  All SSIDs matching this regular expression will be approved.
                </div>
              </div>

              <h4>Matched SSIDs</h4>
              {matchedTable()}

              {showError ?
                <div className="fi-note fi-note-danger fi-mb-0" role="alert">
                  Test failed. Make sure that the regular expression is valid. Try <code>.*</code> to match all networks.
                </div> : null}
            </div>
            <div className="fi-dialog-footer">
              {complete ? null :
                <button type="button" className="fi-btn fi-btn-ghost" onClick={onClose} disabled={isSubmitting}>
                  Close</button>}
              {submitButton()}
            </div>
          </div>
        </div>
      </div>
    </>
  )

}