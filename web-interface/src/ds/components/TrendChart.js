import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Thin area chart in the reference style: 1.2px line, dashed
 *  forecast tail, tiny date captions, no grid box. */
export function TrendChart({ data, forecastFrom, color = 'var(--fi-danger)', startLabel, midLabel, endLabel, height = 64, }) {
    const W = 300;
    const H = height;
    const pad = 4;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const step = W / (data.length - 1);
    const pt = (v, i) => `${i * step},${H - pad - ((v - min) / span) * (H - pad * 2)}`;
    const cut = forecastFrom ?? data.length;
    const solid = data.slice(0, cut).map(pt).join(' ');
    const dashed = data.slice(cut - 1).map((v, i) => pt(v, cut - 1 + i)).join(' ');
    const [tipX, tipY] = pt(data[cut - 1], cut - 1).split(',').map(Number);
    const gid = `tg-${color.replace(/[^a-z0-9]/gi, '')}-${data.length}`;
    return (_jsxs("div", { children: [_jsxs("svg", { viewBox: `0 0 ${W} ${H}`, style: { width: '100%', height: 'auto', display: 'block' }, role: "img", "aria-label": "trend", children: [_jsx("defs", { children: _jsxs("linearGradient", { id: gid, x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "0", stopColor: color, stopOpacity: "0.13" }), _jsx("stop", { offset: "1", stopColor: color, stopOpacity: "0" })] }) }), _jsx("polygon", { className: "fi-chart-area", points: `0,${H} ${solid} ${(cut - 1) * step},${H}`, fill: `url(#${gid})` }), _jsx("polyline", { className: "fi-draw", pathLength: 1, points: solid, fill: "none", stroke: color, strokeWidth: "1.2", strokeLinejoin: "round" }), forecastFrom && (_jsx("polyline", { className: "fi-chart-forecast", points: dashed, fill: "none", stroke: color, strokeWidth: "1.2", strokeDasharray: "3 3", opacity: "0.75" })), _jsx("circle", { className: "fi-chart-tip", cx: tipX, cy: tipY, r: "2.4", fill: color })] }), (startLabel || endLabel) && (_jsxs("div", { className: "fi-microbars-caption", children: [_jsx("span", { children: startLabel }), midLabel && _jsx("span", { children: midLabel }), _jsx("span", { children: endLabel })] }))] }));
}
