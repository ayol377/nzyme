import { jsx as _jsx } from "react/jsx-runtime";
/** Root surface of the system — the dark scene every component sits on.
 *  Wrap your app (or any preview region) in Stage: it paints the ground,
 *  sets the UI typeface, and enables tabular numerals. */
export function Stage({ children, className, style }) {
    return (_jsx("div", { className: `fi-stage${className ? ` ${className}` : ''}`, style: style, children: children }));
}
