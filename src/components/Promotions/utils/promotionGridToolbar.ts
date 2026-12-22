import type { SuperDataGridToolbarFeature } from "../../Tables/types";

export const PROMOTION_GRID_TOOLBAR_FEATURES = [
  "filter",
  "density",
  "columns",
  "export",
  "views",
] as const satisfies readonly SuperDataGridToolbarFeature[];

/** Size embedded promotion grids to their rows until they reach a scrollable cap. */
export function getPromotionGridHeight(
  rowCount: number,
  estimatedRowHeight = 112,
): number {
  const chromeHeight = 164;
  const minimumHeight = 840;
  const maximumHeight = 1120;
  return Math.min(
    maximumHeight,
    Math.max(minimumHeight, chromeHeight + Math.max(0, rowCount) * estimatedRowHeight),
  );
}
