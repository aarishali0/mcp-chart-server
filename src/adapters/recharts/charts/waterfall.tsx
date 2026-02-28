import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import { buildCommonDimensions } from "../utils";

interface WaterfallItem {
  category: string;
  value?: number;
  isIntermediateTotal?: boolean;
  isTotal?: boolean;
}

interface WaterfallSpec {
  data: WaterfallItem[];
  width?: number;
  height?: number;
  axisXTitle?: string;
  axisYTitle?: string;
  style?: {
    palette?: {
      positiveColor?: string;
      negativeColor?: string;
      totalColor?: string;
    };
  };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as WaterfallSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);

  const positiveColor = s.style?.palette?.positiveColor ?? "#2EBB59";
  const negativeColor = s.style?.palette?.negativeColor ?? "#FF4D4F";
  const totalColor = s.style?.palette?.totalColor ?? "#1783FF";

  // Build stacked bar data: [transparent base, colored value]
  let running = 0;
  const chartData: Array<{
    category: string;
    base: number;
    val: number;
    fill: string;
  }> = [];

  for (const item of s.data) {
    const isTotal = item.isTotal ?? false;
    const isIntermediate = item.isIntermediateTotal ?? false;

    if (isTotal || isIntermediate) {
      chartData.push({
        category: item.category,
        base: 0,
        val: running,
        fill: totalColor,
      });
    } else {
      const v = item.value ?? 0;
      const base = v >= 0 ? running : running + v;
      chartData.push({
        category: item.category,
        base,
        val: Math.abs(v),
        fill: v >= 0 ? positiveColor : negativeColor,
      });
      running += v;
    }
  }

  return renderToStaticMarkup(
    <BarChart width={width} height={height} data={chartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis
        dataKey="category"
        label={s.axisXTitle ? { value: s.axisXTitle, position: "insideBottom", offset: -5 } : undefined}
      />
      <YAxis
        label={s.axisYTitle ? { value: s.axisYTitle, angle: -90, position: "insideLeft" } : undefined}
      />
      {/* Invisible base bar for offset */}
      <Bar dataKey="base" stackId="wf" fill="transparent" isAnimationActive={false} />
      {/* Visible value bar */}
      <Bar dataKey="val" stackId="wf" isAnimationActive={false}>
        {chartData.map((entry, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static render
          <Cell key={i} fill={entry.fill} />
        ))}
      </Bar>
    </BarChart>,
  );
}
