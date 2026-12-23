import { GridChip } from "./GridChip";
import { OpsText } from "../Primitives/typography";

export interface GridActivityCellProps {
  /** Action identifier (e.g. `USER_AUTHENTICATION`). */
  action?: string | null;
  /** Human-readable activity description. */
  description?: string | null;
  /** Log level (`INFO`, `WARN`, `ERROR`, `SUCCESS`, etc.). */
  level?: string | null;
  /** Optional explicit color override for the level chip. */
  levelColor?: string;
  testId?: string;
}

const resolveLevelTone = (level: string): "green" | "amber" | "rose" | "blue" | "neutral" => {
  const norm = level.toLowerCase();
  if (norm.includes("error") || norm.includes("fail") || norm.includes("crit")) return "rose";
  if (norm.includes("warn")) return "amber";
  if (norm.includes("success") || norm.includes("ok")) return "green";
  if (norm.includes("info") || norm.includes("debug")) return "blue";
  return "neutral";
};

/** Reusable audit activity cell displaying action title, severity level chip, and description. */
export function GridActivityCell({
  action,
  description,
  level,
  levelColor,
  testId = "grid-activity-cell",
}: Readonly<GridActivityCellProps>): JSX.Element {
  const resolvedAction = String(action ?? "").trim();
  const resolvedDescription = String(description ?? "").trim();
  const resolvedLevel = String(level ?? "").trim().toUpperCase();

  return (
    <div
      data-testid={testId}
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 4,
        padding: "8px 0",
        width: "100%",
        minWidth: 0,
      }}
    >
      {(resolvedAction || resolvedLevel) && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {resolvedAction && (
            <OpsText
              kind="inherit"
              component="span"
              sx={{ color: "#173e2c", fontSize: "0.9rem", fontWeight: 700, lineHeight: 1.3 }}
            >
              {resolvedAction}
            </OpsText>
          )}
          {resolvedLevel && (
            <GridChip
              label={resolvedLevel}
              color={levelColor}
              tone={levelColor ? undefined : resolveLevelTone(resolvedLevel)}
              variant="soft"
              size="small"
              testId={`${testId}-level`}
            />
          )}
        </div>
      )}
      {resolvedDescription && (
        <OpsText
          kind="body"
          component="p"
          sx={{ margin: 0, color: "#4f645b", fontSize: 12.5, lineHeight: 1.45 }}
        >
          {resolvedDescription}
        </OpsText>
      )}
    </div>
  );
}

export default GridActivityCell;
