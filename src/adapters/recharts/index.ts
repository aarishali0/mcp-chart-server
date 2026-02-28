import type { ChartRendererAdapter, RenderResult } from "../types";
import { renderRecharts } from "./render";

const SUPPORTED_CHART_TYPES = new Set([
  "line",
  "area",
  "bar",
  "column",
  "pie",
  "scatter",
  "radar",
  "funnel",
  "treemap",
  "sankey",
  "dual-axes",
  "histogram",
  "waterfall",
]);

/**
 * RechartsAdapter renders charts locally using Recharts + React SSR.
 * Supports Tier-1 and computed-transform chart types.
 * Unsupported types fall through to the next adapter in the resolver chain.
 */
export class RechartsAdapter implements ChartRendererAdapter {
  id = "recharts";

  supports(chartType: string): boolean {
    return SUPPORTED_CHART_TYPES.has(chartType);
  }

  async render(
    chartType: string,
    spec: Record<string, unknown>,
  ): Promise<RenderResult> {
    const svg = await renderRecharts(chartType, spec);
    return { svg };
  }
}
