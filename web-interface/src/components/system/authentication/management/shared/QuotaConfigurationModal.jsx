import React, {useState} from "react";
import {Modal} from "../../../../../ds-ext";
import QuotaConfigurationModalSubmitButton from "./QuotaConfigurationModalSubmitButton";
import {toast} from "react-toastify";
import FormSubmitErrorMessage from "../../../../misc/FormSubmitErrorMessage";

export default function QuotaConfigurationModal(props) {

  const quota = props.quota;
  const onFinish = props.onFinish;
  const onSubmit = props.onSubmit;

  const [value, setValue] = useState(quota.quota == null ? 0 : quota.quota);
  const [quotaDisabled, setQuotaDisabled] = useState(quota.quota == null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false);

  const [errorMessage, setErrorMessage] = useState(null);
  const [open, setOpen] = useState(false);

  const onSaved = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    onSubmit(quota.type, value, () => {
      setIsSubmitting(false);
      setSubmittedSuccessfully(true);
    }, (e) => {
      if (e.response && e.response.data && e.response.data.message) {
        setErrorMessage(e.response.data.message);
      } else {
        toast.error("Could not save quota.");
      }

      setIsSubmitting(false);
      setSubmittedSuccessfully(false);
    })

    setSubmittedSuccessfully(true);
  }

  const formReady = () => {
    return quotaDisabled || (value != null && value >= 0);
  }

  // After a successful save, every way out (the close button, ×, Escape, the scrim) reloads the page's values.
  const close = () => {
    if (submittedSuccessfully) {
      onFinish();
    }
    setOpen(false);
    setSubmittedSuccessfully(false);
    setErrorMessage(null);
  }

  return (
    <React.Fragment>
      <a href="#" onClick={(e) => { e.preventDefault(); setOpen(true); }}>Configure quota</a>

      <Modal open={open}
             onClose={close}
             title="Configure quota"
             footer={
               <React.Fragment>
                 {submittedSuccessfully ? null :
                     <button type="button"
                             className="fi-btn fi-btn-ghost"
                             onClick={close}
                             disabled={isSubmitting}>
                       Cancel
                     </button>
                 }

                 <QuotaConfigurationModalSubmitButton onClick={onSaved}
                                                      onFinishedClick={close}
                                                      disabled={!formReady}
                                                      submittedSuccessfully={submittedSuccessfully}
                                                      submitting={isSubmitting} />
               </React.Fragment>
             }>
            <label htmlFor={"quota-config-" + quota.type} className="fi-label">
              Quota for {quota.type_human_readable}
            </label>

            <input type="number"
                   className="fi-input"
                   autoComplete="off"
                   id={"quota-value-" + quota.type}
                   min={0}
                   disabled={quotaDisabled}
                   value={quotaDisabled ? "" : value} onChange={(e) => setValue(parseInt(e.target.value, 10))}/>

            <div className="fi-mt-2">
              <input className="fi-checkbox"
                     id={"quota-config-disable-" + quota.type}
                     type="checkbox"
                     checked={quotaDisabled} onChange={() => { setQuotaDisabled(!quotaDisabled); setValue(null); }} />

              <label className="fi-form-check-label fi-ms-1" htmlFor={"quota-config-disable-" + quota.type}>
                {props.noQuotaLabel ? props.noQuotaLabel : "No Quota"}
              </label>
            </div>

            <FormSubmitErrorMessage message={errorMessage} />
      </Modal>
    </React.Fragment>
  )

}