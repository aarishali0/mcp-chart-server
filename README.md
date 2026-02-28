# mcp-chart-server

A Model Context Protocol (MCP) server for generating charts. TypeScript-based with a pluggable renderer-adapter architecture — use a remote API, local Recharts rendering, or a hybrid of both.

![MCP Server](https://badge.mcpx.dev?type=server "MCP Server") [![npm License](https://img.shields.io/npm/l/mcp-chart-server.svg)](https://www.npmjs.com/package/mcp-chart-server)

## 📋 Table of Contents

- [✨ Features](#-features)
- [🤖 Usage](#-usage)
- [🚰 Run with SSE or Streamable transport](#-run-with-sse-or-streamable-transport)
- [🎮 CLI Options](#-cli-options)
- [⚙️ Environment Variables](#️-environment-variables)
- [🔨 Development](#-development)
- [📄 License](#-license)

## ✨ Features

27 chart types supported, rendered locally via [Recharts](https://recharts.org) or through a remote API.

1. `generate_area_chart` — Area chart for trends under a continuous variable.
2. `generate_bar_chart` — Bar chart for horizontal category comparisons.
3. `generate_boxplot_chart` — Boxplot for data distribution with median and quartiles.
4. `generate_column_chart` — Column chart for vertical category comparisons.
5. `generate_district_map` — District map for administrative division data.
6. `generate_dual_axes_chart` — Dual-axes chart for two variables with different units.
7. `generate_fishbone_diagram` — Fishbone (Ishikawa) diagram for root cause analysis.
8. `generate_flow_diagram` — Flowchart for process steps and sequence.
9. `generate_funnel_chart` — Funnel chart for data loss across stages.
10. `generate_histogram_chart` — Histogram for data frequency distribution.
11. `generate_line_chart` — Line chart for trends over time or a continuous variable.
12. `generate_liquid_chart` — Liquid chart for percentage visualization.
13. `generate_mind_map` — Mind map for hierarchical thought processes.
14. `generate_network_graph` — Network graph for node relationships.
15. `generate_organization_chart` — Org chart for organizational structure.
16. `generate_path_map` — Path map for route planning visualization.
17. `generate_pie_chart` — Pie chart for proportional data breakdown.
18. `generate_pin_map` — Pin map for POI distribution.
19. `generate_radar_chart` — Radar chart for multi-dimensional comparisons.
20. `generate_sankey_chart` — Sankey chart for data flow and volume.
21. `generate_scatter_chart` — Scatter plot for two-variable relationships.
22. `generate_treemap_chart` — Treemap for hierarchical data by size.
23. `generate_venn_chart` — Venn diagram for set relationships.
24. `generate_violin_chart` — Violin plot for data distribution.
25. `generate_waterfall_chart` — Waterfall chart for cumulative value changes.
26. `generate_word_cloud_chart` — Word cloud for word frequency in text.
27. `generate_spreadsheet` — Spreadsheet or pivot table for tabular data.

## 🤖 Usage

Add to your MCP client config (Claude Desktop, Cursor, VSCode, Cline, etc.):

**Mac / Linux**
```json
{
  "mcpServers": {
    "mcp-chart-server": {
      "command": "npx",
      "args": ["-y", "mcp-chart-server"]
    }
  }
}
```

**Windows**
```json
{
  "mcpServers": {
    "mcp-chart-server": {
      "command": "cmd",
      "args": ["/c", "npx", "-y", "mcp-chart-server"]
    }
  }
}
```

## 🚰 Run with SSE or Streamable transport

### Run directly

Install globally:

```bash
npm install -g mcp-chart-server
```

Run with your preferred transport:

```bash
# SSE transport (default endpoint: /sse)
mcp-chart-server --transport sse

# Streamable transport (default endpoint: /mcp)
mcp-chart-server --transport streamable
```

Server endpoints:

- SSE: `http://localhost:1122/sse`
- Streamable: `http://localhost:1122/mcp`

### Docker deploy

```bash
cd docker
docker compose up -d
```

Endpoints:

- SSE: `http://localhost:1123/sse`
- Streamable: `http://localhost:1122/mcp`

## 🎮 CLI Options

```
mcp-chart-server CLI

Options:
  --transport, -t  Transport protocol: "stdio", "sse", or "streamable" (default: "stdio")
  --host, -h       Host for SSE or streamable transport (default: localhost)
  --port, -p       Port for SSE or streamable transport (default: 1122)
  --endpoint, -e   Endpoint path:
                   - SSE default: "/sse"
                   - Streamable default: "/mcp"
  --help, -H       Show help
```

## ⚙️ Environment Variables

| Variable             | Description                                                        | Default    | Example                                       |
| -------------------- | ------------------------------------------------------------------ | ---------- | --------------------------------------------- |
| `RENDER_MODE`        | Renderer to use: `remote`, `local` (Recharts), or `hybrid`        | `remote`   | `local`                                       |
| `VIS_REQUEST_SERVER` | Custom chart generation service URL (remote mode)                  | built-in   | `https://your-server.com/api/chart`           |
| `DISABLED_TOOLS`     | Comma-separated list of tool names to disable                      | —          | `generate_fishbone_diagram,generate_mind_map` |

### Render Modes

| Mode      | Behaviour                                                                 |
| --------- | ------------------------------------------------------------------------- |
| `remote`  | All charts rendered via remote API (default)                              |
| `local`   | Recharts renders 13 chart types locally as SVG; others fall back to remote |
| `hybrid`  | Tries Recharts first, falls back to remote if unsupported                 |

Local rendering supports: `line`, `area`, `bar`, `column`, `pie`, `scatter`, `radar`, `funnel`, `treemap`, `sankey`, `dual-axes`, `histogram`, `waterfall`

### Tool Filtering

Disable specific tools with `DISABLED_TOOLS`:

```json
{
  "mcpServers": {
    "mcp-chart-server": {
      "command": "npx",
      "args": ["-y", "mcp-chart-server"],
      "env": {
        "DISABLED_TOOLS": "generate_fishbone_diagram,generate_mind_map"
      }
    }
  }
}
```

## 🔨 Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Start with MCP Inspector (stdio)
npm run start

# SSE transport
node build/index.js -t sse

# Streamable transport
node build/index.js -t streamable
```

Run tests:

```bash
npm test
```

## 📄 License

MIT © Aarish
