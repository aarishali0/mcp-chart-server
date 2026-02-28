import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Sankey } from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

interface SankeySpec {
  data: SankeyLink[];
  width?: number;
  height?: number;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as SankeySpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  // Build node list from unique source/target names
  const nodeNames = [
    ...new Set(s.data.flatMap((d) => [d.source, d.target])),
  ];
  const nodeIndex = new Map(nodeNames.map((n, i) => [n, i]));
  const nodes = nodeNames.map((name, i) => ({
    name,
    fill: colors[i % colors.length],
  }));
  const links = s.data.map((d) => ({
    source: nodeIndex.get(d.source) ?? 0,
    target: nodeIndex.get(d.target) ?? 0,
    value: d.value,
  }));

  return renderToStaticMarkup(
    <Sankey
      width={width}
      height={height}
      data={{ nodes, links }}
      nodePadding={20}
      margin={{ top: 10, bottom: 10, left: 10, right: 160 }}
    />,
  );
}
