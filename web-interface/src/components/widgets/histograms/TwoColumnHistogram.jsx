import React, {useState} from "react";
import LoadingSpinner from "../../misc/LoadingSpinner";

import SimpleBarChart from "../charts/SimpleBarChart";
import HistogramHeader from "./HistogramHeader";

import Papa from "papaparse";
import {MODE_BAR_CHART, MODE_EXPORT, MODE_TABLE} from "./HistogramModes";
import {EXPORT_TYPE_CSV, EXPORT_TYPE_JSON, EXPORT_TYPE_TEXT} from "./ExportTypes";
import HistogramValue from "./HistogramValue";
import { FiChart, fiAxis, Dropdown, MenuItem } from '../../../ds-ext'
import FilterValueIcon from "../../shared/filtering/FilterValueIcon";
import {L4_SESSIONS_FILTER_FIELDS} from "../../ethernet/l4/L4SessionFilterFields";
import ColumnSorting from "../../shared/ColumnSorting";

function TwoColumnHistogram(props) {

  const data = props.data;
  const columnTitles = props.columnTitles;
  const customChartMarginLeft = props.customChartMarginLeft;
  const limit = props.limit;
  const setLimit = props.setLimit;

  const columnFilterElements = props.columnFilterElements ? props.columnFilterElements : [];

  const orderColumn = props.orderColumn;
  const setOrderColumn = props.setOrderColumn;
  const orderDirection = props.orderDirection;
  const setOrderDirection = props.setOrderDirection;

  const [mode, setMode] = useState(MODE_TABLE);

  const [exportType, setExportType] = useState(EXPORT_TYPE_JSON);
  const [exportCopiedToClipboard, setExportCopiedToClipboard] = useState(false);

  const formatBarChartData = function() {
    const x = [];
    const y = [];

    data.values.toReversed().forEach((d) => {
      y.push(d.column_one.value);
      x.push(d.column_two.value);
    });

    return [
      {
        x: x,
        y: y,
        type: 'bar',
        marker: { color: FiChart.series[0] },
        orientation: "h"
      }
    ]
  }

  const header = () => {
    return <HistogramHeader limit={limit} setLimit={setLimit}
                            mode={mode} setMode={setMode}
                            showBarChart={data.show_bar_chart}
                            count={data.total} />
  }

  const filterElement = (element, value) => {
    if (!element) {
      return null;
    }

    let selectedValue;
    if (element.metadataField) {
      // The filter value lives in the metadata, e.g. a numeric type shown as a human readable name.
      selectedValue = value.metadata ? value.metadata[element.metadataField] : null;
    } else if (Array.isArray(value.value)) {
      selectedValue = value.value[0];
    } else if (value.value && element.valueSubField) {
      // A structured value, like an L4Address, carries the filterable field in a sub field.
      selectedValue = value.value[element.valueSubField];
    } else {
      selectedValue = value.value;
    }

    // An optional metadata field can carry the operator to pre-select, e.g. "greater_than" for a bucket boundary.
    const operator = element.metadataOperatorField && value.metadata
        ? value.metadata[element.metadataOperatorField] : undefined;

    return <FilterValueIcon setFilters={element.setFilters}
                            fields={element.fields}
                            field={element.field}
                            value={selectedValue}
                            operator={operator} />
  }

  const orderElement = (column) => {
    if (!orderColumn || !setOrderColumn || !orderDirection || !setOrderDirection) {
      return null;
    }

    return <ColumnSorting thisColumn={column}
                          orderColumn={orderColumn}
                          setOrderColumn={setOrderColumn}
                          orderDirection={orderDirection}
                          setOrderDirection={setOrderDirection} />
  }

  const formatExport = () => {
    const formatted = [];

    data.values.forEach((d) => {
      formatted.push({
        [columnTitles[0]]: d.column_one.value,
        [columnTitles[1]]: d.column_two.value,
      });
    });

    return formatted;
  }

  const formatJsonExport = () => {
    return JSON.stringify(formatExport(),null, 2)
  }

  const formatCsvExport = () => {
    return Papa.unparse(formatExport(), {quotes: true});
  }

  const formatTextExport = () => {
    let result = "";

    data.values.forEach((d) => {
      result += d.column_one.value + ": " + d.column_two.value + "\n"
    });

    return result;
  }

  const exportData = () => {
    switch (exportType) {
      case EXPORT_TYPE_JSON:
        return formatJsonExport();
      case EXPORT_TYPE_CSV:
        return formatCsvExport()
      case EXPORT_TYPE_TEXT:
        return formatTextExport()
    }
  }

  const exportToClipboard = () => {
    navigator.clipboard.writeText(exportData()).then(() => setExportCopiedToClipboard(true));
  }

  const copiedToClipboard = () => {
    return <i className="fa-solid fa-check fi-text-ok" style={{position: "relative", top: 3, right: -7}}></i>
  }

  if (!data) {
    return <LoadingSpinner />
  }

  if (mode === MODE_TABLE) {
    return (
        <React.Fragment>
          {header()}

          <table className="fi-table fi-table-sm fi-mb-0 fi-mt-3">
            <thead>
            <tr>
              <th>#</th>
              <th>{columnTitles[0]} {orderElement("key")}</th>
              <th>{columnTitles[1]} {orderElement("value")}</th>
            </tr>
            </thead>
            <tbody>
            {data.values.map((d, i) => {
              return (
                  <tr key={i}>
                    <td className="fi-text-muted">{i+1}</td>
                    <td>
                      <HistogramValue value={d.column_one}
                                      filterElement={filterElement(columnFilterElements[0], d.column_one)} />
                    </td>
                    <td>
                      <HistogramValue value={d.column_two}
                                      filterElement={filterElement(columnFilterElements[1], d.column_two)} />
                    </td>
                  </tr>
              )
            })}
            </tbody>
          </table>
        </React.Fragment>
    )
  }

  if (mode === MODE_BAR_CHART) {
    return (
        <React.Fragment>
          {header()}

          <div className="fi-mt-3">
            <SimpleBarChart
                height={100+(data.values.length*30)}
                customMarginBottom={25}
                customMarginLeft={customChartMarginLeft ? customChartMarginLeft : 110}
                finalData={formatBarChartData()}
                hovermode="y" />
          </div>
        </React.Fragment>
    )
  }

  if (mode === MODE_EXPORT) {
    return (
        <React.Fragment>
          {header()}

          <div className="fi-mt-3">
            <textarea className="histogram-data-export fi-input" value={exportData()} readOnly={true} />

            <div className="fi-mt-1" style={{marginRight: 2}}>
              <Dropdown
                trigger={({open, toggle}) => (
                  <button className="fi-btn fi-btn-ghost fi-btn-sm" type="button"
                          aria-expanded={open} onClick={toggle}>
                    Format: {exportType}
                  </button>
                )}>
                {({close}) => (
                  <React.Fragment>
                  <MenuItem key="JSON" active={exportType === EXPORT_TYPE_JSON}
                            onClick={() => { setExportType(EXPORT_TYPE_JSON); close() }}>JSON</MenuItem>
                  <MenuItem key="CSV" active={exportType === EXPORT_TYPE_CSV}
                            onClick={() => { setExportType(EXPORT_TYPE_CSV); close() }}>CSV</MenuItem>
                  <MenuItem key="Text" active={exportType === EXPORT_TYPE_TEXT}
                            onClick={() => { setExportType(EXPORT_TYPE_TEXT); close() }}>Text</MenuItem>
                  </React.Fragment>
                )}
              </Dropdown>
            </div>

            <button className="fi-btn fi-btn-sm fi-btn-ghost fi-mt-1" onClick={exportToClipboard}>
              Copy to clipboard
            </button>

            {exportCopiedToClipboard ? copiedToClipboard() : null}
          </div>
        </React.Fragment>
    )
  }

}

export default TwoColumnHistogram;