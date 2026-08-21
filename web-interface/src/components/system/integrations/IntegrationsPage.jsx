import React from "react";
import SmtpIntegration from "./smtp/SmtpIntegration";
import usePageTitle from "../../../util/UsePageTitle";

function IntegrationsPage() {

  usePageTitle("Integrations");

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-12">
            <h1>Integrations</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>SMTP / Email</h3>

                <p>
                  With the configuration of an SMTP connection, nzyme gains the capability to send emails for alerts,
                  system events, and other trigger actions.
                </p>

                <SmtpIntegration />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default IntegrationsPage;