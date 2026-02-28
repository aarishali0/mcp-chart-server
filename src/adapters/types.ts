export type RenderResult = {
  imageUrl?: string;
  svg?: string;
  pngBase64?: string;
  html?: string;
  metadata?: Record<string, unknown>;
};

export interface ChartRendererAdapter {
  id: string;
  supports(chartType: string): boolean;
  render(
    chartType: string,
    spec: Record<string, unknown>,
  ): Promise<RenderResult>;
}
