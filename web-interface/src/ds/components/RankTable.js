import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Quiet ranked list in the reference's city-rankings style:
 *  zero-padded rank, hairline rows, right-aligned numerals. */
export function RankTable({ columns, rows }) {
    return (_jsxs("table", { className: "fi-table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: columns[0] }), _jsx("th", { scope: "col", children: columns[1] }), _jsx("th", { scope: "col", style: { textAlign: 'right' }, children: columns[2] })] }) }), _jsx("tbody", { children: rows.map((row, i) => (_jsxs("tr", { children: [_jsx("td", { className: "fi-td-rank", children: String(i + 1).padStart(2, '0') }), _jsx("td", { className: "fi-td-name", children: row.name }), _jsx("td", { className: "fi-td-value", children: row.value })] }, row.name))) })] }));
}
