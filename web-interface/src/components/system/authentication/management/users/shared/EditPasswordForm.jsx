import React, {useEffect, useRef, useState} from "react";
import InlineFormValidationMessage from "../../../../../misc/InlineFormValidationMessage";

function EditPasswordForm(props) {

  const onClick = props.onClick;
  const submitText = props.submitText;

  const mask = useRef();
  const [masked, setMasked] = useState(true);

  const [password, setPassword] = useState("");

  const [passwordValidation, setPasswordValidation] = useState(undefined);
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    if (password && (password.length < 12 || password.length > 128)) {
      setPasswordValidation("Must be between 12 and 128 characters long.");
    } else {
      setPasswordValidation(undefined);
    }
  }, [password])

  const updateValue = function(e, setter) {
    setter(e.target.value);
  }

  const formIsReady = function() {
    return password && password.trim().length > 0 && !passwordValidation
  }

  const toggleMask = function() {
    if (masked) {
      // Unmask password.
      mask.current.classList.remove('fi-text-muted');
      setMasked(false);
    } else {
      // Mask password.
      mask.current.classList.add('fi-text-muted');
      setMasked(true);
    }
  }

  const submit = function(e) {
    e.preventDefault();

    if (!confirm("Really change password?")) {
      return;
    }

    setFormSubmitting(true);
    onClick(password, function() {
      setFormSubmitting(false);
    });
  }

  return (
      <form>
        <div className="fi-mb-3">
          <label htmlFor="password" className="fi-label">Password</label>
          <div style={{display: "block"}}>
            <input type={masked ? "password" : "input"} className="fi-input" id="password" aria-describedby="password"
                   autoComplete="new-password" value={password} onChange={(e) => { updateValue(e, setPassword) }}
                   style={{width: "100%", display: "inline-block"}} />
            <i className="fa fa-eye fi-text-muted" style={{marginLeft: -30, cursor: "pointer"}} onClick={toggleMask} ref={mask}></i>
          </div>
          <div className="fi-help">
            The password of the user.{' '}
            <InlineFormValidationMessage message={passwordValidation} />
          </div>
        </div>

        <button className="fi-btn fi-btn-sm fi-btn-light" onClick={submit} disabled={!formIsReady() || formSubmitting}>
          {formSubmitting ? "Please wait ..." : submitText}
        </button>

      </form>
  )

}

export default EditPasswordForm;