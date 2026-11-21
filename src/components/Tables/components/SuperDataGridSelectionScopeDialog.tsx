import { Alert, CircularProgress } from "@mui/material";
import { AppButton } from "../../Primitives/inputs";
import { OpsModal, OpsText } from "../internal";
import type { SuperDataGridLabels } from "../types";
import styles from "../styles/selection-scope.module.css";

interface SuperDataGridSelectionScopeDialogProps {
  labels: SuperDataGridLabels["selectionDialog"];
  open: boolean;
  itemLabel: string;
  currentPageCount: number;
  totalCount: number;
  canSelectAll: boolean;
  selectingAll: boolean;
  error: string | null;
  onClose: () => void;
  onSelectCurrentPage: () => void;
  onSelectAll: () => void;
}

export default function SuperDataGridSelectionScopeDialog({
  labels,
  open,
  itemLabel,
  currentPageCount,
  totalCount,
  canSelectAll,
  selectingAll,
  error,
  onClose,
  onSelectCurrentPage,
  onSelectAll,
}: Readonly<SuperDataGridSelectionScopeDialogProps>) {
  return (
    <OpsModal
      open={open}
      onClose={() => { if (!selectingAll) onClose(); }}
      maxWidth="sm"
      fullWidth
      title={labels.titleTemplate.replace("{item}", itemLabel)}
      closeButtonLabel={labels.closeButtonLabel}
      disableCloseButton={selectingAll}
      classNames={{ content: styles.content, actions: styles.actions }}
      actions={(
        <>
          <AppButton
            data-test-id="cancel-row-selection"
            onClick={onClose}
            disabled={selectingAll}
            variant="outlined"
            color="inherit"
          >
            {labels.cancel}
          </AppButton>
          <AppButton
            data-test-id="select-current-page"
            onClick={onSelectCurrentPage}
            disabled={selectingAll}
            variant="outlined"
            color="inherit"
          >
            {labels.currentPage}
          </AppButton>
          <AppButton
            data-test-id="select-all-matching"
            variant="contained"
            color="success"
            onClick={onSelectAll}
            disabled={!canSelectAll || selectingAll}
            startIcon={selectingAll ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {selectingAll ? labels.selecting : labels.selectAll}
          </AppButton>
        </>
      )}
    >
      <OpsText kind="body" component="p" className={styles.description}>
        {labels.descriptionTemplate
          .replace("{currentPageCount}", String(currentPageCount))
          .replace("{item}", itemLabel)
          .replace("{totalCount}", String(totalCount))}
      </OpsText>
      {error && <Alert severity="error">{error}</Alert>}
      {!canSelectAll && (
        <OpsText kind="secondary" component="p" className={styles.helperText}>
          {labels.getAllRowsHint}
        </OpsText>
      )}
    </OpsModal>
  );
}
