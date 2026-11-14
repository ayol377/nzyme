import React from "react";
import {Link, useParams} from "react-router-dom";
import ApiRoutes from "../../../../util/ApiRoutes";
import VPNTunnelDetails from "./VPNTunnelDetails";
import usePageTitle from "../../../../util/UsePageTitle";

export default function VPNTunnelDetailsPage() {

  usePageTitle("VPN Connection Details");

  const { sessionId } = useParams();

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-12">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.OVERVIEW}>Ethernet</Link></li>
                <li className="fi-breadcrumb-item">Tunnels</li>
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.TUNNELS.VPN.INDEX}>VPN Connections</Link></li>
                <li className="fi-breadcrumb-item active" aria-current="page">{sessionId}</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-9">
            <h1>
              VPN Connection &quot;{sessionId}&quot;
            </h1>
          </div>
          <div className="fi-col-3 fi-text-end">
            <Link to={ApiRoutes.ETHERNET.TUNNELS.VPN.INDEX} className="fi-btn fi-btn-ghost">Back</Link>
          </div>
        </div>

        <VPNTunnelDetails sessionId={sessionId} />

      </React.Fragment>
  )

}
