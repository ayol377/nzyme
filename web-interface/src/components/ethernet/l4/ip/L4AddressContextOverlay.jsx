import {Link} from "react-router-dom";
import React, {useEffect, useState} from "react";
import ApiRoutes from "../../../../util/ApiRoutes";
import ContextService from "../../../../services/ContextService";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import ContextOverlayLoading from "../../../shared/context/ContextOverlayLoading";
import { Dropdown } from "../../../../ds-ext";

import countries from "i18n-iso-countries";
import countriesEn from "i18n-iso-countries/langs/en.json";
countries.registerLocale(countriesEn);

const contextService = new ContextService();

export default function L4AddressContextOverlay({address}) {

  const [organizationId, tenantId] = useSelectedTenant();

  const [ctx, setCtx] = useState(null);

  useEffect(() => {
    setCtx(null);
    contextService.findIpAddressContext(address.address, organizationId, tenantId, setCtx);
  }, [address]);

  const attributeSummary = () => {
    if (address.attributes === null) {
      return null;
    }

    if (address.attributes.is_site_local) {
      return "Site-Local / RFC 1918 IP Address"
    }

    if (address.attributes.is_loopback) {
      return "Loopback IP Address"
    }

    if (address.attributes.is_multicast) {
      return "Multicast IP Address"
    }
  }

  const attributes = () => {
    if (address.attributes === null) {
      return ["None"];
    }

    let attributes = [];

    if (address.attributes.is_site_local) {
      attributes.push("Site-Local");
    }

    if (address.attributes.is_loopback) {
      attributes.push("Loopback");
    }

    if (address.attributes.is_multicast) {
      attributes.push("Multicast");
    }

    if (attributes.length === 0) {
      return "None";
    } else {
      return attributes.join(", ")
    }
  }

  const associatedAsset = () => {
    if (!ctx.assets || ctx.assets.length === 0) {
      return <span className="fi-text-muted">None</span>
    }

    const asset = ctx.assets[0]
    const more = ctx.assets.length-1;

    let name;
    if (asset.name && asset.name.trim().length > 0) {
      name = asset.name;
    } else {
      name = asset.uuid.substr(0, 6)
    }

    return (
      <span>
        <Link to={ApiRoutes.ETHERNET.ASSETS.DETAILS(asset.uuid)} className="machine-data">{name}</Link>{' '}
        {more > 0 ? <span className="fi-italic fi-text-muted">[+{more} more]</span> : null}
      </span>
    )
  }

  const asn = () => {
    if (!address.geo || !address.geo.asn_name) {
      return <span className="fi-text-muted">n/a</span>
    }

    return address.geo.asn_name + " (" + address.geo.asn_number + ")";
  }

  const country = () => {
    if (!address.geo || !address.geo.country_code) {
      return <span className="fi-text-muted">n/a</span>
    }

    return countries.getName(address.geo.country_code, "en", {select: "official"}) + " (" + address.geo.country_code +")";
  }

  const city = () => {
    if (!address.geo || !address.geo.city) {
      return <span className="fi-text-muted">n/a</span>
    }

    return address.geo.city;
  }

  const hasNotes = () => {
    if (!ctx || ctx.context.length === 0) {
      return false;
    }

    for (const c of ctx.context) {
      if (c.notes && c.notes.trim().length > 0) {
        return true;
      }
    }

    return false;
  }

  const description = () => {
    if (!ctx || ctx.context.length === 0) {
      return <span className="fi-text-muted">No Description</span>;
    }

    for (const c of ctx.context) {
      if (c.description && c.description.trim().length > 0) {
        return (
          <>
            <span>
              {c.description}{' '}
              {ctx.context.length > 1 ? <span className="fi-italic fi-text-muted">[+{ctx.context.length-1} more]</span> : null}
            </span>
          </>
        )
      }
    }

    return <span className="fi-text-muted">No Description</span>
  }

  const name = () => {
    if (!ctx || ctx.context.length === 0) {
      return <span className="fi-text-muted">No Name</span>;
    }

    for (const c of ctx.context) {
      if (c.name && c.name.trim().length > 0) {
        return (
          <>
            <span>
              <span className="context-name context-name-network">{c.name}</span>{' '}
              {ctx.context.length > 1 ? <span className="fi-italic fi-text-muted">[+{ctx.context.length-1} more]</span> : null}
            </span>
          </>
        )
      }
    }

    return <span className="fi-text-muted">No Name</span>
  }

  const contextDetailsLink = () => {
    if (!ctx || ctx.context.length === 0) {
      return null;
    }

    if (ctx.context.length === 1) {
      // Single CIDR matched and we can link directly.
      return (
        <Link to={ApiRoutes.CONTEXT.NETWORKS.SHOW(ctx.context[0].uuid)}
           className="fi-btn fi-btn-sm fi-btn-ghost">
          Context Details
        </Link>
      )
    }

    // Multiple CIDRs matched, so let the user pick one.
    return (
      <Dropdown
        trigger={({open, toggle}) => (
          <button className="fi-btn fi-btn-sm fi-btn-ghost fi-nowrap" type="button"
                  aria-expanded={open} onClick={toggle}>
            Context Details <i className="fa-solid fa-chevron-down" style={{fontSize: ".75em"}} />
          </button>
        )}>
        {() => ctx.context.map((c) => (
          <Link key={c.uuid} className="fi-menu-item" role="menuitem"
             to={ApiRoutes.CONTEXT.NETWORKS.SHOW(c.uuid)}>
            {c.cidr}
          </Link>
        ))}
      </Dropdown>
    );
  }

  if (!ctx) {
    return <ContextOverlayLoading />
  }

  if (address.attributes) {
    // This is a GEO-enriched address.
    if (address.attributes.is_site_local || address.attributes.is_multicast || address.attributes.is_loopback) {
      // Local IP.
      return (
          <React.Fragment>
            <h6>
              <i className="fa-solid fa-map-location-dot"/> {address.address}{' '}
              <span className="context-name context-name-asset">
                {address.attributes && address.attributes.is_site_local
                  && address.mac && address.mac.context && address.mac.context.name ? address.mac.context.name : null}
              </span>
            </h6>

            <div className="context-overlay-content">
              <p className="context-description">
                <i className="fa-solid fa-circle-info"></i> {attributeSummary()}

                <div className="fi-mt-2">
                  <i className="fa-solid fa-angle-right"></i> {description()}
                </div>
              </p>

              <dl className="ip-address">
                <dt>Network Name:</dt>
                <dd>{name()}</dd>
                <dt>Attributes:</dt>
                <dd>{attributes()}</dd>
                <dt>Associated Asset:</dt>
                <dd>{associatedAsset()}</dd>
                <dt>Has Notes:</dt>
                <dd>{hasNotes() ? <span className="fi-text-bold fi-text-warn">Yes</span> : "No"}</dd>
              </dl>
            </div>

            <div className="context-overlay-actions fi-flex fi-items-center fi-gap-1">
              <Link to={ApiRoutes.ETHERNET.IP.ADDRESS_DETAILS(address.address)}
                 className="fi-btn fi-btn-sm fi-btn-ghost fi-nowrap">
                Address Details
              </Link>
              {contextDetailsLink()}
            </div>
          </React.Fragment>
      )
    } else {
      // Not a local IP.
      return (
          <React.Fragment>
            <h6><i className="fa-solid fa-map-location-dot"/> {address.address}</h6>

            <div className="context-overlay-content">
              <p className="context-description">
                <i className="fa-solid fa-angle-right"></i> {description()}
              </p>

              <dl className="ip-address">
                <dt>Network Name:</dt>
                <dd>{name()}</dd>
                <dt>Attributes:</dt>
                <dd>{attributes()}</dd>
                <dt>ASN:</dt>
                <dd>{asn()}</dd>
                <dt>ASN Domain:</dt>
                <dd>{address.geo && address.geo.asn_domain ? address.geo.asn_domain :
                    <span className="fi-text-muted">n/a</span>}</dd>
                <dt>Country:</dt>
                <dd>{country()}</dd>
                <dt>City:</dt>
                <dd>{city()}</dd>
                <dt>Has Notes:</dt>
                <dd>{hasNotes() ? <span className="fi-text-bold fi-text-warn">Yes</span> : "No"}</dd>
              </dl>
            </div>

            <div className="context-overlay-actions fi-flex fi-items-center fi-gap-1">
              <Link to={ApiRoutes.ETHERNET.IP.ADDRESS_DETAILS(address.address)}
                 className="fi-btn fi-btn-sm fi-btn-ghost fi-nowrap">
                Address Details
              </Link>
              {contextDetailsLink()}
            </div>
          </React.Fragment>
      )
    }
  } else {
    // Not a GEO-enriched address and no attributes.

    return (
        <React.Fragment>
          <h6><i className="fa-solid fa-map-location-dot"/> {address.address}</h6>

          <div className="context-overlay-content">
            <p className="context-description">
              No attributes.

              <div className="fi-mt-2">
                <i className="fa-solid fa-angle-right"></i> {description()}
              </div>
            </p>

            <dl className="ip-address">
              <dt>Network Name:</dt>
              <dd>{name()}</dd>
              <dt>Attributes:</dt>
              <dd>{attributes()}</dd>
              <dt>Has Notes:</dt>
              <dd>{hasNotes() ? <span className="fi-text-bold fi-text-warn">Yes</span> : "No"}</dd>
            </dl>
          </div>

          <div className="context-overlay-actions fi-flex fi-items-center fi-gap-1">
            <Link to={ApiRoutes.ETHERNET.IP.ADDRESS_DETAILS(address.address)}
               className="fi-btn fi-btn-sm fi-btn-ghost fi-nowrap">
              Address Details
            </Link>
            {contextDetailsLink()}
          </div>
        </React.Fragment>
    )
  }

}