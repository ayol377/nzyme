/*
 * Plotly surface for LS · Future Industry.
 *
 * Charts sit inside glass panels, so the plot paper is transparent and the
 * scene shows through. Axes and gridlines are chrome — colorless hairlines.
 * Colour is reserved for the data itself, which is what the series palette
 * and the threat ramp are for.
 *
 * The old light/dark pair is gone: the design system is one dark scene.
 */

export const FiChart = {
  // Transparent so the panel's glass reads through the plot.
  background: 'rgba(0, 0, 0, 0)',

  ink: '#f0f4fa',
  text: '#93a0b8',
  faint: '#55617a',

  // Axis rules and grid — hairlines, same weight as --fi-line.
  lines: 'rgba(160, 190, 235, 0.16)',
  grid: 'rgba(160, 190, 235, 0.07)',

  ok: '#4cd7a5',
  warn: '#f0a95c',
  danger: '#e8483b',

  /* Categorical series. The first series is the primary ink so a
     single-series chart stays colorless; colour only appears once there
     is more than one thing to tell apart. */
  series: [
    '#f0f4fa',
    '#4cd7a5',
    '#f0a95c',
    '#e8483b',
    '#7fb2ea',
    '#b58ae0'
  ],

  /* Threat ramp: gray → peach → orange → red → deep red. */
  heatmap: [
    [0, 'rgba(12, 17, 28, 1)'],
    [0.35, 'rgb(96, 110, 133)'],
    [0.5, 'rgb(158, 154, 150)'],
    [0.6, 'rgb(226, 175, 133)'],
    [0.7, 'rgb(240, 169, 92)'],
    [1, 'rgb(232, 72, 59)']
  ],

  font: {
    family: "'Saira', system-ui, sans-serif",
    size: 11,
    color: '#93a0b8'
  },

  /** Numerals in chart furniture use the condensed face. */
  numFont: {
    family: "'Big Shoulders Display', 'Saira', system-ui, sans-serif",
    color: '#f0f4fa'
  },

  hoverlabel: {
    bgcolor: '#0c111c',
    bordercolor: 'rgba(170, 200, 240, 0.09)',
    font: {
      family: "'Saira', system-ui, sans-serif",
      size: 11,
      color: '#f0f4fa'
    },
    namelength: -1
  }
}

/** Axis defaults shared by every cartesian chart. */
export function fiAxis (overrides) {
  return {
    linecolor: FiChart.lines,
    linewidth: 1,
    gridcolor: FiChart.grid,
    zeroline: false,
    tickfont: { size: 10, color: FiChart.faint },
    ...overrides
  }
}
