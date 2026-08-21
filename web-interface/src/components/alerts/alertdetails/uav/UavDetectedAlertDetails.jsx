import React from "react";
import UavDetectionSource from "../../../uav/util/UavDetectionSource";
import UavClassification from "../../../uav/util/UavClassification";
import ApiRoutes from "../../../../util/ApiRoutes";

export default function UavDetectedAlertDetails(props) {

  const alert = props.alert;

  // LINK: ApiRoutes.UAV.DETAILS(alert.attributes.identifier) - add direct organizationId, tenantId. they are in alert object

  return (
      <React.Fragment>
        <div className="fi-row fi-mt-3">
          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Details</h3>
                <dl>
                  <dt>UAV Identifier</dt>
                  <dd>{alert.attributes.identifier}</dd>
                  <dt>Classification</dt>
                  <dd><UavClassification classification={alert.attributes.classification} /></dd>
                  <dt>Detection Source</dt>
                  <dd><UavDetectionSource source={alert.attributes.detection_source} /></dd>

                  <p className="fi-mb-0 fi-mt-3">
                    A UAV (Unmanned Aerial Vehicle) has been detected.
                  </p>
                </dl>
              </div>
            </div>
          </div>

          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Possible false-positives</h3>

                <p>
                  These circumstances can lead to false-positive alerts of this type:
                </p>

                <ul className="fi-mb-0">
                  <li className="fi-text-muted">n/a</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )


}