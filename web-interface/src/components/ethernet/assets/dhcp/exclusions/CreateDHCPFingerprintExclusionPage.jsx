import React, {useState} from "react";
import {Link, Navigate, useLocation} from "react-router-dom";
import {toast} from "react-toastify";
import ApiRoutes from "../../../../../util/ApiRoutes";
import usePageTitle from "../../../../../util/UsePageTitle";
import useSelectedTenant from "../../../../system/tenantselector/useSelectedTenant";
import AssetsService from "../../../../../services/ethernet/AssetsService";
import DHCPFingerprintExclusionForm from "./DHCPFingerprintExclusionForm";

const assetsService = new AssetsService();

const prefillFromMac = (mac) => {
  return {
    name: "Exclude " + mac,
    description: "Created from the list of assets with flaky DHCP fingerprints.",
    mac: mac
  };
}

export default function CreateDHCPFingerprintExclusionPage() {

  usePageTitle("Create DHCP Fingerprint Exclusion");

  const [organizationId, tenantId] = useSelectedTenant();
  const query = new URLSearchParams(useLocation().search);
  const mac = query.get("mac");

  const [redirect, setRedirect] = useState(false);

  const create = (payload, onError) => {
    assetsService.createDHCPFingerprintExclusion(organizationId, tenantId, payload, () => {
      toast.success("Exclusion created.");
      setRedirect(true);
    }, onError);
  }

  if (redirect) {
    return <Navigate to={ApiRoutes.ETHERNET.ASSETS.DHCP.EXCLUSIONS.INDEX} />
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
              <li className="fi-breadcrumb-item active" aria-current="page">Create</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-8">
          <h1>Create Exclusion</h1>
        </div>

        <div className="fi-col-4 fi-text-end">
          <Link to={ApiRoutes.ETHERNET.ASSETS.DHCP.EXCLUSIONS.INDEX} className="fi-btn fi-btn-light">Back to Exclusions</Link>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12 fi-col-8">
          <div className="fi-card">
            <div className="fi-card-body">
              <DHCPFingerprintExclusionForm organizationId={organizationId}
                                            tenantId={tenantId}
                                            initialValues={mac ? prefillFromMac(mac) : {}}
                                            submitText="Create Exclusion"
                                            onSubmit={create} />
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}
