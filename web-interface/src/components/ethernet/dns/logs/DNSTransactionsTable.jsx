import React, {useContext, useEffect, useState} from "react";
import {TapContext} from "../../../../App";
import DNSService from "../../../../services/ethernet/DNSService";
import GenericWidgetLoadingSpinner from "../../../widgets/GenericWidgetLoadingSpinner";
import Paginator from "../../../misc/Paginator";
import DNSTransactionLogTableRow from "./DNSTransactionLogTableRow";

import numeral from "numeral";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";

const dnsService = new DNSService();

export default function DNSTransactionsTable(props) {

  const [organizationId, tenantId] = useSelectedTenant();

  const timeRange = props.timeRange;
  const filters = props.filters;
  const setFilters = props.setFilters;
  const perPage = props.perPage ? props.perPage : 100;
  const revision = props.revision;

  const tapContext = useContext(TapContext);
  const selectedTaps = tapContext.taps;

  const [data, setData] = useState(null);

  const [page, setPage] = useState(1);

  useEffect(() => {
    setData(null);
    dnsService.findAllTransactions(organizationId, tenantId, timeRange, filters, selectedTaps, perPage, (page-1)*perPage, setData);
  }, [organizationId, tenantId, selectedTaps, timeRange, filters, revision, page]);

  if (!data) {
    return <GenericWidgetLoadingSpinner height={500} />
  }

  if (data.logs.length === 0) {
    return <div className="fi-mb-0 fi-note fi-note-info">No DNS transactions were recorded during selected time range.</div>
  }

  return (
      <React.Fragment>
        <p className="fi-mb-2 fi-mt-2">
          <strong>Total:</strong> {numeral(data.total).format("0,0")}
        </p>

        <table className="fi-table fi-table-sm fi-mb-4">
          <thead>
          <tr>
            <th>Timestamp</th>
            <th>Query Value</th>
            <th>Query Type</th>
            <th>Query eTLD</th>
            <th>Client Address</th>
            <th>Client MAC</th>
            <th>Server Address</th>
            <th>Server MAC</th>
          </tr>
          </thead>
          <tbody>
          {data.logs.map((log, i) => {
            return <DNSTransactionLogTableRow key={i} log={log} setFilters={setFilters} />
          })}
          </tbody>
        </table>

        <Paginator itemCount={data.total} perPage={perPage} setPage={setPage} page={page} />
      </React.Fragment>
  )

}