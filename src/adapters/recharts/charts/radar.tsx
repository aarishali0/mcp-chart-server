import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
} from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface RadarSpec {
  data: Array<{ name: string; value: number; group?: string }>;
  width?: number;
  height?: number;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as RadarSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  const groups = [...new Set(s.data.map((d) => d.group).filter(Boolean))] as string[];
  const hasGroups = groups.length > 0;

  // biome-ignore lint/suspicious/noExplicitAny: dynamic keys
  let chartData: any[];
  let radars: React.ReactElement[];

  if (hasGroups) {
    const byName = new Map<string, Record<string, unknown>>();
    for (const d of s.data) {
      if (!byName.has(d.name)) byName.set(d.name, { name: d.name });
      // biome-ignore lint/style/noNonNullAssertion: checked above
      byName.get(d.name)![d.group!] = d.value;
    }
    chartData = [...byName.values()];
    radars = groups.map((g, i) => (
      <Radar
        key={g}
        name={g}
        dataKey={g}
        stroke={colors[i % colors.length]}
        fill={colors[i % colors.length]}
        fillOpacity={0.3}
      />
    ));
  } else {
    chartData = s.data.map((d) => ({ name: d.name, value: d.value }));
    radars = [
      <Radar
        key="value"
        dataKey="value"
        stroke={colors[0]}
        fill={colors[0]}
        fillOpacity={0.3}
      />,
    ];
  }

  return renderToStaticMarkup(
    <RadarChart width={width} height={height} data={chartData}>
      <PolarGrid />
      <PolarAngleAxis dataKey="name" />
      {hasGroups && <Legend />}
      {radars}
    </RadarChart>,
  );
}
