  import React, {useState} from "react";
import CreateUserForm from "../system/authentication/management/users/shared/CreateUserForm";
import {toast} from "react-toastify";
import AuthenticationManagementService from "../../services/AuthenticationManagementService";
  import usePageTitle from "../../util/UsePageTitle";
  import TermsOfUseModal from "./TermsOfUseModal";

const authenticationMgmtService = new AuthenticationManagementService();

function SetupWizardPage(props) {

  usePageTitle("Setup");

  const onActionCompleted = props.onActionCompleted;
  const [errorMessage, setErrorMessage] = useState(null);

  const onCreateUserClick = function (email, password, name, disableMfa, callback) {
    authenticationMgmtService.createInitialUser(email, password, name, disableMfa, function() {
      // Success.
      toast.success('First Super Administrator created. Please log in.');
      callback();
      onActionCompleted();
    }, function (error) {
      // Error.
      setErrorMessage(error.response.data.message);
      callback();
    })
  }

  return (
      <div className="fi-scene fi-auth">
        <div className="fi-auth-card" data-wide="true">
          <div className="fi-auth-form">
                        <h1 className="fi-mb-3 fi-pb-3">Welcome.</h1>

                        <p>
                          This setup wizard will guide you through the few initial setups required to get started
                          with Nzyme.
                        </p>

                        <TermsOfUseModal />

                        <hr className="fi-mb-4" />

                        <h2 className="fi-mb-3">First Super Administrator User</h2>

                        <CreateUserForm onClick={onCreateUserClick}
                                        errorMessage={errorMessage}
                                        submitText="Create Super Administrator" />
          </div>

          <div className="fi-auth-visual">
            <video autoPlay loop muted
                   poster={window.appConfig.assetsUri + "static/loginsplash_preview.jpg"}>
              <source src={window.appConfig.assetsUri + "static/loginsplash.mp4"} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
  )

}

export default SetupWizardPage;