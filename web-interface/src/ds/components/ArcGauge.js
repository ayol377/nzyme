import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
function polar(cx, cy, r, deg) {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arc(cx, cy, r, from, to) {
    const [x1, y1] = polar(cx, cy, r, from);
    const [x2, y2] = polar(cx, cy, r, to);
    return `M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}
const START = -135;
const SWEEP = 270;
/** Thin needle gauge. The needle is a rotated group with a CSS
 *  transition, so value changes sweep smoothly. */
export function ArcGauge({ value, max, display, displayMax, label, split = 0.7 }) {
    const frac = Math.max(0, Math.min(1, value / max));
    const C = 40;
    const R = 33;
    const splitDeg = START + SWEEP * split;
    // needle drawn at the arc start; rotation carries it to the reading
    const [nx, ny] = polar(C, C, R - 7, START);
    const [nx0, ny0] = polar(C, C, 4, START);
    const [armed, setArmed] = useState(false);
    useEffect(() => setArmed(true), []);
    const angle = armed ? SWEEP * frac : 0;
    return (_jsxs("div", { className: "fi-gauge", role: "meter", "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": max, "aria-label": label, children: [_jsxs("svg", { width: "84", height: "74", viewBox: "0 0 80 72", children: [_jsx("path", { d: arc(C, C, R, START, splitDeg), fill: "none", stroke: "var(--fi-ok)", strokeWidth: "2", strokeLinecap: "round", opacity: "0.85" }), _jsx("path", { d: arc(C, C, R, splitDeg + 4, START + SWEEP), fill: "none", stroke: "var(--fi-danger)", strokeWidth: "2", strokeLinecap: "round", opacity: "0.85" }), _jsx("g", { className: "fi-needle", style: { transformOrigin: `${C}px ${C}px`, transform: `rotate(${angle}deg)` }, children: _jsx("line", { x1: nx0, y1: ny0, x2: nx, y2: ny, stroke: "var(--fi-text)", strokeWidth: "1.6", strokeLinecap: "round" }) }), _jsx("circle", { cx: C, cy: C, r: "2.2", fill: "var(--fi-text)" })] }), _jsxs("span", { className: "fi-gauge-reading", children: [_jsx("span", { className: "fi-gauge-value", children: display ?? value.toLocaleString() }), _jsxs("span", { className: "fi-gauge-max", children: ["/", displayMax ?? max.toLocaleString()] })] }), _jsx("span", { className: "fi-gauge-label", children: label })] }));
}
