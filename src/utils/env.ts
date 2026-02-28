import process from "node:process";

/**
 * Get the VIS_REQUEST_SERVER from environment variables.
 */
export function getVisRequestServer() {
  return (
    process.env.VIS_REQUEST_SERVER ||
    "https://antv-studio.alipay.com/api/gpt-vis"
  );
}

/**
 * Get the `SERVICE_ID` from environment variables.
 */
export function getServiceIdentifier() {
  return process.env.SERVICE_ID;
}

/**
 * Get the list of disabled tools from environment variables.
 */
export function getDisabledTools(): string[] {
  const disabledTools = process.env.DISABLED_TOOLS;
  if (!disabledTools || disabledTools === "undefined") {
    return [];
  }
  return disabledTools.split(",");
}

export type RenderMode = "remote" | "local" | "hybrid";

/**
 * Get the render mode from environment variables.
 * - "remote": use remote API (default, backwards-compatible)
 * - "local":  use local Recharts renderer; falls back to remote for unsupported chart types
 * - "hybrid": try local Recharts first, fall back to remote
 */
export function getRenderMode(): RenderMode {
  const v = (process.env.RENDER_MODE || "remote").toLowerCase();
  if (v === "local" || v === "hybrid") return v as RenderMode;
  return "remote";
}
