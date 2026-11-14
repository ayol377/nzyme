import React, {useContext, useEffect, useState} from "react";
import {Link, Navigate, useParams} from "react-router-dom";
import moment from "moment";
import numeral from "numeral";
import {toast} from "react-toastify";
import ApiRoutes from "../../../../util/ApiRoutes";
import usePageTitle from "../../../../util/UsePageTitle";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import LoadingSpinner from "../../../misc/LoadingSpinner";
import CardTitleWithControls from "../../../shared/CardTitleWithControls";
import ReconService from "../../../../services/ethernet/ReconService";
import {UserContext} from "../../../../App";
import {userHasPermission} from "../../../../util/Tools";
import ReconExclusionImpact from "./ReconExclusionImpact";
import {reconScanTypeToName} from "../ReconScanType";

const reconService = new ReconService();

export default function ReconExclusionDetailsPage() {

  const {uuid} = useParams();
  const [organizationId, tenantId] = useSelectedTenant();
  const user = useContext(UserContext);
  const canEdit = userHasPermission(user, "ethernet_monitoring_manage");

  const [exclusion, setExclusion] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [redirect, setRedirect] = useState(false);
  const [revision, setRevision] = useState(new Date());

  usePageTitle(exclusion ? `Recon Exclusion: ${exclusion.name}` : "Recon Exclusion Details");

  useEffect(() => {
    setExclusion(null);
    reconService.findExclusion(uuid, organizationId, tenantId, setExclusion, () => setNotFound(true));
  }, [uuid, organizationId, tenantId, revision]);

  const onToggleEnabled = (e) => {
    e.preventDefault();

    reconService.setExclusionEnabled(uuid, organizationId, tenantId, !exclusion.enabled, () => {
      toast.success(exclusion.enabled ? "Exclusion disabled." : "Exclusion enabled.");
      setRevision(new Date());
    });
  }

  const onApply = (e) => {
    e.preventDefault();

    const impact = exclusion.impact;
    if (!confirm("Delete the " + impact.matching_scans + " existing " +
        (impact.matching_scans === 1 ? "scan" : "scans") + " matching this exclusion now? This cannot be undone.")) {
      return;
    }

    reconService.applyExclusion(uuid, organizationId, tenantId, (response) => {
      toast.success("Deleted " + numeral(response.data.matching_scans).format("0,0") + " scans.");
      setRevision(new Date());
    });
  }

  const onDelete = (e) => {
    e.preventDefault();

    if (!confirm("Really delete this exclusion? Devices it matched are detected again with the next detection run.")) {
      return;
    }

    reconService.deleteExclusion(uuid, organizationId, tenantId, () => {
      toast.success("Exclusion deleted.");
      setRedirect(true);
    });
  }

  if (redirect) {
    return <Navigate to={ApiRoutes.ETHERNET.RECON.SCANS.EXCLUSIONS.INDEX} />
  }

  if (notFound) {
    return (
      <div className="fi-note fi-note-warn">
        Exclusion not found. <Link to={ApiRoutes.ETHERNET.RECON.SCANS.EXCLUSIONS.INDEX}>Back to Exclusions</Link>
      </div>
    )
  }

  if (!exclusion) {
    return <LoadingSpinner />
  }

  const criterion = (label, value) => {
    if (!value) {
      return null;
    }

    return (
      <React.Fragment>
        <dt>{label}</dt>
        <dd className="machine-data">{value}</dd>
      </React.Fragment>
    )
  }

  const hasMatches = exclusion.impact && exclusion.impact.matching_scans > 0;

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <nav aria-label="breadcrumb">
            <ol className="fi-breadcrumb">
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.OVERVIEW}>Ethernet</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.RECON.SCANS.INDEX}>Recon</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.RECON.SCANS.EXCLUSIONS.INDEX}>Exclusions</Link></li>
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
          <Link to={ApiRoutes.ETHERNET.RECON.SCANS.EXCLUSIONS.INDEX} className="fi-btn fi-btn-ghost fi-me-1">Back</Link>
          {canEdit ?
            <Link to={ApiRoutes.ETHERNET.RECON.SCANS.EXCLUSIONS.EDIT(exclusion.uuid)} className="fi-btn fi-btn-light">Edit</Link>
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
                <dt>Suppressed Scans</dt>
                <dd title="Scan candidates that were kept out of detection, counted once per detection run">
                  {numeral(exclusion.match_count).format("0,0")}
                </dd>
                <dt>Matching Existing Scans</dt>
                <dd>
                  {exclusion.impact ? numeral(exclusion.impact.matching_scans).format("0,0") : <span className="fi-text-muted">n/a</span>}
                </dd>
                <dt>Created</dt>
                <dd title={moment(exclusion.created_at).format()}>{moment(exclusion.created_at).fromNow()}</dd>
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
                A scan is excluded when all of these match.
              </p>

              <dl className="fi-mb-0">
                {criterion("Scan Types", exclusion.scan_types ? exclusion.scan_types.map(reconScanTypeToName).join(", ") : null)}
                {criterion("Scanner Address", exclusion.source_cidr)}
                {criterion("Scanner MAC", exclusion.source_mac)}
                {criterion("Target Network", exclusion.target_cidr)}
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
                        "A disabled exclusion is kept but no longer applied. Devices it matched are detected again " +
                        "with the next detection run."
                        : "Enable the exclusion to apply it again with the next detection run."}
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
                      Deleting the exclusion does not restore scans that were deleted with it. Devices it matched
                      are detected again with the next detection run.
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
              <CardTitleWithControls title="Existing Scans"
                                     refreshAction={() => setRevision(new Date())} />

              <p className="fi-text-muted">
                Scans that already exist and match this exclusion. They are no longer updated and do not raise
                alerts, but are kept for reference until you delete them.
              </p>

              <ReconExclusionImpact impact={exclusion.impact} />

              {canEdit && hasMatches ?
                <p className="fi-mt-3 fi-mb-0">
                  <a href="#" className="fi-btn fi-btn-sm fi-btn-danger" onClick={onApply}>Delete Matching Scans</a>
                </p> : null}
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}
