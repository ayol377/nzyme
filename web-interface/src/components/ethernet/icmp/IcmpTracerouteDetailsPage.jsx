import React, {useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import moment from "moment";
import numeral from "numeral";
import ApiRoutes from "../../../util/ApiRoutes";
import usePageTitle from "../../../util/UsePageTitle";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";
import LoadingSpinner from "../../misc/LoadingSpinner";
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import L4Address from "../shared/L4Address";
import EthernetMacAddress from "../../shared/context/macs/EthernetMacAddress";
import IcmpService from "../../../services/ethernet/IcmpService";

const icmpService = new IcmpService();

export default function IcmpTracerouteDetailsPage() {

  const {uuid} = useParams();
  const [organizationId, tenantId] = useSelectedTenant();
  const [traceroute, setTraceroute] = useState(null);
  const [notFound, setNotFound] = useState(false);

  usePageTitle(traceroute ? "Traceroute Details" : "Traceroute");

  useEffect(() => {
    setTraceroute(null);
    setNotFound(false);
    icmpService.findTraceroute(uuid, organizationId, tenantId, setTraceroute, () => setNotFound(true));
  }, [uuid, organizationId, tenantId]);

  if (notFound) {
    return (
      <div className="fi-note fi-note-warn">
        Traceroute not found. <Link to={ApiRoutes.ETHERNET.ICMP.TRACEROUTES.INDEX}>Back to Traceroutes</Link>
      </div>
    )
  }

  if (!traceroute) {
    return <LoadingSpinner />
  }

  const addr = (data, plain) => data ? <L4Address address={data} hidePort withAssetName /> : <span className="machine-data">{plain}</span>;

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <nav aria-label="breadcrumb">
            <ol className="fi-breadcrumb">
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.OVERVIEW}>Ethernet</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.ICMP.OVERVIEW}>ICMP</Link></li>
              <li className="fi-breadcrumb-item"><Link to={ApiRoutes.ETHERNET.ICMP.TRACEROUTES.INDEX}>Traceroutes</Link></li>
              <li className="fi-breadcrumb-item active" aria-current="page">Traceroute</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-9"><h1>Traceroute</h1></div>
        <div className="fi-col-3 fi-text-end">
          <Link to={ApiRoutes.ETHERNET.ICMP.TRACEROUTES.INDEX} className="fi-btn fi-btn-ghost">Back</Link>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-6">
          <div className="fi-card"><div className="fi-card-body">
            <CardTitleWithControls title="Traceroute" />
            <dl className="fi-mb-0">
              <dt>Tracing Host</dt>
              <dd>{addr(traceroute.source_address_data, traceroute.source_address)}</dd>
              <dt>Tracing Host MAC</dt>
              <dd>{traceroute.source_mac ? <EthernetMacAddress addressWithContext={traceroute.source_mac} withAssetLink withAssetName /> : <span className="fi-text-muted">n/a</span>}</dd>
              <dt>Destination</dt>
              <dd>{addr(traceroute.destination_address_data, traceroute.destination_address)}</dd>
              <dt>Probe Protocol</dt>
              <dd className="fi-mb-0">{traceroute.protocol_name ? traceroute.protocol_name : <span className="fi-text-muted">n/a</span>}</dd>
            </dl>
          </div></div>
        </div>

        <div className="fi-col-6">
          <div className="fi-card"><div className="fi-card-body">
            <CardTitleWithControls title="Path" />
            <dl className="fi-mb-0">
              <dt>Destination Reached</dt>
              <dd>{traceroute.destination_reached ? "Yes" : <span className="fi-text-muted">No</span>}</dd>
              <dt>Routers Answering ({traceroute.routers.length})</dt>
              <dd className="machine-data">
                {traceroute.routers.length === 0 ? <span className="fi-text-muted">None</span> : traceroute.routers.join(", ")}
              </dd>
              <dt>Packets</dt>
              <dd>{numeral(traceroute.packet_count).format("0,0")}</dd>
              <dt>First Seen</dt>
              <dd title={moment(traceroute.first_seen).format()}>{moment(traceroute.first_seen).fromNow()}</dd>
              <dt>Last Seen</dt>
              <dd className="fi-mb-0" title={moment(traceroute.last_seen).format()}>{moment(traceroute.last_seen).fromNow()}</dd>
            </dl>
          </div></div>
        </div>
      </div>
    </React.Fragment>
  )

}
