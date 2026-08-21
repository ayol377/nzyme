import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Choropleth bucket legend, as under the reference's map
 *  (0 · 1–9 · 10–99 · …). */
export function BucketLegend({ buckets }) {
    return (_jsx("div", { className: "fi-legend", children: buckets.map((b) => (_jsxs("span", { className: "fi-legend-item", children: [_jsx("span", { className: "fi-legend-swatch", style: { background: b.color } }), b.label] }, b.label))) }));
}
