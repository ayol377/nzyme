import React, {useEffect, useState} from "react";
import {Link, Navigate, useParams} from "react-router-dom";
import {toast} from "react-toastify";
import ApiRoutes from "../../../../util/ApiRoutes";
import usePageTitle from "../../../../util/UsePageTitle";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import LoadingSpinner from "../../../misc/LoadingSpinner";
import SpoofingService from "../../../../services/ethernet/SpoofingService";
import SpoofingExclusionForm from "./SpoofingExclusionForm";

const spoofingService = new SpoofingService();

export default function EditSpoofingExclusionPage() {

  usePageTitle("Edit Spoofing Exclusion");

  const {uuid} = useParams();
  const [organizationId, tenantId] = useSelectedTenant();

  const [exclusion, setExclusion] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    setExclusion(null);
    spoofingService.findExclusion(uuid, organizationId, tenantId, setExclusion, () => setNotFound(true));
  }, [uuid, organizationId, tenantId]);

  const save = (payload, onError) => {
    spoofingService.updateExclusion(uuid, organizationId, tenantId, payload, () => {
      toast.success("Exclusion updated.");
      setRedirect(true);
    }, onError);
  }

  if (redirect) {
    return <Navigate to={ApiRoutes.ETHERNET.SPOOFING.EXCLUSIONS.DETAILS(uuid)} />
  }

  if (notFound) {
    return (
      <div className="fi-note fi-note-warn">
        Exclusion not found. <Link to={ApiRoutes.ETHERNET.SPOOFING.EXCLUSIONS.INDEX}>Back to Exclusions</Link>
      </div>
    )
  }

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <nav aria-label="breadcrumb">
            <ol className="fi-breadcrumb">
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.OVERVIEW}>Ethernet</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.SPOOFING.ARP.INDEX}>Spoofing</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.SPOOFING.EXCLUSIONS.INDEX}>Exclusions</Link></li>
              {exclusion ?
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.SPOOFING.EXCLUSIONS.DETAILS(exclusion.uuid)}>{exclusion.name}</Link></li>
                : null}
              <li className="fi-breadcrumb-item active" aria-current="page">Edit</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-8">
          <h1>Edit Exclusion {exclusion ? <span>&quot;{exclusion.name}&quot;</span> : null}</h1>
        </div>

        <div className="fi-col-4 fi-text-end">
          <Link to={ApiRoutes.ETHERNET.SPOOFING.EXCLUSIONS.DETAILS(uuid)} className="fi-btn fi-btn-light">Back</Link>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12 fi-col-8">
          <div className="fi-card">
            <div className="fi-card-body">
              {exclusion ?
                <SpoofingExclusionForm organizationId={organizationId}
                                       tenantId={tenantId}
                                       initialValues={{
                                         name: exclusion.name,
                                         description: exclusion.description ? exclusion.description : "",
                                         enabled: exclusion.enabled,
                                         types: exclusion.types ? exclusion.types : [],
                                         address_cidr: exclusion.address_cidr ? exclusion.address_cidr : "",
                                         mac: exclusion.mac ? exclusion.mac : ""
                                       }}
                                       submitText="Save Exclusion"
                                       onSubmit={save} />
                : <LoadingSpinner />}
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}
