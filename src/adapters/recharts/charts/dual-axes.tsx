import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  XAxis,
  YAxis,
} from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface DualAxesSeries {
  type: "column" | "line";
  data: number[];
  axisYTitle?: string;
}

interface DualAxesSpec {
  categories: string[];
  series: DualAxesSeries[];
  width?: number;
  height?: number;
  axisXTitle?: string;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as DualAxesSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  // Build flat chartData: [{ category, series0, series1, ... }]
  const chartData = s.categories.map((cat, i) => {
    // biome-ignore lint/suspicious/noExplicitAny: dynamic keys
    const row: any = { category: cat };
    for (const [si, ser] of s.series.entries()) {
      row[`series${si}`] = ser.data[i] ?? null;
    }
    return row;
  });

  // Assign right YAxis to line series, left to column series
  const elements: React.ReactElement[] = [];
  const rightAxisIds = new Set<number>();

  for (const [i, ser] of s.series.entries()) {
    const isLine = ser.type === "line";
    const axisId = isLine ? "right" : "left";
    if (isLine) rightAxisIds.add(i);

    if (isLine) {
      elements.push(
        <Line
          key={`series${i}`}
          type="monotone"
          dataKey={`series${i}`}
          yAxisId="right"
          stroke={colors[i % colors.length]}
          dot={false}
          name={ser.axisYTitle ?? `series${i}`}
        />,
      );
    } else {
      elements.push(
        <Bar
          key={`series${i}`}
          dataKey={`series${i}`}
          yAxisId="left"
          fill={colors[i % colors.length]}
          name={ser.axisYTitle ?? `series${i}`}
        />,
      );
    }
  }

  // Get left/right axis titles from series
  const leftSeries = s.series.find((ser) => ser.type === "column");
  const rightSeries = s.series.find((ser) => ser.type === "line");

  return renderToStaticMarkup(
    <ComposedChart width={width} height={height} data={chartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis
        dataKey="category"
        label={s.axisXTitle ? { value: s.axisXTitle, position: "insideBottom", offset: -5 } : undefined}
      />
      <YAxis
        yAxisId="left"
        orientation="left"
        label={leftSeries?.axisYTitle ? { value: leftSeries.axisYTitle, angle: -90, position: "insideLeft" } : undefined}
      />
      <YAxis
        yAxisId="right"
        orientation="right"
        label={rightSeries?.axisYTitle ? { value: rightSeries.axisYTitle, angle: 90, position: "insideRight" } : undefined}
      />
      <Legend />
      {elements}
    </ComposedChart>,
  );
}
