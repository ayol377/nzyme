import React from "react";
import GenericWidgetLoadingSpinner from "../../widgets/GenericWidgetLoadingSpinner";
import SimpleBarChart from "../../widgets/charts/SimpleBarChart";
import {FiChart} from "../../../ds-ext";

export default function DiscoFramesChart({histogram, timeRange, setTimeRange, mode = "type", urlKey = undefined}) {

  if (!histogram) {
    return <GenericWidgetLoadingSpinner height={200} />
  }


  const series = mode === "broadcast"
      ? [
        {name: "Broadcast", color: FiChart.series[0], value: (b) => b.broadcast_count},
        {name: "Unicast", color: FiChart.series[4], value: (b) => b.frame_count - b.broadcast_count}
      ]
      : [
        {name: "Deauthentication", color: FiChart.series[0], value: (b) => b.deauthentication_count},
        {name: "Disassociation", color: FiChart.series[4], value: (b) => b.disassociation_count}
      ];

  const timestamps = Object.keys(histogram).sort();

  const finalData = series.map((s) => {
    return {
      name: s.name,
      x: timestamps.map((t) => new Date(t)),
      y: timestamps.map((t) => s.value(histogram[t])),
      type: "bar",
      marker: {color: s.color}
    }
  });

  return <SimpleBarChart
      height={200}
      customMarginBottom={35}
      timeRange={timeRange}
      setTimeRange={setTimeRange}
      urlKey={urlKey}
      finalData={finalData} />

}
