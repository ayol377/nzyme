import React, {useContext} from 'react'
import ApiRoutes from '../../util/ApiRoutes'
import {Link} from "react-router-dom";
import NavigationLink from './NavigationLink'
import SidebarSubmenu from './SidebarSubmenu'
import UserProfileBlock from "./UserProfileBlock";
import SidebarCollapseButton from "./SidebarCollapseButton";

import {AlertContext, UserContext} from "../../App";
import {userHasPermission, userHasSubsystem} from "../../util/Tools";
import AlertedHealthIndicatorIcon from "../misc/AlertedHealthIndicatorIcon";
import AssetImage from "../misc/AssetImage";

function Sidebar(props) {

  const user = useContext(UserContext);
  const alerts = useContext(AlertContext);
  const branding = props.branding;
  const collapsed = props.collapsed;
  const setCollapsed = props.setCollapsed;

  return (
      <nav className="fi-side" data-collapsed={collapsed ? "true" : undefined}>
        <div>
          <p className="fi-side-brand" style={{margin: 0}}>
            <Link to={ApiRoutes.DASHBOARD}>
              {branding.sidebar_title_text === "nzyme"
                  ? <AssetImage filename="navlogo.png" filenameHover="navlogo_hover.png" />
                  : <span className="fi-side-brand-text">{branding.sidebar_title_text}</span>}
            </Link>
          </p>
          {branding.sidebar_subtitle_text
              ? <p className="fi-side-subtitle">{branding.sidebar_subtitle_text}</p> : null}
        </div>

        <UserProfileBlock user={user}/>

        <ul className="fi-nav" id="menu">
          <NavigationLink
              href={ApiRoutes.DASHBOARD}
              title="Briefing"
              icon={<i className="fa-regular fa-newspaper"/>}/>

          <NavigationLink
            href={ApiRoutes.LOCATIONS.INDEX}
            title="Locations"
            icon={<i className="fa-solid fa-globe"/>}/>

          <SidebarSubmenu title="Ethernet"
                          subhref="/ethernet"
                          icon={<i className="fa-solid fa-network-wired"/>}
                          show={userHasSubsystem(user, "ethernet")}>
            <NavigationLink
                href={ApiRoutes.ETHERNET.OVERVIEW}
                title="Briefing"
                icon={<i className="fa-regular fa-newspaper"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.TOPOLOGY.INDEX}
                title="Topology"
                icon={<i className="fa-solid fa-diagram-project"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.ASSETS.INDEX}
                title="Assets"
                icon={<i className="fa-solid fa-list"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.BEACONS.INDEX}
                pathMatch="/ethernet/beacons"
                title="Beacons"
                icon={<i className="fa-solid fa-location-arrow"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.SPOOFING.ARP.INDEX}
                pathMatch="/ethernet/spoofing/"
                title="Spoofing"
                icon={<i className="fa-solid fa-masks-theater"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.RECON.SCANS.INDEX}
                pathMatch="/ethernet/recon/"
                title="Recon"
                icon={<i className="fa-solid fa-binoculars"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.L4.OVERVIEW}
                title="TCP/UDP"
                icon={<i className="fa-solid fa-road"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.TRAFFIC_MAP}
                title="Traffic Map"
                icon={<i className="fa-solid fa-earth-americas"/>}/>

            <NavigationLink
                href={ApiRoutes.ETHERNET.VLANS}
                title="VLANs"
                icon={<i className="fa-solid fa-layer-group"/>}/>

            <NavigationLink
                href={ApiRoutes.ETHERNET.ICMP.OVERVIEW}
                pathMatch="/ethernet/icmp"
                title="ICMP"
                icon={<i className="fa-solid fa-satellite-dish"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.DNS.INDEX}
                title="DNS"
                icon={<i className="fa-solid fa-signs-post"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.REMOTE.SSH.INDEX}
                title="Remote Access"
                icon={<i className="fa-solid fa-plug"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.TLS.SESSIONS.INDEX}
                pathMatch="/ethernet/tls/"
                title="TLS"
                icon={<i className="fa-solid fa-lock"/>}/>
            <NavigationLink
                href={ApiRoutes.ETHERNET.TUNNELS.SOCKS.INDEX}
                title="Tunnels"
                icon={<i className="fa-solid fa-car-tunnel"/>}/>
            <NavigationLink
              href={ApiRoutes.ETHERNET.NAT.TRAVERSAL.STUN_CONNECTIONS.INDEX}
              pathMatch="/ethernet/nat/"
              title="NAT"
              icon={<i className="fa-solid fa-table-cells-large "/>}/>
            <NavigationLink
              href={ApiRoutes.ETHERNET.STREAMS.WEBRTC.INDEX}
              pathMatch="/ethernet/streams/"
              title="Streams"
              icon={<i className="fa-solid fa-water"/>}/>
            <NavigationLink
              href={ApiRoutes.ETHERNET.TIME.NTP.INDEX}
              title="Time"
              icon={<i className="fa-solid fa-clock"/>}/>
            <NavigationLink
              href={ApiRoutes.ETHERNET.PORTAL_INTEGRITY.INDEX}
              title="Portal Integrity"
              icon={<i className="fa-solid fa-archway"/>}/>
            <NavigationLink
              href={ApiRoutes.ETHERNET.MONITORING.MONITORS.INDEX}
              pathMatch="/ethernet/monitoring/"
              title="Monitoring"
              icon={<i className="fa-solid fa-eye"/>}
              show={userHasPermission(user, "ethernet_monitoring_manage")}/>
          </SidebarSubmenu>

          <SidebarSubmenu title="WiFi"
                          subhref="/dot11"
                          icon={<i className="fa-solid fa-wifi"/>}
                          show={userHasSubsystem(user, "dot11")}>
            <NavigationLink
                href={ApiRoutes.DOT11.OVERVIEW}
                title="Briefing"
                icon={<i className="fa-regular fa-newspaper"/>}/>

            <NavigationLink
                href={ApiRoutes.DOT11.NETWORKS.BSSIDS.INDEX}
                title="Access Points"
                icon={<i className="fa-solid fa-tower-cell"/>}/>

            <NavigationLink
                href={ApiRoutes.DOT11.CLIENTS.CONNECTED}
                title="Clients"
                pathMatch="/dot11/clients/"
                icon={<i className="fa-solid fa-timeline"/>}/>

            <NavigationLink
                href={ApiRoutes.DOT11.MONITORING.CLIENTS.INDEX}
                title="Network Clients"
                icon={<i className="fa-solid fa-users-viewfinder"/>}/>

            <NavigationLink
                href={ApiRoutes.DOT11.DISCO.INDEX}
                title="Disconnections"
                icon={<i className="fa-solid fa-link-slash"/>}/>

            <NavigationLink
                href={ApiRoutes.DOT11.MONITORING.INDEX}
                title="Monitoring"
                icon={<i className="fa-solid fa-shield-halved"/>}
                show={userHasPermission(user, "dot11_monitoring_manage")}/>
          </SidebarSubmenu>

          <SidebarSubmenu title="Bluetooth"
                          subhref="/bluetooth"
                          icon={<i className="fa-brands fa-bluetooth"/>}
                          show={userHasSubsystem(user, "bluetooth")}>
            <NavigationLink
                href={ApiRoutes.BLUETOOTH.OVERVIEW}
                title="Briefing"
                icon={<i className="fa-regular fa-newspaper"/>}/>

            <NavigationLink
                href={ApiRoutes.BLUETOOTH.DEVICES.INDEX}
                title="Devices"
                icon={<i className="fa-solid fa-mobile-screen-button"/>}/>

            <NavigationLink
              href={ApiRoutes.BLUETOOTH.MONITORING.MONITORS.INDEX}
              title="Monitoring"
              icon={<i className="fa-solid fa-shield-halved"/>}
              show={userHasPermission(user, "bluetooth_monitoring_manage")}/>
          </SidebarSubmenu>

          <SidebarSubmenu title="UAV"
                          subhref="/uavs"
                          icon={<i className="fa-solid fa-paper-plane"/>}
                          show={userHasSubsystem(user, "uav")}>
            <NavigationLink
              href={ApiRoutes.UAV.INDEX}
              title="UAVs"
              icon={<i className="fa-solid fa-paper-plane"/>}/>

            <NavigationLink
              href={ApiRoutes.UAV.TYPES.INDEX}
              title="Types"
              icon={<i className="fa-solid fa-fingerprint"/>}
              show={true} />

            <NavigationLink
              href={ApiRoutes.UAV.MONITORING.INDEX}
              title="Monitoring"
              icon={<i className="fa-solid fa-shield-halved"/>}
              show={userHasPermission(user, "uav_monitoring_manage")}/>
          </SidebarSubmenu>

          <SidebarSubmenu title="Context"
                          subhref="/context"
                          icon={<i className="fa-solid fa-circle-info"></i>}
                          show={true}>
            <NavigationLink
                href={ApiRoutes.CONTEXT.MAC_ADDRESSES.INDEX}
                title="MAC Addresses"
                icon={<i className="fa-regular fa-address-card"/>}/>

            <NavigationLink
              href={ApiRoutes.CONTEXT.NETWORKS.INDEX}
              title="Networks"
              icon={<i className="fa-solid fa-globe"/>}/>
          </SidebarSubmenu>

          <SidebarSubmenu title="Alerts"
                          subhref="/alerts"
                          icon={<i className="fa-solid fa-bell"
                                    style={alerts.has_active_alerts ? {color: "var(--fi-danger)"} : undefined}/>}
                          show={userHasPermission(user, "alerts_view")
                              || userHasPermission(user, "alerts_manage")}>
            <NavigationLink
                href={ApiRoutes.ALERTS.INDEX}
                title={"Overview"}
                icon={<i className={"fa-solid fa-ranking-star " + (alerts.has_active_alerts ? "fi-text-danger blink" : "")}/>}
                show={userHasPermission(user, "alerts_view")
                    || userHasPermission(user, "alerts_manage")}/>

            <NavigationLink
                href={ApiRoutes.ALERTS.SUBSCRIPTIONS.INDEX}
                title="Subscriptions"
                icon={<i className="fa-solid fa-bolt"/>}
                show={user.is_orgadmin || user.is_superadmin}/>
          </SidebarSubmenu>

          <SidebarSubmenu title="System"
                          subhref="/system"
                          icon={<AlertedHealthIndicatorIcon icon="fa-solid fa-screwdriver-wrench" healthIndicatorLevel={alerts.health_indicator_level} />}
                          show={user.is_orgadmin || user.is_superadmin}>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.CLUSTER.INDEX}
                title="Cluster &amp; Nodes"
                icon={<i className="fa-solid fa-circle-nodes"/>}/>
            <NavigationLink
                href={ApiRoutes.SYSTEM.TAPS.INDEX}
                title="Taps"
                icon={<i className="fa-solid fa-server"/>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.CONNECT}
                title="Nzyme Connect"
                icon={<i className="fa-solid fa-plug-circle-bolt"></i>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.EVENTS.INDEX}
                title="Events &amp; Actions"
                icon={<i className="fa-solid fa-bolt"/>}/>
            <NavigationLink
                show={user.is_orgadmin}
                href={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.ORGANIZATIONS.EVENTS_PAGE(user.organization_id)}
                title="Events &amp; Actions"
                icon={<i className="fa-solid fa-bolt"/>}/>
            <NavigationLink
                href={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.INDEX}
                title={user.is_superadmin ? "Authentication" : "Organization"}
                icon={<i className="fa-solid fa-users"/>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.DATABASE.INDEX}
                title="Database"
                icon={<i className="fa-solid fa-database"/>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.INTEGRATIONS.INDEX}
                title="Integrations"
                icon={<i className="fa-solid fa-puzzle-piece"/>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.HEALTH.INDEX}
                title="Health Console"
                icon={<AlertedHealthIndicatorIcon icon="fa-solid fa-laptop-medical" healthIndicatorLevel={alerts.health_indicator_level} />}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.MONITORING.INDEX}
                title="Monitoring &amp; Metrics"
                icon={<i className="fa-solid fa-heart-pulse"/>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.CRYPTO.INDEX}
                title="Keys &amp; Certificates"
                icon={<i className="fa-solid fa-key"/>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.PUBLIC_DASHBOARDS}
                title="Public Dashboards"
                icon={<i className="fa-solid fa-share-nodes"></i>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.LOOKANDFEEL}
                title="Look &amp; Feel"
                icon={<i className="fa-solid fa-paint-roller"></i>}/>
            <NavigationLink
              show={user.is_superadmin}
              href={ApiRoutes.SYSTEM.SUBSYSTEMS}
              title="Subsystems"
              icon={<i className="fa-solid fa-cubes"></i>}/>
            <NavigationLink
                show={user.is_superadmin}
                href={ApiRoutes.SYSTEM.VERSION}
                title="Version"
                icon={<i className="fa-solid fa-tag "/>}/>
          </SidebarSubmenu>
        </ul>

        <SidebarCollapseButton collapsed={collapsed} setCollapsed={setCollapsed} />
      </nav>
  )
}

export default Sidebar
