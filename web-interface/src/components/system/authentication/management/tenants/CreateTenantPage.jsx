import React, {useEffect, useState} from "react";
import Routes from "../../../../../util/ApiRoutes";
import AuthenticationManagementService from "../../../../../services/AuthenticationManagementService";
import {Navigate, useParams} from "react-router-dom";
import {toast} from "react-toastify";
import LoadingSpinner from "../../../../misc/LoadingSpinner";
import TenantForm from "./TenantForm";
import usePageTitle from "../../../../../util/UsePageTitle";

const authenticationMgmtService = new AuthenticationManagementService();

function CreateTenantPage() {

  usePageTitle("Create Tenant");

  const { organizationId } = useParams();

  const [organization, setOrganization] = useState(null);
  const [redirect, setRedirect] = useState(false);

  useEffect(() => {
    authenticationMgmtService.findOrganization(organizationId, setOrganization);
  }, [organizationId])

  const onFormSubmitted = function (name,
                                    description,
                                    sessionTimeoutMinutes,
                                    sessionInactivityTimeoutMinutes,
                                    mfaTimeoutMinutes) {
    authenticationMgmtService.createTenantOfOrganization(organizationId, name, description,
        sessionTimeoutMinutes, sessionInactivityTimeoutMinutes, mfaTimeoutMinutes, function() {
      toast.success('Tenant created.');
      setRedirect(true);
    })
  }

  if (redirect) {
    return <Navigate to={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.TENANTS_PAGE(organizationId)} />
  }

  if (!organization) {
    return <LoadingSpinner />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item">
                  <a href={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Authentication &amp; Authorization</a>
                </li>
                <li className="fi-breadcrumb-item">
                  <a href={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.DETAILS(organization.id)}>{organization.name}</a>
                </li>
                <li className="fi-breadcrumb-item">
                  <a href={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.TENANTS_PAGE(organization.id)}>
                    Tenants
                  </a>
                </li>
                <li className="fi-breadcrumb-item active" aria-current="page">Create</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-2">
            <a className="fi-btn fi-btn-ghost fi-float-end"
               href={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.TENANTS_PAGE(organization.id)}>
              Back
            </a>
          </div>

          <div className="fi-col-12">
            <h1>Create Tenant</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <TenantForm onClick={onFormSubmitted}
                            sessionTimeoutMinutes="12"
                            sessionTimeoutMinutesUnit="hours"
                            sessionInactivityTimeoutMinutes="15"
                            mfaTimeoutMinutes="5"
                            submitText="Create Tenant" />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default CreateTenantPage;