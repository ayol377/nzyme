import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Floating alert chip pinned over the map, like the reference's
 *  "Unsafe Connection to the UPS". */
export function MapFlag({ children, onDismiss }) {
    return (_jsxs("span", { className: "fi-flag", role: "status", children: [_jsx("svg", { width: "11", height: "11", viewBox: "0 0 12 12", "aria-hidden": "true", children: _jsx("path", { d: "M6 1.2 11.2 10.4H0.8L6 1.2Z", fill: "var(--fi-warn)" }) }), children, onDismiss && (_jsx("button", { type: "button", className: "fi-flag-dismiss", onClick: onDismiss, "aria-label": "dismiss", children: "\u2715" }))] }));
}
