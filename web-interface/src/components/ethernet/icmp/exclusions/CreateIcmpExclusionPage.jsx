import React, {useState} from "react";
import {Link, Navigate} from "react-router-dom";
import {toast} from "react-toastify";
import ApiRoutes from "../../../../util/ApiRoutes";
import usePageTitle from "../../../../util/UsePageTitle";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import IcmpService from "../../../../services/ethernet/IcmpService";
import IcmpExclusionForm from "./IcmpExclusionForm";

const icmpService = new IcmpService();

export default function CreateIcmpExclusionPage() {

  usePageTitle("Create ICMP Exclusion");

  const [organizationId, tenantId] = useSelectedTenant();
  const [redirect, setRedirect] = useState(false);

  const create = (payload, onError) => {
    icmpService.createExclusion(organizationId, tenantId, payload, () => {
      toast.success("Exclusion created.");
      setRedirect(true);
    }, onError);
  }

  if (redirect) {
    return <Navigate to={ApiRoutes.ETHERNET.ICMP.EXCLUSIONS.INDEX} />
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
              <li className="fi-breadcrumb-item active" aria-current="page">Create</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-8"><h1>Create Exclusion</h1></div>
        <div className="fi-col-4 fi-text-end">
          <Link to={ApiRoutes.ETHERNET.ICMP.EXCLUSIONS.INDEX} className="fi-btn fi-btn-light">Back to Exclusions</Link>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12 fi-col-8">
          <div className="fi-card">
            <div className="fi-card-body">
              <IcmpExclusionForm submitText="Create Exclusion" onSubmit={create} />
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}
