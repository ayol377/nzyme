import React, {useState} from "react";
import Routes from "../../../../../util/ApiRoutes";
import OrganizationForm from "./OrganizationForm";
import AuthenticationManagementService from "../../../../../services/AuthenticationManagementService";
import {Link, Navigate} from "react-router-dom";
import {toast} from "react-toastify";
import usePageTitle from "../../../../../util/UsePageTitle";

const authenticationMgmtService = new AuthenticationManagementService();

function CreateOrganizationPage() {

  usePageTitle("Create Organization");

  const [redirect, setRedirect] = useState(false);

  const onFormSubmitted = function (name, description) {
    authenticationMgmtService.createOrganization(name, description, function() {
      toast.success('Organization created.');
      setRedirect(true);
    })
  }

  if (redirect) {
    return <Navigate to={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX} />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item">
                  <Link to={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Authentication &amp; Authorization</Link>
                </li>
                <li className="fi-breadcrumb-item active" aria-current="page">Create Organization</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-2">
            <Link className="fi-btn fi-btn-ghost fi-float-end" to={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Back</Link>
          </div>

          <div className="fi-col-12">
            <h1>Create Organization</h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <OrganizationForm onClick={onFormSubmitted} submitText="Create Organization" />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default CreateOrganizationPage;