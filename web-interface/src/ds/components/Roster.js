import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Icon } from './Icon';
/** Pill rows with avatar + name, as the reference's right-rail
 *  analyst list. */
export function Roster({ people }) {
    return (_jsx("div", { className: "fi-roster", children: people.map((p) => (_jsxs("div", { className: "fi-roster-row", children: [_jsx("span", { className: "fi-avatar", children: p.initials }), p.name, _jsxs("span", { className: "fi-roster-trail", "aria-hidden": "true", children: [_jsx(Icon, { name: "ring", size: 12 }), _jsx(Icon, { name: "add-node", size: 12 })] })] }, p.name))) }));
}
