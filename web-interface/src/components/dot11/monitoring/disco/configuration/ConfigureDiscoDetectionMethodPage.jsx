import React, {useEffect, useState} from "react";
import ApiRoutes from "../../../../../util/ApiRoutes";
import {Link, Navigate, useParams} from "react-router-dom";
import DetectionMethodDialogProxy from "./DetectionMethodDialogProxy";
import Dot11Service from "../../../../../services/Dot11Service";
import LoadingSpinner from "../../../../misc/LoadingSpinner";
import {toast} from "react-toastify";
import usePageTitle from "../../../../../util/UsePageTitle";

const dot11Service = new Dot11Service();

function ConfigureDiscoDetectionMethodPage() {

  const { uuid } = useParams();

  const [ssid, setSSID] = useState(null);

  const [configuration, setConfiguration] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState(null);

  const [redirect, setRedirect] = useState(false);

  usePageTitle(ssid ? `Configure Disco Method: ${ssid.ssid}` : "Configure Disconnection Detection Method");

  const onSubmit = (e, method_type, configuration) => {
    dot11Service.setDiscoDetectionConfiguration(method_type, configuration, uuid,
        () => {
          toast.success("Deauthentication anomaly detection method updated.");
          setRedirect(true);
        })
  }

  useEffect(() => {
    dot11Service.findMonitoredSSID(uuid, setSSID, () => {});
    dot11Service.getDiscoDetectionConfiguration(uuid, setConfiguration)
  }, [uuid]);

  useEffect(() => {
    if (configuration) {
      setSelectedMethod(configuration.method_type);
    }
  }, [configuration]);

  if (redirect) {
    return <Navigate to={ApiRoutes.DOT11.MONITORING.SSID_DETAILS(uuid)} />
  }

  if (!ssid || !configuration || !selectedMethod) {
    return <LoadingSpinner />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-7">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.OVERVIEW}>WiFi</Link></li>
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.MONITORING.INDEX}>Monitoring</Link></li>
                <li className="fi-breadcrumb-item">Monitored Networks</li>
                <li className="fi-breadcrumb-item">
                  <Link to={ApiRoutes.DOT11.MONITORING.SSID_DETAILS(ssid.uuid)}>{ssid.ssid}</Link>
                </li>
                <li className="fi-breadcrumb-item active" aria-current="page">Deauthentication Monitor</li>
              </ol>
            </nav>
          </div>
          <div className="fi-col-5">
            <Link className="fi-btn fi-btn-light fi-float-end" to={ApiRoutes.DOT11.MONITORING.SSID_DETAILS(uuid)}>Back</Link>
          </div>
        </div>

        <div className="fi-col-12">
          <h1>
            Disconnection Detection Method
          </h1>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-8">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Configure Anomaly Detection Method</h3>

                <select className="fi-select"
                        value={selectedMethod}
                        name="method"
                        onChange={(e) => setSelectedMethod(e.target.value)}>
                  <option value="STATIC_THRESHOLD">Static Threshold</option>
                </select>

                <div className="fi-mt-3">
                  <DetectionMethodDialogProxy type={selectedMethod}
                                              configuration={configuration}
                                              monitoredNetworkId={uuid}
                                              onSubmit={onSubmit} />
                </div>
              </div>
            </div>
          </div>

          <div className="fi-col-4">
            <div className="fi-card">
              <div className="fi-card-body">
                <p className="fi-text-muted">
                  Anomaly detection operates for each tap individually and doesn't use aggregated data. Any triggered
                  alerts will include the specific tap information.
                </p>

                <p className="fi-text-muted fi-mb-0">
                  When configuring the anomaly detection method, always assume that data for each tap is processed
                  separately. Use the tap selector on
                  the <Link to={ApiRoutes.DOT11.DISCO.INDEX}>deauthentication page</Link> to inspect recorded deauthentication
                  traffic of individual taps.
                </p>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default ConfigureDiscoDetectionMethodPage;