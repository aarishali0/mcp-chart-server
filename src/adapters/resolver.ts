import type { RenderMode } from "../utils/env";
import { RechartsAdapter } from "./recharts";
import { RemoteAdapter } from "./remote";
import type { ChartRendererAdapter, RenderResult } from "./types";

const remoteAdapter = new RemoteAdapter();
const rechartsAdapter = new RechartsAdapter();

/**
 * Build the ordered adapter list based on render mode.
 * The resolver picks the first adapter whose `supports()` returns true.
 *
 * - "remote":  [remote]             — original API only
 * - "local":   [recharts, remote]   — local preferred, remote as fallback
 * - "hybrid":  [recharts, remote]   — same as local; tries local first
 */
function buildAdapterList(mode: RenderMode): ChartRendererAdapter[] {
  if (mode === "remote") {
    return [remoteAdapter];
  }
  return [rechartsAdapter, remoteAdapter];
}

/**
 * Resolve and invoke the first capable adapter for the given chart type.
 */
export async function resolveAndRender(
  mode: RenderMode,
  chartType: string,
  spec: Record<string, unknown>,
): Promise<{ result: RenderResult; adapterId: string }> {
  const adapters = buildAdapterList(mode);
  for (const adapter of adapters) {
    if (adapter.supports(chartType)) {
      const result = await adapter.render(chartType, spec);
      return { result, adapterId: adapter.id };
    }
  }
  // Should never reach here because RemoteAdapter supports everything.
  throw new Error(`No adapter found for chart type: ${chartType}`);
}
