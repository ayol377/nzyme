import React from 'react';
import {Link, Navigate} from "react-router-dom";
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import UavService from "../../../services/UavService";
import Routes from "../../../util/ApiRoutes";
import {toast} from "react-toastify";
import UavTypeForm from "./UavTypeForm";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";
import usePageTitle from "../../../util/UsePageTitle";

const uavService = new UavService();

export default function CreateCustomTypePage() {

  usePageTitle("Create custom UAV type");

  const [organizationId, tenantId] = useSelectedTenant();

  const [redirect, setRedirect] = React.useState(false);

  const onFormSubmitted = (matchType, matchValue, defaultClassification, type, model, name, onFailure) => {
    uavService.createCustomType(organizationId, tenantId, matchType, matchValue, defaultClassification, type, model, name,
        () => {
          toast.success("Custom UAV type created.");
          setRedirect(true);
        }, onFailure)
  }

  if (redirect) {
    return <Navigate to={Routes.UAV.TYPES.INDEX} />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item">UAVs</li>
                <li className="fi-breadcrumb-item"><Link to={Routes.UAV.TYPES.INDEX}>Types</Link></li>
                <li className="fi-breadcrumb-item">Custom Types</li>
                <li className="fi-breadcrumb-item active" aria-current="page">Create</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-2">
            <Link className="fi-btn fi-btn-ghost fi-float-end" to={Routes.UAV.TYPES.INDEX}>
              Back
            </Link>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <h1>Create Custom Unmanned Aerial Vehicle (UAV) Type</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Create Type" />

                <UavTypeForm onSubmit={onFormSubmitted} matchType="EXACT" type="GENERIC" submitText="Create Type" />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}