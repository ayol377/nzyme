/*
 * Plotly surface on the IQ theme.
 *
 * Charts sit on flat panels, so paper and plot background are transparent.
 * Axes and gridlines are chrome: hairlines in the theme's border colour,
 * tick labels in its muted text. Colour belongs to the data: the series
 * palette is IQ's chart and section hues, chosen for contrast on the panel
 * surface in both themes.
 *
 * Every colour is read from the IQ theme's CSS custom properties when a
 * chart renders, so charts follow the theme (dark by default, light when
 * chosen) without a palette per mode. Plotly only understands concrete
 * colours, so each token is resolved through the browser.
 */

/* global document, getComputedStyle */

let probe = null

/** A CSS colour (a custom property, color-mix(), ...) as the rgb()/rgba()
 *  string the browser computes for it. */
function resolve (cssColor, fallback) {
  try {
    if (!probe) {
      probe = document.createElement('span')
      probe.style.display = 'none'
      document.body.appendChild(probe)
    }
    probe.style.color = ''
    probe.style.color = cssColor
    return getComputedStyle(probe).color || fallback
  } catch {
    return fallback
  }
}

/** A theme token (a custom property name) as a concrete colour. */
export const themeColor = (name, fallback) => resolve(`var(${name})`, fallback)
const token = themeColor

/** Whether the IQ theme is dark (its class on <html>). */
export function isDarkTheme () {
  return typeof document === 'undefined' || document.documentElement.classList.contains('dark')
}

const SANS = "'Atkinson Hyperlegible Next Variable', ui-sans-serif, system-ui, sans-serif"
const FIGURE = "'Big Shoulders Display Variable', 'Atkinson Hyperlegible Next Variable', sans-serif"

export const FiChart = {
  background: 'rgba(0, 0, 0, 0)',

  get ink () { return token('--foreground', '#f3f3f5') },
  get text () { return token('--muted-foreground', '#a8a8b0') },
  get faint () { return token('--faint', '#94949d') },

  // Axis rules a little firmer than the grid; both stay hairlines.
  get lines () { return resolve('color-mix(in oklab, var(--foreground) 16%, transparent)', 'rgba(243, 243, 245, 0.16)') },
  get grid () { return token('--border', 'rgba(255, 255, 255, 0.07)') },

  get ok () { return token('--success', '#3fcf8e') },
  get warn () { return token('--warning', '#f2a33a') },
  get danger () { return token('--destructive', '#f46a61') },

  /* Categorical series: IQ's chart hues, then the section hues. The first
     is IQ's leading blue, the one figure a chart leads with. */
  get series () {
    return [
      token('--chart-1', '#5b8cff'),
      token('--chart-2', '#3fcf8e'),
      token('--chart-3', '#f2a33a'),
      token('--section-2', '#a78bfa'),
      token('--section-3', '#2dd4bf'),
      token('--section-4', '#f17cb0'),
      token('--chart-4', '#f46a61'),
      token('--chart-5', '#94949d')
    ]
  },

  /** A series colour at an opacity, for area fills and secondary marks. */
  alpha (color, share) {
    return resolve(`color-mix(in oklab, ${color} ${Math.round(share * 100)}%, transparent)`, color)
  },

  /* Threat ramp: panel → neutral → amber → red. */
  get heatmap () {
    return [
      [0, token('--card', '#1d1d20')],
      [0.35, token('--chart-5', '#94949d')],
      [0.6, resolve('color-mix(in oklab, var(--warning) 60%, var(--chart-5))', '#c49a62')],
      [0.7, token('--warning', '#f2a33a')],
      [1, token('--destructive', '#f46a61')]
    ]
  },

  get font () {
    return { family: SANS, size: 12, color: this.text }
  },

  /** Numerals in chart furniture use the condensed face. */
  get numFont () {
    return { family: FIGURE, color: this.ink }
  },

  get hoverlabel () {
    return {
      bgcolor: token('--popover', '#232327'),
      bordercolor: token('--popover', '#232327'),
      font: { family: SANS, size: 12, color: token('--popover-foreground', '#f3f3f5') },
      namelength: -1
    }
  }
}

/** Axis defaults shared by every cartesian chart. */
export function fiAxis (overrides) {
  return {
    linecolor: FiChart.lines,
    linewidth: 1,
    gridcolor: FiChart.grid,
    gridwidth: 1,
    zeroline: false,
    tickfont: { size: 12, color: FiChart.text },
    ...overrides
  }
}
