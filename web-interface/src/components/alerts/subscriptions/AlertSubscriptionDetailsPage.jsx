import React, {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import AuthenticationManagementService from "../../../services/AuthenticationManagementService";
import EventActionsService from "../../../services/EventActionsService";
import LoadingSpinner from "../../misc/LoadingSpinner";
import ApiRoutes from "../../../util/ApiRoutes";
import EventSubscriptionsTable from "../../system/events/shared/subscriptions/EventSubscriptionsTable";
import EventSubscriptionActionSelector from "../../system/events/shared/subscriptions/EventSubscriptionActionSelector";
import {toast} from "react-toastify";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";
import usePageTitle from "../../../util/UsePageTitle";

const authenticationMgmtService = new AuthenticationManagementService();
const eventActionsService = new EventActionsService();

function AlertSubscriptionDetailsPage() {

  usePageTitle("Alert Subscription Details");

  const [organizationId, ignored] = useSelectedTenant();
  const { detectionName } = useParams();

  const [organization, setOrganization] = useState(null);

  const [detectionType, setDetectionType] = useState(null);
  const [actions, setActions] = useState(null);

  const [revision, setRevision] = useState(0);
  const [subscriptionError, setSubscriptionError] = useState(null);

  const onActionSelect = function(actionId) {
    eventActionsService.subscribeActionToDetectionEvent(detectionType.name, actionId, organizationId,function() {
      toast.success("Subscribed action to detection event.");
      setRevision(revision+1);
    }, function(error) {
      setSubscriptionError(error.response.data.message);
    });
  }

  const onUnsubscribeClick = function(subscriptionId) {
    if (!confirm("Really unsubscribe action from detection event?")) {
      return;
    }

    eventActionsService.unsubscribeActionFromDetectionEvent(detectionType.name, subscriptionId, function() {
      toast.success("Unsubscribed action from event.");
      setRevision(revision+1);
    })
  }

  useEffect(() => {
    setActions(null);

    authenticationMgmtService.findOrganization(organizationId, setOrganization);
    eventActionsService.findDetectionType(detectionName, setDetectionType, organizationId);
    eventActionsService.findAllActionsOfOrganization(organizationId, setActions, 9999999, 0);
  }, [organizationId, detectionName, revision])

  if (!organization || !detectionType || !actions) {
    return <LoadingSpinner />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item">
                  <Link to={ApiRoutes.ALERTS.INDEX}>Alerts</Link>
                </li>
                <li className="fi-breadcrumb-item">
                  <Link to={ApiRoutes.ALERTS.SUBSCRIPTIONS.INDEX}>Subscriptions</Link>
                </li>
                <li className="fi-breadcrumb-item active" aria-current="page">
                  {detectionType.title}
                </li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-2">
            <Link className="fi-btn fi-btn-light fi-float-end" to={ApiRoutes.ALERTS.SUBSCRIPTIONS.INDEX}>Back</Link>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <h1>Subscriptions of Detection Event &quot;{detectionType.title}&quot;</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Subscribed Actions</h3>

                <EventSubscriptionsTable organizationId={organizationId}
                                         subscriptions={detectionType.subscriptions}
                                         onUnsubscribeClick={onUnsubscribeClick} />

                <h4 className="fi-mt-4 fi-mb-0">Subscribe Action</h4>
                <EventSubscriptionActionSelector onSubmit={onActionSelect}
                                                 actions={actions.actions}
                                                 subscriptionError={subscriptionError} />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default AlertSubscriptionDetailsPage;