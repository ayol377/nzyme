import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.25,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
};
/** House icon set — thin strokes, 14-unit grid. Drawn here rather
 *  than pulled from a library so the marks stay ours. */
export function Icon({ name, size = 13 }) {
    const svg = (children) => (_jsx("svg", { width: size, height: size, viewBox: "0 0 14 14", "aria-hidden": "true", children: children }));
    switch (name) {
        case 'search': // crosshair loupe
            return svg(_jsxs(_Fragment, { children: [_jsx("circle", { cx: "6", cy: "6", r: "3.7", ...stroke }), _jsx("path", { d: "M9 9l3 3", ...stroke }), _jsx("path", { d: "M6 4.6v2.8M4.6 6h2.8", ...stroke, strokeWidth: 1 })] }));
        case 'sliders': // vertical faders
            return svg(_jsxs(_Fragment, { children: [_jsx("path", { d: "M3.2 2v10M7 2v10M10.8 2v10", ...stroke }), _jsx("circle", { cx: "3.2", cy: "9", r: "1.5", fill: "currentColor" }), _jsx("circle", { cx: "7", cy: "4.4", r: "1.5", fill: "currentColor" }), _jsx("circle", { cx: "10.8", cy: "7", r: "1.5", fill: "currentColor" })] }));
        case 'scenario': // plus in frame ticks
            return svg(_jsxs(_Fragment, { children: [_jsx("path", { d: "M7 4.6v4.8M4.6 7h4.8", ...stroke }), _jsx("path", { d: "M2 4.2V2h2.2M9.8 2H12v2.2M12 9.8V12H9.8M4.2 12H2V9.8", ...stroke })] }));
        case 'compare': // solid frame against dashed frame
            return svg(_jsxs(_Fragment, { children: [_jsx("rect", { x: "2", y: "2", width: "6.6", height: "6.6", rx: "1", ...stroke }), _jsx("rect", { x: "5.4", y: "5.4", width: "6.6", height: "6.6", rx: "1", ...stroke, strokeDasharray: "2 1.7" })] }));
        case 'ring': // open arc + core
            return svg(_jsxs(_Fragment, { children: [_jsx("path", { d: "M11.5 7a4.5 4.5 0 1 1-2.3-3.93", ...stroke }), _jsx("circle", { cx: "7", cy: "7", r: "1.4", fill: "currentColor" })] }));
        case 'add-node': // node joining an edge
            return svg(_jsxs(_Fragment, { children: [_jsx("path", { d: "M2.5 11.5 7 7", ...stroke }), _jsx("circle", { cx: "2.5", cy: "11.5", r: "1.4", fill: "currentColor" }), _jsx("circle", { cx: "9.5", cy: "4.5", r: "2.6", ...stroke }), _jsx("path", { d: "M9.5 3.4v2.2M8.4 4.5h2.2", ...stroke, strokeWidth: 1 })] }));
    }
}
