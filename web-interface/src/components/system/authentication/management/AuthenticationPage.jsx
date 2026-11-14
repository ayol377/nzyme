import React, {useContext} from "react";
import ApiRoutes from "../../../../util/ApiRoutes";
import OrganizationsTable from "./organizations/OrganizationsTable";
import GlobalSessions from "./sessions/GlobalSessions";
import SuperAdminTable from "./users/superadmins/SuperAdminTable";
import {Link, Navigate} from "react-router-dom";
import Routes from "../../../../util/ApiRoutes";
import {UserContext} from "../../../../App";
import usePageTitle from "../../../../util/UsePageTitle";

function AuthenticationPage() {

  usePageTitle("Authentication & Authorization");

  const user = useContext(UserContext);

  // Send an Org Admin directly to their org page because they won't be able to access anything here.
  if (user.is_orgadmin) {
    return <Navigate to={Routes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.DETAILS(user.organization_id)} />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <h1>Authentication &amp; Authorization</h1>
          </div>

          <div className="fi-col-2">
            <Link to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.SETTINGS} className="fi-btn fi-btn-light fi-float-end">
              Settings
            </Link>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-row">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Organizations</h3>

                    <OrganizationsTable />

                    <Link to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.CREATE}
                       className="fi-btn fi-btn-sm fi-btn-ghost">
                      Create Organization
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="fi-row fi-mt-3">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Super Administrators</h3>

                    <SuperAdminTable />

                    <Link to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.SUPERADMINS.CREATE}
                       className="fi-btn fi-btn-sm fi-btn-ghost">
                      Create Super Administrator
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>All Active Sessions</h3>

                <GlobalSessions />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default AuthenticationPage;