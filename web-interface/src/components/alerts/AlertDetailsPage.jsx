import React, {useEffect, useState} from "react";
import {Link, Navigate, useParams} from "react-router-dom";
import DetectionAlertsService from "../../services/DetectionAlertsService";
import LoadingSpinner from "../misc/LoadingSpinner";
import ApiRoutes from "../../util/ApiRoutes";
import moment from "moment/moment";
import Subsystem from "../misc/Subsystem";
import AlertActiveIndicator from "./AlertActiveIndicator";
import AlertStatus from "./AlertStatus";
import L4Address from "../ethernet/shared/L4Address";
import EthernetMacAddress from "../shared/context/macs/EthernetMacAddress";
import numeral from "numeral";
import AlertDetails from "./alertdetails/AlertDetails";
import AlertTimeline from "./AlertTimeline";
import RelatedMonitoredNetwork from "./RelatedMonitoredNetwork";
import WithPermission from "../misc/WithPermission";
import usePageTitle from "../../util/UsePageTitle";
import {toast} from "react-toastify";

const alertsService = new DetectionAlertsService();

function AlertDetailsPage() {

  const {uuid} = useParams();

  const [alert, setAlert] = useState(null);
  const [isDeleted, setIsDeleted] = useState(false);

  const [revision, setRevision] = useState(0);

  usePageTitle(alert ? `Alert: ${alert.details}` : "Alert Details");

  useEffect(() => {
    setAlert(null);
    alertsService.findAlert(uuid, setAlert);
  }, [uuid, revision]);

  const markAsResolved = (e) => {
    e.preventDefault();

    if (!confirm("Really mark alert as resolved? It will be re-triggered if the underlying cause is not resolved.")) {
      return;
    }

    alertsService.markAlertAsResolved(uuid, () => {
      toast.success("Alert marked as resolved.")
      setRevision(oldRev => oldRev+1);
    })
  }

  const deleteAlert = (e) => {
    e.preventDefault();

    if (!confirm("Really delete alert?")) {
      return;
    }

    alertsService.deleteAlert(uuid, () => {
      toast.success("Alert deleted.")
      setIsDeleted(true);
    });
  }

  if (isDeleted) {
    return <Navigate to={ApiRoutes.ALERTS.INDEX} />
  }

  if (!alert) {
    return <LoadingSpinner />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-8">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ALERTS.INDEX}>Alerts</Link></li>
                <li className="fi-breadcrumb-item active" aria-current="page">{alert.id}</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-4">
            <span className="fi-float-end">
              <WithPermission permission="alerts_manage">
                <a className="fi-btn fi-btn-ghost" href="" onClick={markAsResolved}>Mark as Resolved</a>{' '}
                <a className="fi-btn fi-btn-danger" href="" onClick={deleteAlert}>Delete</a>{' '}
              </WithPermission>
              <Link className="fi-btn fi-btn-light" to={ApiRoutes.ALERTS.INDEX}>Back</Link>
            </span>
          </div>

          <div className="fi-col-12">
            <h1>
              Alert {alert.id.substr(0, 8)}
            </h1>
          </div>
        </div>

        <div className="fi-row fi-mt-2">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <AlertActiveIndicator active={alert.is_active} />{' '}&nbsp;
                <strong>{alert.details}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Alert Type</h3>

                <dl className="fi-mb-0">
                  <dt>Detection Type</dt>
                  <dd>{alert.detection_type}</dd>
                  <dt>Subsystem</dt>
                  <dd><Subsystem subsystem={alert.subsystem} /></dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Metadata</h3>

                <dl className="fi-mb-0">
                  <dt>Status</dt>
                  <dd><AlertStatus alert={alert} /></dd>
                  <dt>Affected Device</dt>
                  <dd>
                    {!alert.affected_address && !alert.affected_mac ? <span className="fi-text-muted">n/a</span> : null}
                    {alert.affected_address ?
                        <L4Address address={alert.affected_address} hidePort={true} withAssetName /> : null}
                    {alert.affected_address && alert.affected_mac ? <br /> : null}
                    {alert.affected_mac ?
                        <EthernetMacAddress addressWithContext={alert.affected_mac} withAssetLink withAssetName /> : null}
                  </dd>
                  <dt>Re-activations</dt>
                  <dd title="How often this alert was triggered again after it had become inactive.">
                    {numeral(alert.reactivation_count).format("0,0")}
                  </dd>
                  <dt>First Seen</dt>
                  <dd>{moment(alert.created_at).format()}</dd>
                  <dt>Last Seen</dt>
                  <dd>{moment(alert.last_seen).format()}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <AlertDetails alert={alert} />

        <RelatedMonitoredNetwork networkId={alert.dot11_monitored_network_id} alert={alert} />

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Timeline</h3>

                <AlertTimeline alertUUID={alert.id} />
              </div>
            </div>
          </div>
        </div>

      </React.Fragment>
  )

}

export default AlertDetailsPage;