import { jsx as _jsx } from "react/jsx-runtime";
/** Range control; the active item is a light pill with dark text. */
export function PillTabs({ items, active, onChange, ...rest }) {
    return (_jsx("div", { className: "fi-tabs", role: "tablist", "aria-label": rest['aria-label'], children: items.map((item) => (_jsx("button", { role: "tab", type: "button", className: "fi-tab", "aria-selected": item === active, onClick: () => onChange(item), children: item }, item))) }));
}
