import { AppButton } from "../../Primitives/inputs";
import { OpsModal, OpsText } from "../internal";
import type { SuperDataGridLabels } from "../types";
import styles from "../styles/export-scope.module.css";

interface SuperDataGridExportScopeDialogProps {
  labels: SuperDataGridLabels["exportDialog"];
  open: boolean;
  formatLabel: string;
  canExportAllData: boolean;
  onClose: () => void;
  onCurrentView: () => void;
  onAllData: () => void;
}

export default function SuperDataGridExportScopeDialog({
  labels,
  open,
  formatLabel,
  canExportAllData,
  onClose,
  onCurrentView,
  onAllData,
}: Readonly<SuperDataGridExportScopeDialogProps>) {
  return (
    <OpsModal
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      title={labels.titleTemplate.replace("{format}", formatLabel)}
      closeButtonLabel={labels.closeButtonLabel}
      classNames={{ content: styles.content, actions: styles.actions }}
      actions={(
        <AppButton
          data-test-id="cancel-grid-export"
          onClick={onClose}
          variant="outlined"
          color="inherit"
        >
          {labels.cancel}
        </AppButton>
      )}
    >
      <OpsText kind="body" component="p" className={styles.description}>
        {labels.description}
      </OpsText>
      <AppButton
        variant="outlined"
        className={styles.scopeButton}
        onClick={onCurrentView}
      >
        <span className={styles.scopeButtonContent}>
          <strong>{labels.currentView}</strong>
          <span>{labels.currentViewDescription}</span>
        </span>
      </AppButton>
      <AppButton
        variant="contained"
        color="success"
        className={styles.scopeButton}
        disabled={!canExportAllData}
        onClick={onAllData}
      >
        <span className={styles.scopeButtonContent}>
          <strong>{labels.allMatching}</strong>
          <span>{labels.allMatchingDescription}</span>
        </span>
      </AppButton>
      {!canExportAllData && (
        <OpsText kind="secondary" component="p" className={styles.helperText}>
          {labels.getAllDataHint}
        </OpsText>
      )}
    </OpsModal>
  );
}
