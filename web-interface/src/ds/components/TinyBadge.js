import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Small solid chip like the reference's "226↑" — value plus arrow. */
export function TinyBadge({ value, direction, tone }) {
    return (_jsxs("span", { className: "fi-tbadge", "data-tone": tone, children: [value, direction && _jsx("span", { "aria-hidden": "true", children: direction === 'up' ? '↑' : '↓' })] }));
}
