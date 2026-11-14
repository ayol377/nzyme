import React, {useState} from "react";

// Mirrors SentinelOneActionConfiguration.normalizeIngestUrl: the API token may only go to an HTTPS SentinelOne host.
const isSentinelOneHost = (url) => {
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" && u.hostname.endsWith(".sentinelone.net")
        && (u.pathname === "" || u.pathname === "/") && !u.search && !u.hash && !u.username;
  } catch {
    return false;
  }
}

// Mirrors SentinelOneUamActionConfiguration.normalizeScope.
const isScope = (scope) => /^\d+(:\d+(:\d+)?)?$/.test(scope.trim());

export default function SentinelOneUamActionForm(props) {

  const buttonText = props.buttonText;
  const onSubmit = props.onSubmit;

  // For Edit/Update.
  const action = props.action;

  // Fields.
  const [name, setName] = useState(action && action.name ? action.name : "");
  const [description, setDescription] = useState(action && action.description ? action.description : "");
  const [ingestUrl, setIngestUrl] = useState(action && action.configuration.ingest_url ? action.configuration.ingest_url : "");
  const [scope, setScope] = useState(action && action.configuration.scope ? action.configuration.scope : "");

  // Never pre-filled: the stored token is encrypted and is not returned.
  const [apiToken, setApiToken] = useState("");

  const [submitText, setSubmitText] = useState(buttonText);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formReady = () => {
    return !isSubmitting
        && name && name !== ""
        && description && description !== ""
        && isSentinelOneHost(ingestUrl)
        && isScope(scope)
        && apiToken && apiToken.trim() !== ""
  }

  const submit = () => {
    setIsSubmitting(true);
    setSubmitText("Submitting ... Please Wait")

    onSubmit(name, description, ingestUrl.trim(), apiToken.trim(), scope.trim());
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
        <label htmlFor="ingest_url" className="fi-label">Ingest URL</label>
        <input type="text"
               className="fi-input"
               id="ingest_url"
               placeholder="https://ingest.ap1.sentinelone.net"
               value={ingestUrl}
               onChange={(e) => setIngestUrl(e.target.value)} />
        <div className="fi-help">
          The ingestion gateway of your console&apos;s region, <span className="machine-data">https://ingest.&lt;region&gt;.sentinelone.net</span>.
          Only HTTPS SentinelOne hosts are accepted.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="scope" className="fi-label">Scope</label>
        <input type="text"
               className="fi-input"
               id="scope"
               placeholder="accountId:siteId"
               value={scope}
               onChange={(e) => setScope(e.target.value)} />
        <div className="fi-help">
          Where the alerts land: an account ID, optionally followed by a site ID and a group ID, separated by colons.
          Use one action per client site.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="api_token" className="fi-label">API Token</label>
        <input type="password"
               className="fi-input"
               id="api_token"
               autoComplete="off"
               value={apiToken}
               onChange={(e) => setApiToken(e.target.value)} />
        <div className="fi-help">
          A console API token, ideally from a service user with the narrowest role that can ingest alerts in this scope.
          It is encrypted before it is stored and is never shown again, so it must be entered each time this action is
          edited.
        </div>
      </div>

      <div className="fi-note fi-note-info fi-mb-3">
        Detections are raised in Unified Alert Management as nzyme alerts, one per nzyme alert. A repeat of the same
        alert updates the one already in SentinelOne. System events are not sent.
      </div>

      <button className="fi-btn fi-btn-light" onClick={(e) => { e.preventDefault(); submit(); }}
              disabled={!formReady()}>
        {submitText}
      </button>
    </form>
  )

}
