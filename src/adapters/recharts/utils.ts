const DEFAULT_PALETTE = [
  "#1783FF",
  "#00C9C9",
  "#F0884D",
  "#D580FF",
  "#7863FF",
  "#60C42D",
  "#BD8F24",
  "#FF80CA",
];

export function buildColors(palette?: string[]): string[] {
  return palette && palette.length > 0 ? palette : DEFAULT_PALETTE;
}

export function buildCommonDimensions(
  width?: number,
  height?: number,
): { width: number; height: number } {
  return { width: width ?? 600, height: height ?? 400 };
}
