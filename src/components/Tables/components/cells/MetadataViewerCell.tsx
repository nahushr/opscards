import { useState } from "react";
import DataObjectIcon from "@mui/icons-material/DataObject";
import { AppButton, AppIconButton } from "../../../Primitives/inputs";
import {
  AppBox,
  AppTooltip,
  OpsModal,
  OpsText,
} from "../../internal";
import TableAsJson from "../TableAsJson";
import styles from "../../styles/resource-cells.module.css";
import type { TableAsJsonLabels } from "../../../Grid/TableAsJson";

export interface MetadataViewerCellLabels {
  emptyValue: string;
  viewMetadata: string;
  jsonButton: string;
  dialogTitle: string;
  dialogClose: string;
  fieldTreeTitle: string;
  jsonTree: TableAsJsonLabels;
}

export interface MetadataViewerCellProps {
  labels: MetadataViewerCellLabels;
  rawMetadata?: string | null;
  compact?: boolean;
  testId?: string;
}

/**
 * Grid cell button/icon that opens raw JSON metadata in an interactive Tree/Table viewer.
 */
export function MetadataViewerCell({
  labels,
  rawMetadata,
  compact = false,
  testId = "prospect-metadata",
}: Readonly<MetadataViewerCellProps>): JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false);

  if (!rawMetadata?.trim()) {
    return (
      <OpsText kind="body" component="span">
        {labels.emptyValue}
      </OpsText>
    );
  }

  let parsed: unknown = rawMetadata;
  try {
    parsed = JSON.parse(rawMetadata);
  } catch {
    // Non-JSON fallback
  }

  return (
    <AppBox className={compact ? styles.metadataAction : styles.cellCenter}>
      {compact ? (
        <AppTooltip title={labels.viewMetadata} arrow>
          <AppIconButton
            data-test-id={testId}
            size="small"
            aria-label={labels.viewMetadata}
            aria-haspopup="dialog"
            aria-expanded={dialogOpen}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setDialogOpen(true);
            }}
            className={styles.metadataIconButton}
          >
            <DataObjectIcon fontSize="small" />
          </AppIconButton>
        </AppTooltip>
      ) : (
        <AppButton
          data-test-id={testId}
          size="small"
          variant="outlined"
          startIcon={<DataObjectIcon fontSize="small" />}
          aria-label={labels.viewMetadata}
          aria-haspopup="dialog"
          aria-expanded={dialogOpen}
          onMouseDown={(e) => e.stopPropagation()}
          title={labels.viewMetadata}
          onClick={(e) => {
            e.stopPropagation();
            setDialogOpen(true);
          }}
          className={styles.metadataButton}
        >
          {labels.jsonButton}
        </AppButton>
      )}

      <OpsModal
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
        onClick={(e) => e.stopPropagation()}
        title={labels.dialogTitle}
        closeButtonLabel={labels.dialogClose}
        closeButtonTestId={`${testId}-dialog-close`}
        classNames={{ content: styles.metadataContent }}
      >
        <TableAsJson data={parsed} title={labels.fieldTreeTitle} labels={labels.jsonTree} showCopyButton />
      </OpsModal>
    </AppBox>
  );
}

export default MetadataViewerCell;
