import React, {useState} from "react";
import MFAEntryStep from "./MFAEntryStep";
import MFARecoveryCodeStep from "./MFARecoveryCodeStep";
import LoginImage from "./LoginImage";
import usePageTitle from "../../../util/UsePageTitle";

function MFASetupPage(props) {

  usePageTitle("Login");

  const onActionCompleted = props.onActionCompleted;
  const customImage = props.customImage;
  const mfaEntryExpiresAt = props.mfaEntryExpiresAt;

  const [recoveryEnabled, setRecoveryEnabled] = useState(false);

  const onEnableRecovery = function() {
    setRecoveryEnabled(true);
  }

  const onAbortRecovery = function() {
    setRecoveryEnabled(false);
  }

  return (
      <div className="fi-scene fi-auth">
        <div className="fi-auth-card">
          <div className="fi-auth-form">

                        <MFAEntryStep show={!recoveryEnabled}
                                      mfaEntryExpiresAt={mfaEntryExpiresAt}
                                      onEnableRecovery={onEnableRecovery}
                                      onActionCompleted={onActionCompleted} />

                        <MFARecoveryCodeStep show={recoveryEnabled}
                                             onAbort={onAbortRecovery}
                                             onActionCompleted={onActionCompleted} />
          </div>

          <div className="fi-auth-visual">
            <LoginImage customImage={customImage} />
          </div>
        </div>
      </div>
  )

}

export default MFASetupPage;