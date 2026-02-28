import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  XAxis,
  YAxis,
} from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface AreaSpec {
  data: Array<{ time: string; value: number; group?: string }>;
  stack?: boolean;
  width?: number;
  height?: number;
  axisXTitle?: string;
  axisYTitle?: string;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as AreaSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);
  const stacked = s.stack ?? false;

  const groups = [...new Set(s.data.map((d) => d.group).filter(Boolean))] as string[];
  const hasGroups = groups.length > 0;

  // biome-ignore lint/suspicious/noExplicitAny: dynamic keys
  let chartData: any[];
  let areas: React.ReactElement[];

  if (hasGroups) {
    const byTime = new Map<string, Record<string, unknown>>();
    for (const d of s.data) {
      if (!byTime.has(d.time)) byTime.set(d.time, { time: d.time });
      // biome-ignore lint/style/noNonNullAssertion: checked above
      byTime.get(d.time)![d.group!] = d.value;
    }
    chartData = [...byTime.values()];
    areas = groups.map((g, i) => (
      <Area
        key={g}
        type="monotone"
        dataKey={g}
        stackId={stacked ? "stack" : undefined}
        stroke={colors[i % colors.length]}
        fill={colors[i % colors.length]}
        fillOpacity={0.4}
      />
    ));
  } else {
    chartData = s.data.map((d) => ({ time: d.time, value: d.value }));
    areas = [
      <Area
        key="value"
        type="monotone"
        dataKey="value"
        stroke={colors[0]}
        fill={colors[0]}
        fillOpacity={0.4}
      />,
    ];
  }

  return renderToStaticMarkup(
    <AreaChart width={width} height={height} data={chartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="time" label={s.axisXTitle ? { value: s.axisXTitle, position: "insideBottom", offset: -5 } : undefined} />
      <YAxis label={s.axisYTitle ? { value: s.axisYTitle, angle: -90, position: "insideLeft" } : undefined} />
      {hasGroups && <Legend />}
      {areas}
    </AreaChart>,
  );
}
