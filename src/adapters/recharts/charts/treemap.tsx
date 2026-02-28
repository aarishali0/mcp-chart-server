import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Treemap } from "recharts";
import { buildColors, buildCommonDimensions } from "../utils";

interface TreemapNode {
  name: string;
  value?: number;
  children?: TreemapNode[];
}

interface TreemapSpec {
  data: TreemapNode;
  width?: number;
  height?: number;
  style?: { palette?: string[] };
}

export function render(spec: Record<string, unknown>): string {
  const s = spec as unknown as TreemapSpec;
  const { width, height } = buildCommonDimensions(s.width, s.height);
  const colors = buildColors(s.style?.palette);

  // Recharts Treemap expects an array; if root node has children, use them
  const treeData = s.data.children ?? [s.data];

  // Assign fill colors depth-first
  let colorIdx = 0;
  // biome-ignore lint/suspicious/noExplicitAny: recursive tree
  function colorize(nodes: any[]): any[] {
    return nodes.map((n) => ({
      ...n,
      fill: colors[colorIdx++ % colors.length],
      children: n.children ? colorize(n.children) : undefined,
    }));
  }
  const coloredData = colorize(treeData);

  return renderToStaticMarkup(
    <Treemap
      width={width}
      height={height}
      data={coloredData}
      dataKey="value"
      aspectRatio={4 / 3}
      isAnimationActive={false}
    />,
  );
}
