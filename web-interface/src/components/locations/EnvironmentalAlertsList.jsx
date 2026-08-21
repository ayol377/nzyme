import React, {useState} from "react";

export default function EnvironmentalAlertsList({environment}) {

  const [selectedAlert, setSelectedAlert] = useState(null);

  if (!environment || !environment.alerts || environment.alerts.length === 0) {
    return (
      <div className="fi-h-full fi-flex fi-flex-col fi-justify-center fi-items-center fi-text-muted">
        <i className="fa-solid fa-circle-check fa-2x fi-text-ok fi-mb-2"></i>
        <div>No active environmental alerts.</div>
      </div>
    );
  }

  const severityBadge = (severity) => {
    let cls;
    switch (severity) {
      case "Extreme":
      case "Severe":
        cls = "fi-badge-danger";
        break;
      case "Moderate":
        cls = "fi-badge-warn";
        break;
      case "Minor":
        cls = "fi-badge-neutral";
        break;
      default:
        cls = "fi-badge-neutral";
    }
    return <span className={`fi-badge ${cls}`}>{severity || "Unknown"}</span>;
  };

  const severityBorderColor = (severity) => {
    switch (severity) {
      case "Extreme":
      case "Severe": return "var(--bs-danger)";
      case "Moderate": return "var(--bs-warning)";
      case "Minor": return "var(--bs-info)";
      default: return "var(--bs-secondary)";
    }
  };

  const formatTime = (iso) => {
    if (!iso) return null;
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const renderDescription = (desc) => {
    if (!desc) return null;
    return desc.split(/\n\n+/).map((para, i) => {
      const cleaned = para.replace(/\n/g, ' ').trim();
      if (!cleaned) return null;
      const parts = cleaned.split(/(https?:\/\/\S+)/g);
      return (
        <p key={i} className="fi-mb-2">
          {parts.map((part, j) =>
            /^https?:\/\//.test(part)
              ? <a key={j} href={part} target="_blank" rel="noopener noreferrer">{part}</a>
              : part
          )}
        </p>
      );
    });
  };

  return (
    <>
      <div className="fi-list">
        {environment.alerts.map((alert, i) => (
          <button key={i}
                  type="button"
                  className="fi-list-item"
                  style={{borderLeft: `4px solid ${severityBorderColor(alert.severity)}`}}
                  onClick={() => setSelectedAlert(alert)}>
            <div className="fi-flex fi-justify-between fi-items-start fi-mb-1">
              <strong>{alert.event || "Alert"}</strong>
              <span style={{position: "relative", top: 1, left: 5}}>{severityBadge(alert.severity)}</span>
            </div>
            {alert.headline && (
              <div className="fi-mb-1">{alert.headline}</div>
            )}
            <div className="fi-text-muted fi-small">
              {alert.expires && <>Expires {formatTime(alert.expires)}</>}
              {alert.urgency && alert.urgency !== "Unknown" && <> · {alert.urgency}</>}
            </div>
          </button>
        ))}
      </div>

      {selectedAlert && (
        <div className="fi-dialog show fi-block" tabIndex="-1"
             style={{backgroundColor: "rgba(0,0,0,0.5)"}}
             onClick={(e) => { if (e.target === e.currentTarget) setSelectedAlert(null); }}>
          <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-scrollable">
            <div className="fi-dialog-content" style={{borderTop: `4px solid ${severityBorderColor(selectedAlert.severity)}`}}>
              <div className="fi-dialog-header">
                <h2 className="fi-dialog-title fi-flex fi-items-center fi-gap-2">
                  {selectedAlert.event || "Alert"}
                  <span style={{position: "relative", top: 1, left: 5}}>{severityBadge(selectedAlert.severity)}</span>
                </h2>
                <button type="button" className="fi-btn-close"
                        onClick={() => setSelectedAlert(null)}></button>
              </div>
              <div className="fi-dialog-body">
                {selectedAlert.headline && (
                  <h3 className="fi-mb-3" style={{fontVariant: "all-small-caps"}}>
                    {selectedAlert.headline}
                  </h3>
                )}

                <dl className="fi-row fi-mb-3">
                  {selectedAlert.effective && <>
                    <dt className="fi-col-3 fi-text-normal fi-text-muted">Effective</dt>
                    <dd className="fi-col-9 fi-mb-1">{formatTime(selectedAlert.effective)}</dd>
                  </>}
                  {selectedAlert.expires && <>
                    <dt className="fi-col-3 fi-text-normal fi-text-muted">Expires</dt>
                    <dd className="fi-col-9 fi-mb-1">{formatTime(selectedAlert.expires)}</dd>
                  </>}
                  {selectedAlert.ends && <>
                    <dt className="fi-col-3 fi-text-normal fi-text-muted">Ends</dt>
                    <dd className="fi-col-9 fi-mb-1">{formatTime(selectedAlert.ends)}</dd>
                  </>}
                  {selectedAlert.certainty && <>
                    <dt className="fi-col-3 fi-text-normal fi-text-muted">Certainty</dt>
                    <dd className="fi-col-9 fi-mb-1">{selectedAlert.certainty}</dd>
                  </>}
                  {selectedAlert.urgency && <>
                    <dt className="fi-col-3 fi-text-normal fi-text-muted">Urgency</dt>
                    <dd className="fi-col-9 fi-mb-0">{selectedAlert.urgency}</dd>
                  </>}
                </dl>

                {selectedAlert.description && (
                  <div className="border-top fi-pt-3">
                    {renderDescription(selectedAlert.description)}
                  </div>
                )}

                {selectedAlert.sender_name && (
                  <div className="fi-text-muted fi-small fi-mt-3 fi-italic fi-text-end">
                    Issued by {selectedAlert.sender_name}
                  </div>
                )}
              </div>
              <div className="fi-dialog-footer">
                <button type="button" className="fi-btn fi-btn-ghost" onClick={() => setSelectedAlert(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

}