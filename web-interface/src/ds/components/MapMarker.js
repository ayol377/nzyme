import { jsx as _jsx } from "react/jsx-runtime";
/** Tiny circular badge pinned to a map coordinate. Danger pings. */
export function MapMarker({ kind, x, y, label }) {
    const color = `var(--fi-${kind})`;
    return (_jsx("span", { className: "fi-marker", "data-kind": kind, style: { left: `${x}%`, top: `${y}%` }, title: label, children: kind === 'ok' ? (_jsx("svg", { width: "9", height: "9", viewBox: "0 0 10 10", "aria-hidden": "true", children: _jsx("path", { d: "M1.5 5.2 4 7.7 8.5 2.6", fill: "none", stroke: color, strokeWidth: "1.6", strokeLinecap: "round" }) })) : (_jsx("svg", { width: "9", height: "9", viewBox: "0 0 12 12", "aria-hidden": "true", children: _jsx("path", { d: "M6 1.6 10.8 10H1.2L6 1.6Z", fill: color }) })) }));
}
