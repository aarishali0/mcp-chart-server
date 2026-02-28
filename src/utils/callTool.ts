import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import * as Charts from "../charts";
import { resolveAndRender } from "../adapters/resolver";
import { generateMap } from "./generate";
import { getRenderMode } from "./env";
import { logger } from "./logger";
import { ValidateError } from "./validator";

// Chart type mapping
const CHART_TYPE_MAP = {
  generate_area_chart: "area",
  generate_bar_chart: "bar",
  generate_boxplot_chart: "boxplot",
  generate_column_chart: "column",
  generate_district_map: "district-map",
  generate_dual_axes_chart: "dual-axes",
  generate_fishbone_diagram: "fishbone-diagram",
  generate_flow_diagram: "flow-diagram",
  generate_funnel_chart: "funnel",
  generate_histogram_chart: "histogram",
  generate_line_chart: "line",
  generate_liquid_chart: "liquid",
  generate_mind_map: "mind-map",
  generate_network_graph: "network-graph",
  generate_organization_chart: "organization-chart",
  generate_path_map: "path-map",
  generate_pie_chart: "pie",
  generate_pin_map: "pin-map",
  generate_radar_chart: "radar",
  generate_sankey_chart: "sankey",
  generate_scatter_chart: "scatter",
  generate_treemap_chart: "treemap",
  generate_venn_chart: "venn",
  generate_violin_chart: "violin",
  generate_waterfall_chart: "waterfall",
  generate_word_cloud_chart: "word-cloud",
  generate_spreadsheet: "spreadsheet",
} as const;

// Pre-compile Zod schemas at module load time to avoid recompiling on every request.
// biome-ignore lint/suspicious/noExplicitAny: schema types vary per chart
const COMPILED_SCHEMA_CACHE = new Map<string, z.ZodObject<any>>();
for (const chartType of Object.values(CHART_TYPE_MAP)) {
  const schema = Charts[chartType as keyof typeof Charts]?.schema;
  if (schema) {
    COMPILED_SCHEMA_CACHE.set(chartType, z.object(schema));
  }
}

const DESCRIPTION =
  "The content returned by MCP is the visualization artifact. When the renderer is 'remote', content is a remote image URL renderable via Markdown or HTML image tags. When the renderer is 'recharts', content is an inline SVG string. The _meta.spec contains the canonical chart configuration.";

/**
 * Call a tool to generate a chart based on the provided name and arguments.
 * @param tool The name of the tool to call, e.g., "generate_area_chart".
 * @param args The arguments for the tool, which should match the expected schema for the chart type.
 * @returns MCP tool result
 */
export async function callTool(tool: string, args: object = {}) {
  logger.info(`Calling tool: ${tool}`);
  const chartType = CHART_TYPE_MAP[tool as keyof typeof CHART_TYPE_MAP];

  if (!chartType) {
    logger.error(`Unknown tool: ${tool}`);
    throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${tool}.`);
  }

  try {
    // Validate input using Zod before rendering.
    const compiledSchema = COMPILED_SCHEMA_CACHE.get(chartType);
    if (compiledSchema) {
      const result = compiledSchema.safeParse(args);
      if (!result.success) {
        logger.error(`Invalid parameters: ${result.error.message}`);
        throw new McpError(
          ErrorCode.InvalidParams,
          `Invalid parameters: ${result.error.message}`,
        );
      }
    }

    // Map tools bypass the adapter system — they have their own remote pipeline.
    const isMapChartTool = [
      "generate_district_map",
      "generate_path_map",
      "generate_pin_map",
    ].includes(tool);

    if (isMapChartTool) {
      const { metadata, ...result } = await generateMap(tool, args);
      return result;
    }

    // Dispatch to the appropriate renderer via the adapter resolver.
    const mode = getRenderMode();
    const spec = args as Record<string, unknown>;
    const { result, adapterId } = await resolveAndRender(mode, chartType, spec);

    const contentText =
      result.imageUrl ?? result.svg ?? result.pngBase64 ?? result.html ?? "";

    logger.info(`Chart rendered by adapter: ${adapterId}`);

    return {
      content: [{ type: "text", text: contentText }],
      _meta: {
        description: DESCRIPTION,
        spec: { type: chartType, ...args },
        renderer: adapterId,
      },
    };
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  } catch (error: any) {
    logger.error(
      `Failed to generate chart: ${error.message || "Unknown error"}.`,
    );
    if (error instanceof McpError) throw error;
    if (error instanceof ValidateError)
      throw new McpError(ErrorCode.InvalidParams, error.message);
    throw new McpError(
      ErrorCode.InternalError,
      `Failed to generate chart: ${error?.message || "Unknown error."}`,
    );
  }
}
