import React, {useState} from "react";
import {formatContextName, isValidMACAddress} from "../../../util/Tools";
import FormSubmitErrorMessage from "../../misc/FormSubmitErrorMessage";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";

function MacAddressContextForm(props) {

  const [organizationId, tenantId] = useSelectedTenant();

  const submitText = props.submitText;
  const onSubmit = props.onSubmit;
  const errorMessage = props.errorMessage;
  const macAddressDisabled = props.macAddressDisabled;

  // Optional.
  const onDelete = props.onDelete;

  const [macAddress, setMacAddress] = useState(
      (props.macAddress && isValidMACAddress(props.macAddress)) ? props.macAddress.toUpperCase() : ""
  );
  const [name, setName] = useState(props.name ? formatContextName(props.name) : "");
  const [description, setDescription] = useState(props.description ? props.description : "");
  const [notes, setNotes] = useState(props.notes ? props.notes : "");

  const [formSubmitting, setFormSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const formIsReady = () => {
    return isValidMACAddress(macAddress)
  }

  const submit = () => {
    setFormSubmitting(true);

    onSubmit(macAddress.trim(), name, description, notes, organizationId, tenantId, () => {
      setFormSubmitting(false);
    });
  }

  return (
    <React.Fragment>
      <div className="fi-mb-3">
        <label htmlFor="macAddress" className="fi-label">MAC Address <small>Required</small></label>
        <input type="text" className="fi-input" id="macAddress"
               disabled={macAddressDisabled}
               value={macAddress} onChange={(e) => { setMacAddress(e.target.value) }} />
        <div className="fi-help">The MAC address you want to add context to.</div>
      </div>

      <hr />

      <div className="fi-mb-3">
        <label htmlFor="name" className="fi-label">Name</label>
        <input type="text" className="fi-input" id="name" maxLength={12}
               value={name} onChange={(e) => { setName(formatContextName(e.target.value)) }} />
        <div className="fi-help">
          A short name describing the MAC address. This name will appear next to the address. It cannot be longer than
          12 characters, cannot include special characters except underscores and must be uppercase.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="description" className="fi-label">Description <small>Optional</small></label>
        <input type="text" className="fi-input" id="description" maxLength={32}
               value={description} onChange={(e) => { setDescription(e.target.value) }} />
        <div className="fi-help">
          A short description of the MAC address, not longer than 32 characters. Longer descriptions should be added
          to the <i>notes</i> field below.
        </div>
      </div>

      <div className="fi-mb-3">
        <label htmlFor="description" className="fi-label">Notes <small>Optional</small></label>
        <textarea type="text" className="fi-input" id="description"
                  style={{height: 200}}
                  value={notes} onChange={(e) => { setNotes(e.target.value) }} />
        <div className="fi-help">
          Notes about this MAC address. <strong>Markdown is supported.</strong>
        </div>
      </div>

      <button className="fi-btn fi-btn-light" onClick={submit} disabled={!formIsReady() || formSubmitting || deleting}>
        {formSubmitting ? "Please wait ..." : submitText}
      </button>

      { onDelete && props.name && <button className="fi-btn fi-btn-danger fi-float-end"
                            disabled={formSubmitting || deleting}
                            onClick={() => { setDeleting(true); onDelete();}}>
        {deleting ? "Please wait ..." : "Delete Context"}</button>
      }

      <FormSubmitErrorMessage message={errorMessage} />
    </React.Fragment>
  )

}

export default MacAddressContextForm;