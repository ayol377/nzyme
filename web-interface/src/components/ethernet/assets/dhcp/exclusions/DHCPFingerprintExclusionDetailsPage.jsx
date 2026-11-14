import React, {useContext, useEffect, useState} from "react";
import {Link, Navigate, useParams} from "react-router-dom";
import moment from "moment";
import numeral from "numeral";
import {toast} from "react-toastify";
import ApiRoutes from "../../../../../util/ApiRoutes";
import usePageTitle from "../../../../../util/UsePageTitle";
import useSelectedTenant from "../../../../system/tenantselector/useSelectedTenant";
import LoadingSpinner from "../../../../misc/LoadingSpinner";
import CardTitleWithControls from "../../../../shared/CardTitleWithControls";
import AssetsService from "../../../../../services/ethernet/AssetsService";
import {UserContext} from "../../../../../App";
import {userHasPermission} from "../../../../../util/Tools";
import DHCPFingerprintExclusionImpact from "./DHCPFingerprintExclusionImpact";

const assetsService = new AssetsService();

export default function DHCPFingerprintExclusionDetailsPage() {

  const {uuid} = useParams();
  const [organizationId, tenantId] = useSelectedTenant();
  const user = useContext(UserContext);
  const canEdit = userHasPermission(user, "ethernet_assets_manage");

  const [exclusion, setExclusion] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [redirect, setRedirect] = useState(false);
  const [revision, setRevision] = useState(new Date());

  usePageTitle(exclusion ? `DHCP Fingerprint Exclusion: ${exclusion.name}` : "DHCP Fingerprint Exclusion Details");

  useEffect(() => {
    setExclusion(null);
    assetsService.findDHCPFingerprintExclusion(uuid, organizationId, tenantId, setExclusion, () => setNotFound(true));
  }, [uuid, organizationId, tenantId, revision]);

  const onToggleEnabled = (e) => {
    e.preventDefault();

    assetsService.setDHCPFingerprintExclusionEnabled(uuid, organizationId, tenantId, !exclusion.enabled, () => {
      toast.success(exclusion.enabled ? "Exclusion disabled." : "Exclusion enabled.");
      setRevision(new Date());
    });
  }

  const onDelete = (e) => {
    e.preventDefault();

    if (!confirm("Really delete this exclusion? Fingerprint changes of the assets it covers raise alerts again.")) {
      return;
    }

    assetsService.deleteDHCPFingerprintExclusion(uuid, organizationId, tenantId, () => {
      toast.success("Exclusion deleted.");
      setRedirect(true);
    });
  }

  if (redirect) {
    return <Navigate to={ApiRoutes.ETHERNET.ASSETS.DHCP.EXCLUSIONS.INDEX} />
  }

  if (notFound) {
    return (
      <div className="fi-note fi-note-warn">
        Exclusion not found. <Link to={ApiRoutes.ETHERNET.ASSETS.DHCP.EXCLUSIONS.INDEX}>Back to Exclusions</Link>
      </div>
    )
  }

  if (!exclusion) {
    return <LoadingSpinner />
  }

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <nav aria-label="breadcrumb">
            <ol className="fi-breadcrumb">
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.OVERVIEW}>Ethernet</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.ASSETS.INDEX}>Assets</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.ASSETS.DHCP.INDEX}>DHCP</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.ASSETS.DHCP.EXCLUSIONS.INDEX}>Exclusions</Link></li>
              <li className="fi-breadcrumb-item active" aria-current="page">{exclusion.name}</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-6">
          <h1>Exclusion &quot;{exclusion.name}&quot;</h1>
        </div>

        <div className="fi-col-6 fi-text-end">
          <Link to={ApiRoutes.ETHERNET.ASSETS.DHCP.EXCLUSIONS.INDEX} className="fi-btn fi-btn-ghost fi-me-1">Back</Link>
          {canEdit ?
            <Link to={ApiRoutes.ETHERNET.ASSETS.DHCP.EXCLUSIONS.EDIT(exclusion.uuid)} className="fi-btn fi-btn-light">Edit</Link>
            : null}
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-6">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Details" />

              <dl className="fi-mb-0">
                <dt>Name</dt>
                <dd>{exclusion.name}</dd>
                <dt>Description</dt>
                <dd>
                  {exclusion.description ?
                    <span style={{whiteSpace: "pre-wrap"}}>{exclusion.description}</span>
                    : <span className="fi-text-muted">No description.</span>}
                </dd>
                <dt>Status</dt>
                <dd>
                  {exclusion.enabled ? "Enabled" : <span className="fi-text-warn">Disabled</span>}
                  {exclusion.enabled ? null :
                    <span className="fi-text-muted"> (kept, but not applied until enabled again)</span>}
                </dd>
                <dt>Last Matched</dt>
                <dd>
                  {exclusion.last_matched_at ?
                    <span title={moment(exclusion.last_matched_at).format()}>
                      {moment(exclusion.last_matched_at).fromNow()}
                    </span>
                    : <span className="fi-text-muted">Never</span>}
                </dd>
                <dt>Suppressed Alerts</dt>
                <dd title="Fingerprint changes that did not raise an alert because of this exclusion">
                  {numeral(exclusion.match_count).format("0,0")}
                </dd>
                <dt>Created</dt>
                <dd title={moment(exclusion.created_at).format()}>
                  {moment(exclusion.created_at).fromNow()}
                  {exclusion.created_by_name ? <span className="fi-text-muted"> by {exclusion.created_by_name}</span> : null}
                </dd>
                <dt>Last Updated</dt>
                <dd className="fi-mb-0" title={moment(exclusion.updated_at).format()}>
                  {moment(exclusion.updated_at).fromNow()}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="fi-col-6">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Criteria" />

              <p className="fi-text-muted">
                A fingerprint change is not alerted on when all of these match.
              </p>

              <dl className="fi-mb-0">
                <dt>{exclusion.mac_is_prefix ? "Vendor Prefix" : "MAC Address"}</dt>
                <dd className="machine-data">{exclusion.mac}</dd>
                <dt>Transaction Types</dt>
                <dd className="fi-mb-0">
                  {exclusion.transaction_types && exclusion.transaction_types.length > 0 ?
                    exclusion.transaction_types.join(", ")
                    : <span className="fi-text-muted">All</span>}
                </dd>
              </dl>
            </div>
          </div>

          {canEdit ?
            <div className="fi-row fi-mt-3">
              <div className="fi-col-6">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <CardTitleWithControls title={exclusion.enabled ? "Disable Exclusion" : "Enable Exclusion"} slim={true} />

                    <p>
                      {exclusion.enabled ?
                        "A disabled exclusion is kept but no longer applied. Fingerprint changes of the assets " +
                        "it covers raise alerts again."
                        : "Enable the exclusion to apply it again to the next reported DHCP transactions."}
                    </p>

                    <button className={"fi-btn fi-btn-sm " + (exclusion.enabled ? "fi-btn-warn" : "fi-btn-ok")}
                            onClick={onToggleEnabled}>
                      {exclusion.enabled ? "Disable Exclusion" : "Enable Exclusion"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="fi-col-6">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <CardTitleWithControls title="Delete Exclusion" slim={true} />

                    <p>
                      Fingerprint changes of the assets this exclusion covers raise alerts again after it is deleted.
                    </p>

                    <button className="fi-btn fi-btn-sm fi-btn-danger" onClick={onDelete}>Delete Exclusion</button>
                  </div>
                </div>
              </div>
            </div> : null}
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Covered Assets"
                                     refreshAction={() => setRevision(new Date())} />

              <p className="fi-text-muted">
                Known assets this exclusion currently covers. Assets discovered later that match the criteria are
                covered as well.
              </p>

              <DHCPFingerprintExclusionImpact impact={exclusion.impact} />
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}
