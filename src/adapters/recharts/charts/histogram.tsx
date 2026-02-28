import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface HistogramSpec {
  data: number[];
  binNumber?: number;
  width?: number;
  height?: number;
  axisXTitle?: string;
  axisYTitle?: string;
  style?: { palette?: string[] };
}

/**
 * Bin raw numeric data server-side using equal-width bins.
 */
function bin(
  values: number[],
  binCount: number,
): Array<{ bin: string; count: number }> {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) return [{ bin: String(min), count: values.length }];

  const width = (max - min) / binCount;
  const counts = new Array<number>(binCount).fill(0);
  for (const v of values) {
    let idx = Math.floor((v - min) / width);
    if (idx >= binCount) idx = binCount - 1;
    counts[idx]++;
  }
  return counts.map((count, i) => ({
    bin: `${(min + i * width).toFixed(1)}–${(min + (i + 1) * width).toFixed(1)}`,
    count,
  }));
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as HistogramSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  // Sturges' formula default if binNumber not provided
  const binCount =
    s.binNumber ?? Math.max(5, Math.ceil(Math.log2(s.data.length) + 1));
  const chartData = bin(s.data, binCount);

  return renderToStaticMarkup(
    <BarChart width={width} height={height} data={chartData} barCategoryGap={1}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis
        dataKey="bin"
        label={s.axisXTitle ? { value: s.axisXTitle, position: "insideBottom", offset: -5 } : undefined}
        tick={{ fontSize: 10 }}
      />
      <YAxis
        label={s.axisYTitle ? { value: s.axisYTitle, angle: -90, position: "insideLeft" } : undefined}
      />
      <Bar dataKey="count" fill={colors[0]} isAnimationActive={false} />
    </BarChart>,
  );
}
