import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The reference's punch-card block matrix
 *  ("360 View by Blocks": Attack / Delete / Failure / Lockout). */
export function BlockGrid({ rows }) {
    return (_jsx("div", { className: "fi-blockgrid", children: rows.map((row) => (_jsxs("div", { className: "fi-blockgrid-row", children: [_jsx("span", { className: "fi-blockgrid-label", children: row.label }), _jsx("span", { className: "fi-blockgrid-dots", children: row.cells.map((c, i) => (_jsx("span", { className: "fi-blockgrid-dot", "data-on": c >= 1, "data-alert": c === 2, style: c === 2 ? { animationDelay: `${(i % 7) * 0.4}s` } : undefined }, i))) })] }, row.label))) }));
}
