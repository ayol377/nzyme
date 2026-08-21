import React, {useEffect, useState} from "react";
import AuthenticationService from "../../../services/AuthenticationService";
import LoadingSpinner from "../../misc/LoadingSpinner";
import MFASetupStep1 from "./MFASetupStep1";
import MFASetupStep2 from "./MFASetupStep2";
import LoginImage from "./LoginImage";
import usePageTitle from "../../../util/UsePageTitle";

const authenticationService = new AuthenticationService();

function MFASetupPage(props) {

  usePageTitle("Setup");

  const onActionCompleted = props.onActionCompleted;
  const customImage = props.customImage;

  const [userSecret, setUserSecret] = useState(null);
  const [userEmail, setUserEmail] = useState(null);
  const [recoveryCodes, setRecoveryCodes] = useState(null);

  const [completionInProgress, setCompletionInProgress] = useState(false);

  const [stage, setStage] = useState(1);

  useEffect(() => {
    authenticationService.initializeMFASetup(setUserSecret, setUserEmail, setRecoveryCodes);
  }, [])

  const buildOTPAuthURL = function() {
    return "otpauth://totp/nzyme:" + userEmail + "?secret=" + userSecret + "&issuer=nzyme&algorithm=SHA1&digits=6&period=30"
  }

  const advanceToStage2 = function() {
    setStage(2);
  }

  const finishSetup = function() {
    setCompletionInProgress(true); // This will never go back to false. App lifecycle takes over to prompt login.
    authenticationService.finishMFASetup(onActionCompleted);
  }

  if (!userSecret || !userEmail || !recoveryCodes) {
    return <LoadingSpinner />
  }

  return (
      <div className="fi-scene fi-auth">
        <div className="fi-auth-card">
          <div className="fi-auth-form">
                        <h1 className="fi-mb-3 fi-pb-3">Multi-Factor Authentication</h1>

                        <p>Setup required before you can proceed.</p>

                        <hr className="fi-mb-4"/>

                        <MFASetupStep1 show={stage === 1}
                                       onAdvance={advanceToStage2}
                                       otpAuthUrl={buildOTPAuthURL()} />

                        <MFASetupStep2 show={stage === 2}
                                       onAdvance={finishSetup}
                                       recoveryCodes={recoveryCodes}
                                       completionInProgress={completionInProgress} />
          </div>

          <div className="fi-auth-visual">
            <LoginImage customImage={customImage} />
          </div>
        </div>
      </div>
  )

}

export default MFASetupPage;