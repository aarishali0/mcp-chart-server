import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Funnel, FunnelChart, LabelList } from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface FunnelSpec {
  data: Array<{ category: string; value: number }>;
  width?: number;
  height?: number;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as FunnelSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  const chartData = s.data.map((d, i) => ({
    name: d.category,
    value: d.value,
    fill: colors[i % colors.length],
  }));

  return renderToStaticMarkup(
    <FunnelChart width={width} height={height}>
      <Funnel dataKey="value" data={chartData} isAnimationActive={false}>
        <LabelList position="center" fill="#fff" stroke="none" dataKey="name" />
      </Funnel>
    </FunnelChart>,
  );
}
