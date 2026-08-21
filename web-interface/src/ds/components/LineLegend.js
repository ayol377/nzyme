import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Chart legend with drawn line swatches — a solid run with a data
 *  point, a dashed run for predictions — instead of typed dashes. */
export function LineLegend({ items }) {
    return (_jsx("span", { className: "fi-linelegend", children: items.map((it) => (_jsxs("span", { className: "fi-linelegend-item", children: [_jsxs("svg", { width: "20", height: "8", viewBox: "0 0 20 8", "aria-hidden": "true", children: [_jsx("path", { d: "M1 4h18", stroke: it.color ?? 'var(--fi-text-dim)', strokeWidth: "1.4", strokeLinecap: "round", strokeDasharray: it.dashed ? '3 2.4' : undefined }), !it.dashed && _jsx("circle", { cx: "10", cy: "4", r: "1.9", fill: it.color ?? 'var(--fi-text-dim)' })] }), it.label] }, it.label))) }));
}
