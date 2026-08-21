import React from "react";
import ApiRoutes from "../../../../util/ApiRoutes";
import AuthenticationSettings from "./AuthenticationSettings";
import usePageTitle from "../../../../util/UsePageTitle";

function AuthenticationSettingsPage() {

  usePageTitle("Authentication Settings");

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-8">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><a href={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Authentication</a></li>
                <li className="fi-breadcrumb-item active" aria-current="page">Settings</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-4">
            <span className="fi-float-end">
              <a className="fi-btn fi-btn-light" href={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Back</a>
            </span>
          </div>

          <div className="fi-col-12">
            <h1>Authentication Settings</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-2">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Configuration</h3>

                <div className="fi-note fi-note-warn">
                  <strong>These settings apply to super administrators and organization administrators.</strong> Each
                  tenant has individual authentication settings.
                </div>

                <AuthenticationSettings />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default AuthenticationSettingsPage;