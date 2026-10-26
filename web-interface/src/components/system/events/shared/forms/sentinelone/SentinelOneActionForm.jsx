import React, {useState} from "react";

// Mirrors SentinelOneActionConfiguration.normalizeIngestUrl: the write key may only go to an HTTPS SentinelOne host.
const isSentinelOneHost = (url) => {
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" && u.hostname.endsWith(".sentinelone.net")
        && (u.pathname === "" || u.pathname === "/") && !u.search && !u.hash && !u.username;
  } catch {
    return false;
  }
}

export default function SentinelOneActionForm(props) {

  const buttonText = props.buttonText;
  const onSubmit = props.onSubmit;

  // For Edit/Update.
  const action = props.action;

  // Fields.
  const [name, setName] = useState(action && action.name ? action.name : "");
  const [description, setDescription] = useState(action && action.description ? action.description : "");
  const [ingestUrl, setIngestUrl] = useState(action && action.configuration.ingest_url ? action.configuration.ingest_url : "");

  // Never pre-filled: the stored key is encrypted and is not returned.
  const [writeKey, setWriteKey] = useState("");

  const [submitText, setSubmitText] = useState(buttonText);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formReady = () => {
    return !isSubmitting
        && name && name !== ""
        && description && description !== ""
        && isSentinelOneHost(ingestUrl)
        && writeKey && writeKey.trim() !== ""
  }

  const submit = () => {
    setIsSubmitting(true);
    setSubmitText("Submitting ... Please Wait")

    onSubmit(name, description, ingestUrl.trim(), writeKey.trim());
  }

  return (
    <form className="fi-mt-3">
      <div className="fi-mb-3">
        <label htmlFor="name" className="fi-label">Action Name</label>
        <input type="text"
               className="fi-input"
               id="name"
               value={name}
               onChange={(e) => setName(e.target.value)} />
        <div className="fi-help">
          A short description of this action to help others quickly identify it.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="description" className="fi-label">Description</label>
        <textarea className="fi-input" id="description" rows="3"
                  value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="fi-help">
          A short description of this action to help others understand what it does.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="ingest_url" className="fi-label">Data Lake URL</label>
        <input type="text"
               className="fi-input"
               id="ingest_url"
               placeholder="https://xdr.ap1.sentinelone.net"
               value={ingestUrl}
               onChange={(e) => setIngestUrl(e.target.value)} />
        <div className="fi-help">
          The Singularity Data Lake host of your console&apos;s region, <span className="machine-data">https://xdr.&lt;region&gt;.sentinelone.net</span>.
          Only HTTPS SentinelOne hosts are accepted.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="write_key" className="fi-label">Log Access Write Key</label>
        <input type="password"
               className="fi-input"
               id="write_key"
               autoComplete="off"
               value={writeKey}
               onChange={(e) => setWriteKey(e.target.value)} />
        <div className="fi-help">
          Create it in the SentinelOne console under Visibility, API Keys, Log Access Keys, using Add Write Key.
          Use a write key, not a console API token: it can only add logs. It is encrypted before it is stored and is
          never shown again, so it must be entered each time this action is edited.
        </div>
      </div>

      <div className="fi-note fi-note-info fi-mb-3">
        Detections arrive as OCSF Detection Findings (<span className="machine-data">class_uid 2004</span>,
        <span className="machine-data"> dataSource.name &apos;nzyme&apos;</span>). To see them in Unified Alert
        Management, create a Custom Detection Rule over those events in SentinelOne.
      </div>

      <button className="fi-btn fi-btn-light" onClick={(e) => { e.preventDefault(); submit(); }}
              disabled={!formReady()}>
        {submitText}
      </button>
    </form>
  )

}
