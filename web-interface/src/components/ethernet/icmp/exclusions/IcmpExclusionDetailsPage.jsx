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
import IcmpService from "../../../../services/ethernet/IcmpService";
import {UserContext} from "../../../../App";
import {userHasPermission} from "../../../../util/Tools";

const icmpService = new IcmpService();

const typeName = (t) => t === "REDIRECT" ? "Redirect" : t === "TRACEROUTE" ? "Traceroute" : t;

export default function IcmpExclusionDetailsPage() {

  const {uuid} = useParams();
  const [organizationId, tenantId] = useSelectedTenant();
  const user = useContext(UserContext);
  const canEdit = userHasPermission(user, "ethernet_monitoring_manage");

  const [exclusion, setExclusion] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [redirect, setRedirect] = useState(false);
  const [revision, setRevision] = useState(new Date());

  usePageTitle(exclusion ? `ICMP Exclusion: ${exclusion.name}` : "ICMP Exclusion Details");

  useEffect(() => {
    setExclusion(null);
    icmpService.findExclusion(uuid, organizationId, tenantId, setExclusion, () => setNotFound(true));
  }, [uuid, organizationId, tenantId, revision]);

  const onToggleEnabled = (e) => {
    e.preventDefault();
    icmpService.setExclusionEnabled(uuid, organizationId, tenantId, !exclusion.enabled, () => {
      toast.success(exclusion.enabled ? "Exclusion disabled." : "Exclusion enabled.");
      setRevision(new Date());
    });
  }

  const onDelete = (e) => {
    e.preventDefault();
    if (!confirm("Really delete this exclusion? Suppressed detections are detected again with the next detection run.")) {
      return;
    }
    icmpService.deleteExclusion(uuid, organizationId, tenantId, () => {
      toast.success("Exclusion deleted.");
      setRedirect(true);
    });
  }

  if (redirect) {
    return <Navigate to={ApiRoutes.ETHERNET.ICMP.EXCLUSIONS.INDEX} />
  }

  if (notFound) {
    return (
      <div className="fi-note fi-note-warn">
        Exclusion not found. <Link to={ApiRoutes.ETHERNET.ICMP.EXCLUSIONS.INDEX}>Back to Exclusions</Link>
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

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <nav aria-label="breadcrumb">
            <ol className="fi-breadcrumb">
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.OVERVIEW}>Ethernet</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.ICMP.OVERVIEW}>ICMP</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.ICMP.EXCLUSIONS.INDEX}>Exclusions</Link></li>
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
          <Link to={ApiRoutes.ETHERNET.ICMP.EXCLUSIONS.INDEX} className="fi-btn fi-btn-ghost fi-me-1">Back</Link>
          {canEdit ?
            <Link to={ApiRoutes.ETHERNET.ICMP.EXCLUSIONS.EDIT(exclusion.uuid)} className="fi-btn fi-btn-light">Edit</Link>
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
                <dt>Suppressed Detections</dt>
                <dd>{numeral(exclusion.match_count).format("0,0")}</dd>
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

              <p className="fi-text-muted">A detection is suppressed when all of these match.</p>

              <dl className="fi-mb-0">
                {criterion("Detection Types", exclusion.detection_types ? exclusion.detection_types.map(typeName).join(", ") : null)}
                {criterion("Source Address", exclusion.source_cidr)}
                {criterion("Source MAC", exclusion.source_mac)}
                {criterion("Advertised Gateway", exclusion.gateway_cidr)}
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
                        "A disabled exclusion is kept but no longer applied. Suppressed detections are detected " +
                        "again with the next detection run."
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
                      Suppressed detections are detected again with the next detection run.
                    </p>

                    <button className="fi-btn fi-btn-sm fi-btn-danger" onClick={onDelete}>Delete Exclusion</button>
                  </div>
                </div>
              </div>
            </div> : null}
        </div>
      </div>
    </React.Fragment>
  )

}
