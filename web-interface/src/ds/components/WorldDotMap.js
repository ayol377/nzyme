import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo } from 'react';
import { geoEquirectangular, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import landTopo from 'world-atlas/land-110m.json';
/* eslint-disable @typescript-eslint/no-explicit-any */
const land = feature(landTopo, landTopo.objects.land);
/** Rasterize real 110m landmass to a grid via an offscreen canvas. */
function sampleLand(cols, rows, focus) {
    const projection = geoEquirectangular();
    if (focus) {
        const [west, south, east, north] = focus;
        const rad = Math.PI / 180;
        const scale = Math.min(cols / ((east - west) * rad), rows / ((north - south) * rad));
        projection
            .scale(scale)
            .center([(west + east) / 2, (south + north) / 2])
            .translate([cols / 2, rows / 2]);
    }
    else {
        projection.fitSize([cols, rows], land);
    }
    const canvas = document.createElement('canvas');
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext('2d');
    const path = geoPath(projection, ctx);
    ctx.beginPath();
    path(land);
    ctx.fillStyle = '#fff';
    ctx.fill();
    const img = ctx.getImageData(0, 0, cols, rows).data;
    const cells = [];
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            if (img[(y * cols + x) * 4 + 3] < 40)
                continue;
            const ll = projection.invert([x + 0.5, y + 0.5]);
            if (!ll || ll[1] < -58)
                continue; // crop Antarctica like the references
            cells.push({ x, y, lon: ll[0], lat: ll[1] });
        }
    }
    return cells;
}
/** Deterministic terrain-like grain, 0..1 */
function grainAt(lon, lat) {
    return 0.5 + 0.5 * Math.sin(lon * 0.9 + lat * 1.7) * Math.cos(lon * 0.23 - lat * 0.4);
}
/** Hotspot field, 0..1 */
function hotAt(lon, lat, hotspots) {
    let v = 0;
    for (const h of hotspots) {
        const dlon = Math.min(Math.abs(lon - h.lon), 360 - Math.abs(lon - h.lon));
        const dlat = lat - h.lat;
        v += h.strength * Math.exp(-(dlon * dlon + dlat * dlat) / (2 * h.sigma * h.sigma));
    }
    return Math.min(1, v);
}
const S = 8; // px per cell in viewBox units
/** Dot-matrix map on real geography — the shared signature of both
 *  reference dashboards. Two layers: static terrain, live hot field. */
export function WorldDotMap({ cols = 150, rows = 66, base, ramp, hotspots, glow, focus, baseOpacity = 0.42, }) {
    // land cells: computed once per resolution/crop
    const cells = useMemo(() => sampleLand(cols, rows, focus), [cols, rows, focus]);
    // terrain layer: never re-renders while data changes
    const terrain = useMemo(() => cells.map((c) => {
        const g = grainAt(c.lon, c.lat);
        return {
            key: c.y * cols + c.x,
            cx: c.x * S + S / 2,
            cy: c.y * S + S / 2,
            r: 1.8 + g * 1.0,
            o: baseOpacity + g * 0.4,
        };
    }), [cells, cols, baseOpacity]);
    // hot layer: follows the hotspots prop; keys are stable per cell so
    // updates transition instead of remounting
    const { hot, pings } = useMemo(() => {
        const hot = [];
        for (const c of cells) {
            const v = hotAt(c.lon, c.lat, hotspots) * (0.72 + 0.28 * grainAt(c.lon, c.lat));
            if (v <= 0.3)
                continue;
            const idx = Math.min(ramp.length - 1, Math.floor(((v - 0.3) / 0.7) * ramp.length));
            hot.push({
                key: c.y * cols + c.x,
                cx: c.x * S + S / 2,
                cy: c.y * S + S / 2,
                r: 2.0 + v * 2.0,
                fill: ramp[idx],
                v,
            });
        }
        const peaks = hot.filter((d) => d.v > 0.78);
        const step = Math.max(1, Math.floor(peaks.length / 5));
        const pings = peaks.filter((_, i) => i % step === 0).slice(0, 5);
        return { hot, pings };
    }, [cells, cols, hotspots, ramp]);
    const viewBox = `0 0 ${cols * S} ${rows * S}`;
    return (_jsxs("div", { className: "fi-mapstage", "aria-hidden": "true", children: [glow && (_jsx("div", { className: "fi-mapglow", style: { background: `radial-gradient(52% 55% at 50% 46%, ${glow}, transparent 70%)` } })), _jsx("svg", { viewBox: viewBox, fill: base, children: terrain.map((d) => (_jsx("circle", { cx: d.cx, cy: d.cy, r: d.r, opacity: d.o }, d.key))) }), _jsxs("svg", { viewBox: viewBox, className: "fi-map-hot", children: [hot.map((d) => (_jsx("circle", { cx: d.cx, cy: d.cy, r: d.r, fill: d.fill, opacity: 0.95 }, d.key))), pings.map((d, i) => (_jsx("circle", { className: "fi-map-ping", cx: d.cx, cy: d.cy, r: 5, fill: "none", stroke: d.fill, strokeWidth: 1, style: { animationDelay: `${i * 0.65}s` } }, `p${d.key}`)))] })] }));
}
