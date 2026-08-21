import React, {useContext} from "react";
import Routes from "../../../../../util/ApiRoutes";
import {UserContext} from "../../../../../App";

export default function OrganizationHeader(props) {

  const organization = props.organization;

  const user = useContext(UserContext);

  return (
      <div className="fi-row">
        <div className="fi-col-9">
          <nav aria-label="breadcrumb">
            <ol className="fi-breadcrumb">
              <li className="fi-breadcrumb-item">
                <a href={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Authentication &amp; Authorization</a>
              </li>
              <li className="fi-breadcrumb-item">Organizations</li>
              <li className="fi-breadcrumb-item active" aria-current="page">{organization.name}</li>
            </ol>
          </nav>
        </div>
        <div className="fi-col-3">
            <span className="fi-float-end">
              {user.is_superadmin ?
                  <a className="fi-btn fi-btn-light"
                     href={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.EDIT(organization.id)}>
                    Edit Organization
                  </a> : null}
            </span>
        </div>
      </div>
  )

}