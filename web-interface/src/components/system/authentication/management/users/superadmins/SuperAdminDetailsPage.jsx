import React, {useEffect, useState} from "react";
import {Link, Navigate, useParams} from "react-router-dom";
import LoadingSpinner from "../../../../../misc/LoadingSpinner";
import AuthenticationManagementService from "../../../../../../services/AuthenticationManagementService";
import ApiRoutes from "../../../../../../util/ApiRoutes";
import moment from "moment";
import {toast} from "react-toastify";
import LastUserActivity from "../shared/LastUserActivity";
import LoginThrottleWarning from "../shared/LoginThrottleWarning";
import usePageTitle from "../../../../../../util/UsePageTitle";

const authenticationManagementService = new AuthenticationManagementService();

function SuperAdminDetailsPage() {

  usePageTitle("Super Administrator Details");


  const { userId } = useParams();

  const [user, setUser] = useState(null);
  const [isDeletable, setIsDeletable] = useState(null);
  const [apiKeys, setApiKeys] = useState(null);

  const [redirect, setRedirect] = useState(false);

  const deleteSuperAdmin = function() {
    if (!confirm("Really delete super administrator?")) {
      return;
    }

    authenticationManagementService.deleteSuperAdmin(userId, function() {
      setRedirect(true);
      toast.success('Super administrator deleted.');
    });
  }

  const resetMfa = function() {
    if (!confirm("Really reset MFA credentials for this user?")) {
      return;
    }

    authenticationManagementService.resetMFAOfSuperAdmin(userId, function() {
      toast.success('MFA successfully reset.');
    });
  }

  const apiKeysTable = () => {
    if (!apiKeys || apiKeys.length === 0) {
      return <div className="fi-note fi-note-info fi-mb-0">No API keys.</div>
    }

    return (
      <table className="fi-table fi-table-sm fi-mb-0">
        <thead>
        <tr>
          <th>Name</th>
          <th>Created</th>
          <th>Expires</th>
          <th>Last Activity</th>
        </tr>
        </thead>
        <tbody>
        {apiKeys.map((key, i) => {
          return (
            <tr key={"apikey-" + i}>
              <td>{key.name}</td>
              <td title={moment(key.created_at).format()}>
                {moment(key.created_at).fromNow()}
              </td>
              <td>
                {key.expires_at ? moment(key.expires_at).format() : "Never"}
              </td>
              <td>
                {key.last_activity ? moment(key.last_activity).format() : "Never used"}
              </td>
            </tr>
          )
        })}
        </tbody>
      </table>
    )
  }

  useEffect(() => {
    authenticationManagementService.findSuperAdmin(userId, setUser, setIsDeletable, setApiKeys);
  }, [userId])

  if (redirect) {
    return <Navigate to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX} />
  }

  if (!user) {
    return <LoadingSpinner />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-9">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item">
                  <Link to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>Authentication &amp; Authorization</Link>
                </li>
                <li className="fi-breadcrumb-item">Super Administrators</li>
                <li className="fi-breadcrumb-item active" aria-current="page">{user.email}</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-3">
            <span className="fi-float-end">
              <Link className="fi-btn fi-btn-ghost" to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}>
                Back
              </Link>{' '}
              <Link className="fi-btn fi-btn-light" to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.SUPERADMINS.EDIT(user.id)}>
                Edit User
              </Link>
            </span>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <h1>Super Administrator &quot;{user.email}&quot;</h1>
          </div>
        </div>

        <LoginThrottleWarning show={user.is_login_throttled} />

        <div className="fi-row fi-mt-3">
          <div className="fi-col-8">
            <div className="fi-row">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>User Details</h3>

                    <dl className="fi-mb-0">
                      <dt>Email Address / Username</dt>
                      <dd>{user.email}</dd>

                      <dt>Full Name</dt>
                      <dd>{user.name}</dd>

                      <dt>MFA</dt>
                      <dd>
                        {user.mfa_disabled ?
                            <span className="fi-text-warn">Disabled</span>
                            : <span className="fi-text-ok">Enabled</span>
                        }
                      </dd>

                      <dt>Created At</dt>
                      <dd title={moment(user.created_at).format()}>
                        {moment(user.created_at).fromNow()}
                      </dd>

                      <dt>Updated At</dt>
                      <dd title={moment(user.updated_at).format()}>
                        {moment(user.updated_at).fromNow()}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="fi-row fi-mt-3">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Last Activity</h3>

                    <LastUserActivity
                        timestamp={user.last_activity}
                        remoteAddress={user.last_remote_ip}
                        remoteCountry={user.last_geo_country}
                        remoteCity={user.last_geo_city}
                        remoteAsn={user.last_geo_asn} />
                  </div>
                </div>
              </div>
            </div>

            <div className="fi-row fi-mt-3">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>API Keys</h3>

                    {apiKeysTable()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="fi-col-4">
            <div className="fi-row">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Delete User</h3>

                    <p>
                      Note that you cannot delete yourself and you also cannot delete the last remaining super
                      administrator of this Nzyme system.
                    </p>

                    <button className="fi-btn fi-btn-sm fi-btn-danger" onClick={deleteSuperAdmin} disabled={!isDeletable}>
                      Delete User
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="fi-row fi-mt-3">
              <div className="fi-col-12">
                <div className="fi-card">
                  <div className="fi-card-body">
                    <h3>Reset MFA</h3>

                    <p>
                      The user will be logged out and prompted to set up new MFA credentials after logging back in.
                    </p>

                    <button className="fi-btn fi-btn-sm fi-btn-warn" onClick={resetMfa}>
                      Reset MFA Credentials
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}

export default SuperAdminDetailsPage;