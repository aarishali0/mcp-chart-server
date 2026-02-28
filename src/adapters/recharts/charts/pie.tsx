import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Cell, Legend, Pie, PieChart } from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface PieSpec {
  data: Array<{ category: string; value: number }>;
  innerRadius?: number;
  width?: number;
  height?: number;
  title?: string;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as PieSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);
  const outerRadius = Math.min(width, height) * 0.35;
  const innerRadius = (s.innerRadius ?? 0) * outerRadius;

  const chartData = s.data.map((d) => ({ name: d.category, value: d.value }));

  return renderToStaticMarkup(
    <PieChart width={width} height={height}>
      <Pie
        data={chartData}
        cx={width / 2}
        cy={height / 2}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        dataKey="value"
        nameKey="name"
      >
        {chartData.map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static render
          <Cell key={i} fill={colors[i % colors.length]} />
        ))}
      </Pie>
      <Legend />
    </PieChart>,
  );
}
