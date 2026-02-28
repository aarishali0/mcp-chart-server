import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface LineSpec {
  data: Array<{ time: string; value: number; group?: string }>;
  width?: number;
  height?: number;
  title?: string;
  axisXTitle?: string;
  axisYTitle?: string;
  style?: {
    palette?: string[];
    lineWidth?: number;
  };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as LineSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);
  const lineWidth = s.style?.lineWidth ?? 2;

  // Detect groups
  const groups = [...new Set(s.data.map((d) => d.group).filter(Boolean))] as string[];
  const hasGroups = groups.length > 0;

  // Reshape to recharts format: { time, [group]: value }
  // biome-ignore lint/suspicious/noExplicitAny: dynamic keys
  let chartData: any[];
  let lines: React.ReactElement[];

  if (hasGroups) {
    const byTime = new Map<string, Record<string, unknown>>();
    for (const d of s.data) {
      if (!byTime.has(d.time)) byTime.set(d.time, { time: d.time });
      // biome-ignore lint/style/noNonNullAssertion: checked above
      byTime.get(d.time)![d.group!] = d.value;
    }
    chartData = [...byTime.values()];
    lines = groups.map((g, i) => (
      <Line
        key={g}
        type="monotone"
        dataKey={g}
        stroke={colors[i % colors.length]}
        strokeWidth={lineWidth}
        dot={false}
      />
    ));
  } else {
    chartData = s.data.map((d) => ({ time: d.time, value: d.value }));
    lines = [
      <Line
        key="value"
        type="monotone"
        dataKey="value"
        stroke={colors[0]}
        strokeWidth={lineWidth}
        dot={false}
      />,
    ];
  }

  const element = (
    <LineChart width={width} height={height} data={chartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="time" label={s.axisXTitle ? { value: s.axisXTitle, position: "insideBottom", offset: -5 } : undefined} />
      <YAxis label={s.axisYTitle ? { value: s.axisYTitle, angle: -90, position: "insideLeft" } : undefined} />
      {hasGroups && <Legend />}
      {lines}
    </LineChart>
  );

  return renderToStaticMarkup(element);
}
