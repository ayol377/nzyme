import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Glass surface — gradient fill over backdrop blur, hairline edge.
 *  Panels in the references float over the scene; spacing separates. */
export function Panel({ title, titleNote, actions, children, className }) {
    return (_jsxs("section", { className: `fi-panel${className ? ` ${className}` : ''}`, children: [(title || actions) && (_jsxs("header", { style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 12,
                }, children: [title && (_jsxs("h3", { className: "fi-title", style: { margin: 0 }, children: [title, titleNote && _jsx("small", { children: titleNote })] })), actions && _jsx("div", { style: { flex: 'none' }, children: actions })] })), children] }));
}
