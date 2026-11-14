import {Link} from "react-router-dom";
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
                <Link to={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Authentication &amp; Authorization</Link>
              </li>
              <li className="fi-breadcrumb-item">Organizations</li>
              <li className="fi-breadcrumb-item active" aria-current="page">{organization.name}</li>
            </ol>
          </nav>
        </div>
        <div className="fi-col-3">
            <span className="fi-float-end">
              {user.is_superadmin ?
                  <Link className="fi-btn fi-btn-light"
                     to={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.EDIT(organization.id)}>
                    Edit Organization
                  </Link> : null}
            </span>
        </div>
      </div>
  )

}