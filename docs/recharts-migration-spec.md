# MCP Server Chart: Recharts-Compatible Migration Specification

## 1) What this repo is doing today

This project is an MCP server that exposes `27` tools (`generate_*`) for chart/table/map generation.

Core behavior:

1. MCP client calls a tool (for example `generate_line_chart`).
2. Server maps the tool name to a chart type in `src/utils/callTool.ts`.
3. Input is validated with per-chart Zod schemas from `src/charts/*.ts`.
4. For non-map charts, server POSTs `{ type, ...options, source }` to `VIS_REQUEST_SERVER` (`src/utils/generate.ts`).
5. Response returns:
   - `content[0].text`: remote image URL
   - `_meta.spec`: `{ type, ...originalArgs }`
6. For map tools (`district/path/pin`), server POSTs `{ serviceId, tool, input, source }` and returns provider `resultObj` directly (minus `metadata`).

Transports:

- `stdio` (`src/services/stdio.ts`)
- `sse` (`src/services/sse.ts`)
- `streamable http` (`src/services/streamable.ts`)

Tool filtering:

- `DISABLED_TOOLS` env var hides tools from list and blocks usage via normal MCP discovery flow (`src/server.ts`, `src/utils/env.ts`).

---

## 2) Current API contract you must preserve

If you re-implement with Recharts or another library, keep these unchanged for compatibility:

1. Tool names exactly as-is (for example `generate_area_chart`).
2. Input schema semantics and defaults (theme, width, height, etc.).
3. Error behavior:
   - unknown tool -> MCP `MethodNotFound`
   - bad params -> MCP `InvalidParams`
   - generation/runtime failure -> MCP `InternalError`
4. Tool result shape:
   - `content` array with text payload
   - `_meta.spec` with canonical chart spec
5. Env behavior:
   - `VIS_REQUEST_SERVER`
   - `SERVICE_ID`
   - `DISABLED_TOOLS`
6. 3 transport modes and CLI flags.

---

## 3) Canonical chart schema model (recommended)

Keep existing Zod schemas as the canonical API contract. Add a rendering layer below it:

- `schema layer` (unchanged): validates MCP input
- `normalize layer`: convert chart input into renderer-friendly model
- `renderer adapters`: `recharts`, `echarts`, `nivo`, `custom-d3`, `table-engine`, `map-engine`

Recommended adapter interface:

```ts
type RenderResult = {
  imageUrl?: string;
  svg?: string;
  pngBase64?: string;
  html?: string;
  metadata?: Record<string, unknown>;
};

interface ChartRendererAdapter {
  id: string; // "recharts", "echarts", ...
  supports(chartType: string): boolean;
  render(chartType: string, spec: Record<string, unknown>): Promise<RenderResult>;
}
```

---

## 4) Recharts compatibility matrix

### A) Directly feasible in Recharts

- `line`
- `area`
- `bar`
- `column` (same as bar with vertical layout)
- `pie` (and donut via `innerRadius`)
- `scatter`
- `radar`
- `funnel` (Recharts has `FunnelChart`)
- `treemap` (Recharts has `Treemap`)
- `sankey` (Recharts has `Sankey`)

### B) Possible but requires custom composition or extra stats transform

- `dual-axes` (use `ComposedChart` + second Y axis)
- `histogram` (pre-bin data server-side, render as bars)
- `waterfall` (derived cumulative series + customized bars)

### C) Not realistically native in Recharts (use other libraries/adapters)

- `boxplot` -> use ECharts/Vega/AntV G2Plot/custom D3
- `violin` -> custom D3 or Vega/ECharts custom series
- `venn` -> `@upsetjs/venn.js` or D3 venn package
- `word-cloud` -> `d3-cloud` or `@antv/g2plot` word cloud
- `network-graph` / `flow-diagram` -> React Flow / Cytoscape / AntV G6
- `mind-map` / `fishbone-diagram` / `organization-chart` -> React Flow / D3 hierarchy / AntV G6/X6
- `spreadsheet` -> AntV S2 / AG Grid / TanStack Table
- `district-map` / `path-map` / `pin-map` -> Mapbox GL / AMap / Leaflet

