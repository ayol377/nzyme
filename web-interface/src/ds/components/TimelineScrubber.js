import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The reference's scenario timeline: track, playhead, light chip. */
export function TimelineScrubber({ progress, chip, startDate, midDate, endDate }) {
    const pct = Math.max(0, Math.min(1, progress)) * 100;
    return (_jsxs("div", { className: "fi-timeline", children: [_jsx("span", { className: "fi-timeline-chip", style: { left: `${pct}%` }, children: chip }), _jsxs("div", { className: "fi-timeline-track", children: [_jsx("div", { className: "fi-timeline-fill", style: { width: `${pct}%` } }), _jsx("span", { className: "fi-timeline-handle", style: { left: `${pct}%` } })] }), _jsxs("div", { className: "fi-timeline-dates", children: [_jsx("span", { children: startDate }), midDate && _jsx("span", { children: midDate }), _jsx("span", { children: endDate })] })] }));
}
