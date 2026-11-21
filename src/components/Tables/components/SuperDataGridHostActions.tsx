import { useState, type ReactNode } from "react";
import PlaylistAddCheckIcon from "@mui/icons-material/PlaylistAddCheck";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import { AppButton, type AppButtonProps } from "../../Primitives/inputs";
import { AppMenu } from "../../Primitives/navigation";
import styles from "../styles/grid-actions.module.css";
import type { SuperDataGridLabels } from "../types";

export interface SuperDataGridHostActionsClasses {
  root?: string;
  customActions?: string;
  bulkActions?: string;
  bulkButton?: string;
}

export interface SuperDataGridHostActionsProps {
  labels: SuperDataGridLabels["hostActions"];
  customActions?: ReactNode;
  bulkItems?: ReactNode;
  bulkTestId?: string;
  bulkColor?: AppButtonProps["color"];
  bulkActiveVariant?: AppButtonProps["variant"];
  bulkActiveColor?: AppButtonProps["color"];
  bulkLabel?: string;
  selectionCount?: number;
  className?: string;
  classes?: SuperDataGridHostActionsClasses;
}

/** Package-owned layout and styling for application-provided grid actions. */
export default function SuperDataGridHostActions({
  labels,
  customActions,
  bulkItems,
  bulkTestId = "grid-toolbar",
  bulkColor = "primary",
  bulkActiveVariant = "contained",
  bulkActiveColor,
  bulkLabel,
  selectionCount = 0,
  className,
  classes = {},
}: Readonly<SuperDataGridHostActionsProps>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (customActions == null && bulkItems == null) return null;

  return (
    <Box className={`${styles.hostActions} ${classes.root ?? ""} ${className ?? ""}`.trim()}>
      <Box className={`${styles.hostActionGroup} ${classes.customActions ?? ""}`.trim()}>
        {customActions}
      </Box>
      {bulkItems != null && (
        <Box className={`${styles.hostBulkActions} ${classes.bulkActions ?? ""}`.trim()}>
          <Tooltip
            title={selectionCount > 0
              ? labels.selectedTemplate.replace("{count}", String(selectionCount))
              : labels.selectionHint}
          >
            <span>
              <Badge badgeContent={selectionCount} color="secondary">
                <AppButton
                  size="small"
                  variant={selectionCount > 0 ? bulkActiveVariant : "outlined"}
                  color={selectionCount > 0 ? bulkActiveColor ?? bulkColor : bulkColor}
                  startIcon={<PlaylistAddCheckIcon />}
                  disabled={selectionCount === 0}
                  onClick={(event) => setAnchor(event.currentTarget)}
                  data-test-id={`${bulkTestId}-bulk-actions-button`}
                  className={`${styles.bulkActionButton} ${classes.bulkButton ?? ""}`.trim()}
                >
                  {bulkLabel ?? labels.bulkActions}
                </AppButton>
              </Badge>
            </span>
          </Tooltip>
      <AppMenu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
            onClick={() => setAnchor(null)}
            data-test-id={`${bulkTestId}-bulk-actions-menu`}
          >
            {bulkItems}
      </AppMenu>
        </Box>
      )}
    </Box>
  );
}
