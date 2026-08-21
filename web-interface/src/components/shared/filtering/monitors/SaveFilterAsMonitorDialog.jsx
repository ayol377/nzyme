import React, {useContext, useEffect, useState} from "react";
import AppliedFilterList from "../AppliedFilterList";
import {TapContext} from "../../../../App";
import TapsService from "../../../../services/TapsService";
import LoadingSpinner from "../../../misc/LoadingSpinner";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import {onNumberInputKeyDown} from "../../../../util/Tools";
import MonitorTapsTable from "../../../monitors/shared/MonitorTapsTable";
import MonitorsService from "../../../../services/MonitorsService";

const tapsService = new TapsService();
const monitorsService = new MonitorsService();

export default function SaveFilterAsMonitorDialog({filters, appliedMonitor, onSave, onClose}) {

  const [organizationId, tenantId] = useSelectedTenant();

  const tapContext = useContext(TapContext);
  const selectedTaps = tapContext.taps;

  const [mode, setMode] = useState(null);

  const [taps, setTaps] = useState(null)

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [triggerCondition, setTriggerCondition] = useState(0);
  const [interval, setInterval] = useState(1);
  const [lookback, setLookback] = useState(1);

  const [showError, setShowError] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);

  const formReady = () => {
    if (appliedMonitor && mode === "OVERWRITE") {
      return true;
    }

    return name && name.trim().length > 0 && triggerCondition >= 0 && interval > 0
  }

  const onSuccess = () => {
    setShowError(false);
    setIsSubmitting(false);
    setComplete(true);
  }

  const onFailure = () => {
    setIsSubmitting(false);
    setShowError(true);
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
          { isSubmitting ? <span><i className="fa-solid fa-circle-notch fa-spin"></i> &nbsp;Saving ...</span> : "Save Monitor" }
        </button>
      )
    }
  }

  const onSubmit = (e) => {
    e.preventDefault();
    setShowError(false);
    setIsSubmitting(true);

    if (appliedMonitor && mode === "OVERWRITE") {
      // We are overwriting an existing monitor. We can handle here directly because we have the ID.
      monitorsService.updateMonitorFilterInformation(appliedMonitor.uuid, selectedTaps, filters, onSuccess, onFailure)
    } else {
      // We are saving a new monitor. Handled in parent. (mostly to supply the correct monitor type)
      onSave(name, description, selectedTaps, triggerCondition, interval, lookback, filters, onSuccess, onFailure)
    }
  }

  useEffect(() => {
    tapsService.findAllTapsHighLevel(organizationId, tenantId, (r) => setTaps(r.data.taps));
  }, [selectedTaps]);

  if (taps === null) {
    return (
      <React.Fragment>
        <div className="fi-dialog-backdrop fade show"></div>
        <div className="fi-dialog fade show" style={{display: "block"}}>
          <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-centered fi-dialog-scrollable">
            <div className="fi-dialog-content">
              <div className="fi-dialog-header">
                <h1 className="fi-dialog-title fi-text-lg">Save Filter as Monitor</h1>
                <button type="button" className="fi-btn-close" onClick={onClose}></button>
              </div>
              <div className="fi-dialog-body">
                <LoadingSpinner />
              </div>
              <div className="fi-dialog-footer">
                <button type="button" className="fi-btn fi-btn-ghost" onClick={onClose}>Close</button>
                <button type="button" className="fi-btn fi-btn-light" disabled={true}>Create Monitor</button>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
    )
  }

  if (selectedTaps.length === 0) {
    return (
      <React.Fragment>
        <div className="fi-dialog-backdrop fade show"></div>
        <div className="fi-dialog fade show" style={{display: "block"}}>
          <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-centered fi-dialog-scrollable">
            <div className="fi-dialog-content">
              <div className="fi-dialog-header">
                <h1 className="fi-dialog-title fi-text-lg">Save Filter as Monitor</h1>
                <button type="button" className="fi-btn-close" onClick={onClose}></button>
              </div>
              <div className="fi-dialog-body">
                <div className="fi-note fi-note-warn fi-mb-0">You must select at least one tap to create a monitor.</div>
              </div>
              <div className="fi-dialog-footer">
                <button type="button" className="fi-btn fi-btn-ghost" onClick={onClose}>Close</button>
                <button type="button" className="fi-btn fi-btn-light" disabled={true}>Create Monitor</button>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
    )
  }

  if (appliedMonitor && !mode) {
    return (
      <React.Fragment>
        <div className="fi-dialog-backdrop fade show"></div>
        <div className="fi-dialog fade show" style={{display: "block"}}>
          <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-centered fi-dialog-scrollable">
            <div className="fi-dialog-content">
              <div className="fi-dialog-header">
                <h1 className="fi-dialog-title fi-text-lg">Save Filter as Monitor</h1>
                <button type="button" className="fi-btn-close" onClick={onClose}></button>
              </div>
              <div className="fi-dialog-body">
                <button className="fi-btn fi-btn-light"
                        onClick={(e) => { e.preventDefault(); setMode("OVERWRITE")}}>
                  Overwrite Monitor
                </button>
                <button className="fi-btn fi-btn-ghost fi-ms-1"
                        onClick={(e) => { e.preventDefault(); setMode("CREATE_NEW")}}>
                  Save as New Monitor
                </button>
              </div>
              <div className="fi-dialog-footer">
                <button type="button" className="fi-btn fi-btn-ghost" onClick={onClose}>Close</button>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
    )
  }

  if (!mode || mode === "CREATE_NEW") {
    return (
      <React.Fragment>
        <div className="fi-dialog-backdrop fade show"></div>
        <div className="fi-dialog fade show" style={{display: "block"}}>
          <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-centered fi-dialog-scrollable">
            <div className="fi-dialog-content">
              <div className="fi-dialog-header">
                <h1 className="fi-dialog-title fi-text-lg">Save Filter as Monitor</h1>
                <button type="button" className="fi-btn-close" onClick={onClose} disabled={isSubmitting}></button>
              </div>
              <div className="fi-dialog-body">
                <p>
                  A <em>monitor</em> is a search that runs automatically on a schedule using your selected filters. If
                  the number of results exceeds the configured threshold, it triggers a detection event.
                </p>

                <h3 className="fi-mt-4 fi-mb-2">Monitor Details</h3>

                <div className="fi-mb-3">
                  <label htmlFor="monitor-name" className="fi-label">Name</label>
                  <input type="text"
                         className="fi-input"
                         id="monitor-rule-name"
                         value={name}
                         onChange={e => setName(e.target.value)}/>
                  <div className="fi-help">
                    The name of this monitor. Give it a name that helps to quickly identify what it is supposed to
                    alert on.
                  </div>
                </div>

                <div className="fi-mb-3">
                  <label htmlFor="monitor-description"
                         className="fi-label">Description <small>Optional</small></label>
                  <textarea className="fi-input"
                            id="description"
                            value={description}
                            onChange={e => setDescription(e.target.value)}/>
                  <div className="fi-help">An optional description that provides more detail.</div>
                </div>

                <h3 className="fi-mt-4 fi-mb-2">Taps</h3>

                <p className="help-text fi-mb-2">Data from the following taps will be considered for the monitor.</p>

                <MonitorTapsTable allTaps={taps} selectedTaps={selectedTaps}/>

                <h3 className="fi-mt-4 fi-mb-2">Filters</h3>

                <AppliedFilterList filters={filters} hideHeadline={true}/>

                <h3 className="fi-mt-4 fi-mb-2">Trigger</h3>

                <div className="fi-mb-3">
                  <label htmlFor="monitor-condition" className="fi-label">Trigger Condition: Result Count</label>
                  <div className="fi-inputgroup">
                    <input type="number"
                           min={0}
                           onKeyDown={onNumberInputKeyDown}
                           className="fi-input"
                           id="monitor-condition"
                           value={triggerCondition}
                           onChange={e => setTriggerCondition(e.target.value)}/>
                    <span className="fi-inputgroup-text">Results</span>
                  </div>
                  <div className="fi-help">
                    If the number of results exceeds the configured threshold, it triggers a detection event.
                  </div>
                </div>

                <div className="fi-mb-3">
                  <label htmlFor="monitor-interval" className="fi-label">Interval</label>
                  <div className="fi-inputgroup">
                    <input type="number"
                           min={1}
                           onKeyDown={onNumberInputKeyDown}
                           className="fi-input"
                           id="monitor-interval"
                           value={interval}
                           onChange={e => setInterval(e.target.value)}/>
                    <span className="fi-inputgroup-text">Minutes</span>
                  </div>
                  <div className="fi-help">How often to execute the monitor. Default: Run every minute.</div>
                </div>

                <div className="fi-mb-3">
                  <label htmlFor="monitor-lookback" className="fi-label">Lookback</label>
                  <div className="fi-inputgroup">
                    <input type="number"
                           min={1}
                           onKeyDown={onNumberInputKeyDown}
                           className="fi-input"
                           id="monitor-lookback"
                           value={lookback}
                           onChange={e => setLookback(e.target.value)}/>
                    <span className="fi-inputgroup-text">Minutes</span>
                  </div>
                  <div className="fi-help">
                    Time window for each check, measured back from the current time. Default: 1 Minute.
                  </div>
                </div>

                {showError ?
                  <div className="fi-note fi-note-danger fi-mb-0" role="alert">Something went wrong. Please try again or
                    contact
                    your administrator.</div> : null}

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
      </React.Fragment>
    )
  }

  if (mode === "OVERWRITE") {
    return (
      <React.Fragment>
        <div className="fi-dialog-backdrop fade show"></div>
        <div className="fi-dialog fade show" style={{display: "block"}}>
          <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-centered fi-dialog-scrollable">
            <div className="fi-dialog-content">
              <div className="fi-dialog-header">
                <h1 className="fi-dialog-title fi-text-lg">Overwrite Existing Monitor</h1>
                <button type="button" className="fi-btn-close" onClick={onClose}></button>
              </div>
              <div className="fi-dialog-body">
                <div className="fi-note fi-note-info">
                  You are overwriting the filter and taps configuration of the monitor <em>{appliedMonitor.name}</em>
                </div>

                <h3 className="fi-mt-4 fi-mb-2">Taps</h3>

                <p className="help-text fi-mb-2">Data from the following taps will be considered for the monitor.</p>

                <MonitorTapsTable allTaps={taps} selectedTaps={selectedTaps}/>

                <h3 className="fi-mt-4 fi-mb-2">Filters</h3>

                <AppliedFilterList filters={filters} hideHeadline={true}/>

                {showError ?
                  <div className="fi-note fi-note-danger fi-mb-0 fi-mt-3" role="alert">Something went wrong. Please try again or
                    contact
                    your administrator.</div> : null}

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
      </React.Fragment>
    )
  }

}