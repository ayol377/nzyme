import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The reference's tiny histogram — "Alerts intensity in Blocks".
 *  Hairline bars, endpoint captions, no axes. */
export function MicroBars({ data, captions, height = 34, alerts = [] }) {
    const max = Math.max(...data) || 1;
    const bw = 2;
    const gap = 1.6;
    const W = data.length * (bw + gap);
    return (_jsxs("div", { children: [_jsx("svg", { className: "fi-microbars", width: "100%", height: height, viewBox: `0 0 ${W} ${height}`, preserveAspectRatio: "none", role: "img", "aria-label": "intensity histogram", children: data.map((v, i) => {
                    const h = Math.max(1, (v / max) * (height - 2));
                    return (_jsx("rect", { x: i * (bw + gap), y: height - h, width: bw, height: h, fill: alerts.includes(i) ? 'var(--fi-danger)' : 'var(--fi-text-dim)', opacity: alerts.includes(i) ? 0.95 : 0.55, style: { animationDelay: `${i * 14}ms` } }, i));
                }) }), captions && (_jsxs("div", { className: "fi-microbars-caption", children: [_jsx("span", { children: captions[0] }), _jsx("span", { children: captions[1] })] }))] }));
}
