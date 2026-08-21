import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The reference's top strip: tiny faint label + value pill pairs
 *  ("Belongs to · War Room", "Location · Asia"). */
export function FilterBar({ items }) {
    return (_jsx("div", { className: "fi-filters", children: items.map((f) => (_jsxs("span", { className: "fi-filter", children: [_jsx("span", { className: "fi-filter-label", children: f.label }), _jsx("button", { type: "button", className: "fi-filter-value", children: f.value })] }, f.label))) }));
}
