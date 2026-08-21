import React, {useEffect, useState} from "react";
import InlineFormValidationMessage from "../../../../../misc/InlineFormValidationMessage";
import FormSubmitErrorMessage from "../../../../../misc/FormSubmitErrorMessage";

function EditUserForm(props) {

  const EMAILREGEX = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

  const onClick = props.onClick;
  const submitText = props.submitText;
  const errorMessage = props.errorMessage;

  const [email, setEmail] = useState(props.email ? props.email : "");
  const [name, setName] = useState(props.name ? props.name : "");
  const [disableMfa, setDisableMfa] = useState(props.disableMfa !== null && props.disableMfa !== undefined ? props.disableMfa : false);

  const [emailValidation, setEmailValidation] = useState(undefined);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    if (email && !EMAILREGEX.test(email)) {
      setEmailValidation("Must be a valid email address.");
    } else {
      setEmailValidation(undefined);
    }
  }, [email])

  const updateValue = function(e, setter) {
    setter(e.target.value);
  }

  const formIsReady = function() {
    return email && email.trim().length > 0 && name && name.trim().length > 0
        && !emailValidation
  }

  const submit = function(e) {
    e.preventDefault();
    setFormSubmitting(true);
    onClick(email, name, disableMfa, function() {
      setFormSubmitting(false);
    });
  }

  return (
      <form>
        <div className="fi-mb-3">
          <div className="fi-mb-3">
            <label htmlFor="name" className="fi-label">Full Name</label>
            <input type="text" className="fi-input" id="name"
                   value={name} onChange={(e) => { updateValue(e, setName) }} />
            <div className="fi-help">The full name of the user.</div>
          </div>

          <div className="fi-mb-3">
            <label htmlFor="email" className="fi-label">Email Address / Username</label>
            <input type="email" className="fi-input" id="email"
                   value={email} onChange={(e) => { updateValue(e, setEmail) }} />
            <div className="fi-help">
              The email address of the user. This is also the username.{' '}
              <InlineFormValidationMessage message={emailValidation} />
            </div>
          </div>

          <div className="fi-mb-3">
            <div className="fi-form-check">
              <input className="fi-checkbox" type="checkbox" checked={disableMfa}
                     id="disable_mfa" onChange={(e) => setDisableMfa(e.target.checked)} />
              <label className="fi-form-check-label" htmlFor="disable_mfa">
                Disable Multi-Factor Authentication (MFA)
              </label>

              <div className="fi-help">
                The user will not be able to use Multi-Factor Authentication (MFA) if this option is selected. Not
                recommended.
              </div>
            </div>
          </div>
        </div>

        <button className="fi-btn fi-btn-sm fi-btn-light" onClick={submit} disabled={!formIsReady() || formSubmitting}>
          {formSubmitting ? "Please wait ..." : submitText}
        </button>

        <FormSubmitErrorMessage message={errorMessage} />
      </form>
  )

}

export default EditUserForm;