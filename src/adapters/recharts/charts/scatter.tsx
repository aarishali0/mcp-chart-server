import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  CartesianGrid,
  Legend,
  Scatter,
  ScatterChart,
  XAxis,
  YAxis,
} from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface ScatterSpec {
  data: Array<{ x: number; y: number; group?: string }>;
  width?: number;
  height?: number;
  axisXTitle?: string;
  axisYTitle?: string;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as ScatterSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  const groups = [...new Set(s.data.map((d) => d.group).filter(Boolean))] as string[];
  const hasGroups = groups.length > 0;

  let scatters: React.ReactElement[];

  if (hasGroups) {
    scatters = groups.map((g, i) => (
      <Scatter
        key={g}
        name={g}
        data={s.data.filter((d) => d.group === g).map((d) => ({ x: d.x, y: d.y }))}
        fill={colors[i % colors.length]}
      />
    ));
  } else {
    scatters = [
      <Scatter
        key="data"
        data={s.data.map((d) => ({ x: d.x, y: d.y }))}
        fill={colors[0]}
      />,
    ];
  }

  return renderToStaticMarkup(
    <ScatterChart width={width} height={height}>
      <CartesianGrid />
      <XAxis
        dataKey="x"
        type="number"
        name="x"
        label={s.axisXTitle ? { value: s.axisXTitle, position: "insideBottom", offset: -5 } : undefined}
      />
      <YAxis
        dataKey="y"
        type="number"
        name="y"
        label={s.axisYTitle ? { value: s.axisYTitle, angle: -90, position: "insideLeft" } : undefined}
      />
      {hasGroups && <Legend />}
      {scatters}
    </ScatterChart>,
  );
}
