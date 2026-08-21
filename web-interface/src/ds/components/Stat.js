import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { TinyBadge } from './TinyBadge';
/** Reference-style stat: quiet label, modest numeral,
 *  faint /max, optional tiny solid badge. */
export function Stat({ label, value, max, badge, size = 'md' }) {
    return (_jsxs("div", { className: "fi-stat", "data-size": size, children: [_jsx("span", { className: "fi-stat-label", children: label }), _jsxs("span", { className: "fi-stat-row", children: [_jsx("span", { className: "fi-stat-value", children: value }), max && _jsxs("span", { className: "fi-stat-max", children: ["/", max] }), badge && _jsx(TinyBadge, { ...badge })] })] }));
}
