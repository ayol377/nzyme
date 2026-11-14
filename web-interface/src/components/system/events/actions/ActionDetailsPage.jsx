import React, {useEffect, useState} from "react";
import {Link, Navigate, useParams} from "react-router-dom";
import {toast} from "react-toastify";
import LoadingSpinner from "../../../misc/LoadingSpinner";
import ActionDetails from "../shared/ActionDetails";
import ActionDetailsProxy from "../shared/details/ActionDetailsProxy";
import EventActionsService from "../../../../services/EventActionsService";
import ApiRoutes from "../../../../util/ApiRoutes";
import SystemSubscriptionsOfActionTable from "../shared/subscriptions/SystemSubscriptionsOfActionTable";
import DetectionSubscriptionsOfActionTable from "../shared/subscriptions/DetectionSubscriptionsOfActionTable";
import usePageTitle from "../../../../util/UsePageTitle";

const eventActionsService = new EventActionsService();

function ActionDetailsPage() {

  usePageTitle("Action Details");

  const { actionId } = useParams();

  const [action, setAction] = useState(null);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    eventActionsService.findAction(actionId, setAction)
  }, [actionId])

  const onDelete = function() {
    if (!confirm("Really delete action?")) {
      return;
    }

    eventActionsService.deleteAction(action.id, function() {
      setDeleted(true);
      toast.success('Action deleted.');
    })
  }

  if (deleted) {
    return <Navigate to={ApiRoutes.SYSTEM.EVENTS.INDEX} />
  }

  if (!action) {
    return <LoadingSpinner />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-9">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.SYSTEM.EVENTS.INDEX}>Events &amp; Actions</Link></li>
                <li className="fi-breadcrumb-item">Actions</li>
                <li className="fi-breadcrumb-item active" aria-current="page">{action.name}</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-3">
            <span className="fi-float-end">
              <Link className="fi-btn fi-btn-ghost" to={ApiRoutes.SYSTEM.EVENTS.INDEX}>
                Back
              </Link>{' '}
              <Link className="fi-btn fi-btn-light" to={ApiRoutes.SYSTEM.EVENTS.ACTIONS.EDIT(action.id)}>
                Edit Action
              </Link>
            </span>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <h1>Event Action &quot;{action.name}&quot;</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-8">
            <div className="fi-row">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Description</h3>

                    <p className="fi-mb-0">
                      {action.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="fi-row fi-mt-3">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Details</h3>

                    <ActionDetails action={action} />
                  </div>
                </div>
              </div>
            </div>

            <div className="fi-row fi-mt-3">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Configuration</h3>

                    <ActionDetailsProxy action={action} />
                  </div>
                </div>
              </div>
            </div>

            <div className="fi-row fi-mt-3">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Subscriptions</h3>

                    <p>This action is subscribed to the following events:</p>

                    <h4>System Events</h4>
                    <SystemSubscriptionsOfActionTable subscriptions={action.subscribed_to_system_events} />

                    <h4 className="fi-mt-4">Detection Events</h4>
                    <div className="fi-note fi-note-info fi-mb-0">
                      Superadministrator actions cannot be subscribed to detection events. Please use organization
                      actions.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="fi-col-4">
            <div className="fi-row">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Delete Action</h3>

                    <p>
                      <strong>Note:</strong> You can only delete actions that are not currently subscribed to any events
                      like system notifications or detection alerts.
                    </p>

                    <button type="button"
                            className="fi-btn fi-btn-danger"
                            onClick={onDelete}
                            disabled={action.subscribed_to_system_events.length > 0 || action.subscribed_to_detection_events.length > 0}>
                      Delete Action
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default ActionDetailsPage;