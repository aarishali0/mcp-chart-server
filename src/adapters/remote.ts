import { generateChartUrl } from "../utils/generate";
import type { ChartRendererAdapter, RenderResult } from "./types";

/**
 * RemoteAdapter wraps the existing remote API endpoint.
 * It supports all chart types and acts as the universal fallback.
 */
export class RemoteAdapter implements ChartRendererAdapter {
  id = "remote";

  supports(_chartType: string): boolean {
    return true;
  }

  async render(
    chartType: string,
    spec: Record<string, unknown>,
  ): Promise<RenderResult> {
    const imageUrl = await generateChartUrl(chartType, spec);
    return { imageUrl };
  }
}
