import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  XAxis,
  YAxis,
} from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface BarSpec {
  data: Array<{ category: string; value: number; group?: string }>;
  width?: number;
  height?: number;
  axisXTitle?: string;
  axisYTitle?: string;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as BarSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  const groups = [...new Set(s.data.map((d) => d.group).filter(Boolean))] as string[];
  const hasGroups = groups.length > 0;

  // biome-ignore lint/suspicious/noExplicitAny: dynamic keys
  let chartData: any[];
  let bars: React.ReactElement[];

  if (hasGroups) {
    const byCat = new Map<string, Record<string, unknown>>();
    for (const d of s.data) {
      if (!byCat.has(d.category)) byCat.set(d.category, { category: d.category });
      // biome-ignore lint/style/noNonNullAssertion: checked above
      byCat.get(d.category)![d.group!] = d.value;
    }
    chartData = [...byCat.values()];
    bars = groups.map((g, i) => (
      <Bar key={g} dataKey={g} fill={colors[i % colors.length]} />
    ));
  } else {
    chartData = s.data.map((d) => ({ category: d.category, value: d.value }));
    bars = [<Bar key="value" dataKey="value" fill={colors[0]} />];
  }

  // Bar chart = horizontal bars (layout="vertical")
  return renderToStaticMarkup(
    <BarChart width={width} height={height} data={chartData} layout="vertical">
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis type="number" label={s.axisXTitle ? { value: s.axisXTitle, position: "insideBottom", offset: -5 } : undefined} />
      <YAxis type="category" dataKey="category" label={s.axisYTitle ? { value: s.axisYTitle, angle: -90, position: "insideLeft" } : undefined} width={80} />
      {hasGroups && <Legend />}
      {bars}
    </BarChart>,
  );
}
