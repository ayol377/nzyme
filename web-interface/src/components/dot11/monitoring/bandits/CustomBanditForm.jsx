import React, {useState} from "react";

function CustomBanditForm(props) {

  const onSubmit = props.onSubmit;
  const submitText = props.submitText;
  const [name, setName] = useState(props.name ? props.name : "");
  const [description, setDescription] = useState(props.description ? props.description : "");

  const updateValue = function(e, setter) {
    setter(e.target.value);
  }

  const formIsReady = function() {
    return name && name.trim().length > 0 && description && description.trim().length > 0
  }

  const submit = function(e) {
    e.preventDefault();
    onSubmit(name, description);
  }

  return (
      <form>
        <div className="fi-mb-3">
          <label htmlFor="name" className="fi-label">Name</label>
          <input type="text" className="fi-input" id="name" aria-describedby="name"
                 value={name} onChange={(e) => { updateValue(e, setName) }} />
          <div className="fi-help">The name of the custom bandit.</div>
        </div>

        <div className="fi-mb-3">
          <label htmlFor="description" className="fi-label">Description</label>
          <textarea className="fi-input" id="description" rows="3"
                    value={description} onChange={(e) => { updateValue(e, setDescription) }} />
          <div className="fi-help">A short description of the custom bandit.</div>
        </div>

        <button className="fi-btn fi-btn-sm fi-btn-light" onClick={submit} disabled={!formIsReady()}>
          {submitText}
        </button>
      </form>
  )

}

export default CustomBanditForm;