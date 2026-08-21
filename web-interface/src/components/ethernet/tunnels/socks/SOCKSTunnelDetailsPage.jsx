import React from "react";
import {useParams} from "react-router-dom";
import ApiRoutes from "../../../../util/ApiRoutes";
import SOCKSTunnelDetails from "./SOCKSTunnelDetails";
import usePageTitle from "../../../../util/UsePageTitle";

export default function SOCKSTunnelDetailsPage() {

  usePageTitle("SOCKS Tunnel Details");

  const { sessionId } = useParams();

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-12">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><a href={ApiRoutes.ETHERNET.OVERVIEW}>Ethernet</a></li>
                <li className="fi-breadcrumb-item">Tunnels</li>
                <li className="fi-breadcrumb-item"><a href={ApiRoutes.ETHERNET.TUNNELS.SOCKS.INDEX}>SOCKS Tunnels</a></li>
                <li className="fi-breadcrumb-item active" aria-current="page">{sessionId}</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12">
            <h1>
              SOCKS Tunnel &quot;{sessionId}&quot;
            </h1>
          </div>
        </div>

        <SOCKSTunnelDetails sessionId={sessionId} />

      </React.Fragment>
  )

}