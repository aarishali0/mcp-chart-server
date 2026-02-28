// Must be imported first to set up browser polyfills before recharts loads.
import "./setup";

type ChartRenderer = (spec: Record<string, unknown>) => string;

// Lazy-load each chart renderer to keep startup fast and avoid loading
// recharts components until needed.
const renderers: Record<string, () => Promise<{ render: ChartRenderer }>> = {
  line: () => import("./charts/line"),
  area: () => import("./charts/area"),
  bar: () => import("./charts/bar"),
  column: () => import("./charts/column"),
  pie: () => import("./charts/pie"),
  scatter: () => import("./charts/scatter"),
  radar: () => import("./charts/radar"),
  funnel: () => import("./charts/funnel"),
  treemap: () => import("./charts/treemap"),
  sankey: () => import("./charts/sankey"),
  "dual-axes": () => import("./charts/dual-axes"),
  histogram: () => import("./charts/histogram"),
  waterfall: () => import("./charts/waterfall"),
};

/**
 * Render a chart using Recharts via server-side React rendering.
 * Returns an SVG string.
 */
export async function renderRecharts(
  chartType: string,
  spec: Record<string, unknown>,
): Promise<string> {
  const loader = renderers[chartType];
  if (!loader) {
    throw new Error(`RechartsAdapter: unsupported chart type "${chartType}"`);
  }
  const mod = await loader();
  return mod.render(spec);
}
