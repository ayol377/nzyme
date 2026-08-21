import React from "react";
import AlertSubscriptionsTable from "./AlertSubscriptionsTable";
import WildcardAlertSubscriptions from "./WildcardAlertSubscriptions";
import usePageTitle from "../../../util/UsePageTitle";

function AlertSubscriptionsPage() {

  usePageTitle("Alert Subscriptions");

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <h1>Alert Subscriptions</h1>
          </div>

          <div className="fi-col-2">
            <a href="https://go.nzyme.org/detection-alerts-subscriptions" className="fi-btn fi-btn-ghost fi-float-end">
              Help
            </a>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Alert Subscriptions</h3>

                <AlertSubscriptionsTable />
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Wildcard Alert Subscriptions</h3>

                <p className="fi-text-muted">
                  You can use <i>Wildcard Alert Subscriptions</i> to subscribe an action to all detection alert
                  types. By using this method, you don&apos;t have to manually assign the action to all alert types.
                </p>

                <WildcardAlertSubscriptions />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default AlertSubscriptionsPage;