import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const COLOR = {
    ok: 'var(--fi-ok)',
    warn: 'var(--fi-warn)',
    danger: 'var(--fi-danger)',
    unknown: 'var(--fi-text-faint)',
};
function Icon({ kind }) {
    const c = COLOR[kind];
    if (kind === 'warn' || kind === 'danger')
        return (_jsx("svg", { width: "11", height: "11", viewBox: "0 0 12 12", "aria-hidden": "true", children: _jsx("path", { d: "M6 1.2 11.2 10.4H0.8L6 1.2Z", fill: c }) }));
    return (_jsx("svg", { width: "11", height: "11", viewBox: "0 0 12 12", "aria-hidden": "true", children: _jsx("circle", { cx: "6", cy: "6", r: "4.4", fill: c }) }));
}
/** Icon + sentence-case text, no container — as the reference's
 *  Protected / Danger / Alerts / Unknown row. */
export function StatusLabel({ kind, children }) {
    return (_jsxs("span", { className: "fi-status", children: [_jsx(Icon, { kind: kind }), children] }));
}