Conclusion: Recharts should be one adapter, not the only rendering backend.

---

## 5) Exact implementation behavior for new multi-library version

## 5.1 Tool handling pipeline

1. Resolve tool -> chartType map (same mapping as current `CHART_TYPE_MAP`).
2. Validate with precompiled Zod schema cache.
3. Route by chart type:
   - map tools -> `map adapter`
   - spreadsheet -> `table adapter`
   - chart tools -> `chart adapter resolver`
4. Adapter resolver picks first capable renderer by configured priority:
   - example: `["recharts", "echarts", "d3"]`
5. Render output to a stable artifact format:
   - preferred: uploaded image URL
   - fallback: inline SVG or base64 PNG in text payload
6. Return MCP result with:
   - `content[0].text`: artifact reference
   - `_meta.spec`: canonical spec
   - `_meta.renderer`: adapter id (new, optional)

## 5.2 Validation and invariants to keep

- Graph tools:
  - unique node names
  - edge source/target must exist
  - unique edge pairs
- Tree tools:
  - unique node names
  - current depth cap (`<=3`) for compatibility with clients that dislike recursive schemas
- Waterfall:
  - `value` required unless `isIntermediateTotal` or `isTotal`
- Non-empty checks for all datasets currently marked `.nonempty()`.

## 5.3 Styling normalization

Normalize and pass these common options to every renderer:

- `theme` (`default|academy|dark`; spreadsheet uses `default|dark`)
- `width`, `height`
- `title`, `axisXTitle`, `axisYTitle` when applicable
- `style.backgroundColor`, `style.palette`, `style.texture`, plus chart-specific style fields

If a renderer cannot honor a style option, ignore silently but keep spec unchanged.

## 5.4 Transport and CLI parity

Preserve current CLI and server behavior:

- `--transport stdio|sse|streamable`
- `--host`, `--port`, `--endpoint`
- same default endpoints (`/sse`, `/mcp`)

---

## 6) Library stack recommendation

Recommended production stack for full feature parity:

1. Recharts: standard Cartesian/polar charts.
2. ECharts (or AntV G2Plot): boxplot/violin/venn/word-cloud fallback.
3. React Flow or Cytoscape: graph/diagram family.
4. AMap or Mapbox: map tools.
5. AntV S2 or AG Grid: spreadsheet/pivot.

This gives full coverage without forcing unnatural hacks into Recharts.

---

## 7) Phased migration plan

1. Extract current schema + tool map into shared `core` module.
2. Add adapter resolver and `recharts` adapter.
3. Implement “Tier-1 Recharts” charts first:
   - line/area/bar/column/pie/scatter/radar/funnel/treemap/sankey
4. Add computed transforms:
   - dual-axes/histogram/waterfall
5. Add fallback adapters for unsupported charts.
6. Keep old remote API path behind feature flag:
   - `RENDER_MODE=remote|local|hybrid`
7. Add compatibility tests:
   - same request -> same validation outcome
   - same `_meta.spec`
   - non-empty `content` payload

---

## 8) Acceptance checklist (must pass)

- All 27 tools still listed (minus intentionally disabled tools).
- Existing client prompts and payloads continue to work unchanged.
- Error codes/messages remain MCP-compatible.
- Map tools still route through map-capable provider.
- Unsupported Recharts chart types automatically fallback to another adapter.
- `server.spec.ts` style integration tests pass for stdio/sse/streamable.

---

## 9) Practical decision

Do **not** replace everything with Recharts-only.

Build a **renderer-adapter architecture** where Recharts is the default for compatible chart families, and specialized libraries handle the rest. That is the only approach that preserves current breadth and behavior while remaining maintainable.
