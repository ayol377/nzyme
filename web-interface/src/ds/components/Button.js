import { jsxs as _jsxs } from "react/jsx-runtime";
export function Button({ variant = 'ghost', icon, children, ...rest }) {
    return (_jsxs("button", { type: "button", className: "fi-btn", "data-variant": variant, ...rest, children: [icon, children] }));
}
