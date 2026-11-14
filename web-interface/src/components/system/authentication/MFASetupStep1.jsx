import React, {useState} from "react";
import {Modal, Button} from "../../../ds-ext";
import {QRCode} from "react-qr-code";
import AuthenticationService from "../../../services/AuthenticationService";

const authenticationService = new AuthenticationService();

function MFASetupStep1(props) {

  const [showOtpUrl, setShowOtpUrl] = useState(false);

  const show = props.show;
  const otpAuthUrl = props.otpAuthUrl;
  const onAdvance = props.onAdvance;

  const [otpValidation, setOtpValidation] = useState("")
  const [otpValidationButtonText, setOtpValidationButtonText] = useState("Validate")
  const [otpHelpText, setOtpHelpText] = useState(<span>Enter a generated OTP token to confirm that you have correctly set up MFA.</span>);
  const [otpValidated, setOtpValidated] = useState(false);

  const validate = () => {
    authenticationService.verifyInitialMFA(otpValidation, () => {
      // Token is correct.
      setOtpValidated(true);
      setOtpValidationButtonText("Validated")
      setOtpHelpText(<span className="fi-text-ok">MFA has been verified. You can move on to the next step.</span>);
    }, () => {
      // Token is incorrect.
      setOtpValidated(false)
      setOtpHelpText(<span className="fi-text-danger">Invalid code. Please try again.</span>);
    })
  }

  if (!show) {
    return null;
  }

  return (
      <React.Fragment>
        <QRCode
            className="totp-qr"
            style={{height: "auto", width: "150px"}}
            value={otpAuthUrl}
        />

        <p className="fi-mt-4">
          Scan the QR code with your preferred TOTP application like Google Authenticator, Authy
          or the Yubikey Authenticator.{' '}
          <a href="#" onClick={(e) => { e.preventDefault(); setShowOtpUrl(true); }}>Show TOTP URL</a>
        </p>

        <Modal open={showOtpUrl}
               onClose={() => setShowOtpUrl(false)}
               title="TOTP URL"
               footer={<Button variant="ghost" onClick={() => setShowOtpUrl(false)}>Close</Button>}>
          <p>
            Many TOTP applications allow you to enter the TOTP URL directly if you cannot scan the QR code:
          </p>

          <pre className="fi-code">
            {otpAuthUrl}
          </pre>
        </Modal>

        <div className="fi-mt-3">
          <form>
            <label htmlFor="otp-validation" className="fi-label">Enter OTP Token</label>
            <div className="fi-row">
              <div className="fi-col-8 fi-pe-0">
                <input type="text" className="fi-input" id="otp-validation"
                       value={otpValidation} onChange={(e) => {
                  e.preventDefault();
                  setOtpValidation(e.target.value)
                }}/>
                </div>
              <div className="fi-col-4 fi-ps-0">
                <button className={"fi-btn fi-btn-sm " + (otpValidated ? "fi-btn-ok" : "fi-btn-light")}
                        type="button"
                        disabled={otpValidated}
                        onClick={validate}>
                  {otpValidationButtonText}
                </button>
              </div>
            </div>
            <div className="fi-help">{otpHelpText}</div>
          </form>
        </div>

        <button className="fi-btn fi-btn-light fi-mt-3" onClick={onAdvance} disabled={!otpValidated}>Next Step</button>
      </React.Fragment>
)

}

export default MFASetupStep1;