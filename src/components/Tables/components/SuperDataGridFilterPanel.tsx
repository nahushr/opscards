import { useCallback, useEffect, useRef, useState } from "react";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import { Box } from "@mui/material";
import { OpsModal } from "../internal";
import { AppButton } from "../../Primitives/inputs";
import {
  GridLogicOperator,
} from "@mui/x-data-grid";
import { DEFAULT_SUPER_DATA_GRID_LABELS } from "../defaultGridLabels";
import type { SuperDataGridFilterModel, SuperDataGridLabels } from "../types";
import type { SuperDataGridFilterField } from "../utils/filterFields";
import SuperDataGridPolyFilterForm, { type SuperDataGridPolyFilterFormHandle } from "./SuperDataGridPolyFilterForm";
import styles from "../styles/filter-panel.module.css";

interface FilterPanelProps {
  labels: SuperDataGridLabels["filterPanel"];
  builderLabels: SuperDataGridLabels["filterBuilder"];
  open: boolean;
  columns: SuperDataGridFilterField[];
  filterModel: SuperDataGridFilterModel;
  onClose: () => void;
  onApply: (model: SuperDataGridFilterModel) => void;
}

const EMPTY_FILTER_MODEL: SuperDataGridFilterModel = {
  items: [],
  logicOperator: GridLogicOperator.And,
};

export default function SuperDataGridFilterPanel({
  labels,
  builderLabels,
  open,
  columns,
  filterModel,
  onClose,
  onApply,
}: Readonly<FilterPanelProps>) {
  const [draftModel, setDraftModel] = useState<SuperDataGridFilterModel>(filterModel);
  const [resetModel, setResetModel] = useState<SuperDataGridFilterModel>(filterModel);
  const [resetKey, setResetKey] = useState(0);
  const formRef = useRef<SuperDataGridPolyFilterFormHandle>(null);
  const applyLabel = labels.apply?.trim() || DEFAULT_SUPER_DATA_GRID_LABELS.filterPanel.apply;

  useEffect(() => {
    if (!open) return;
    setDraftModel(filterModel);
    setResetModel(filterModel);
    setResetKey((revision) => revision + 1);
  }, [filterModel, open]);

  const handleDraftChange = useCallback((model: SuperDataGridFilterModel) => {
    setDraftModel(model);
  }, []);

  const clearFilters = () => {
    setDraftModel(EMPTY_FILTER_MODEL);
    setResetModel(EMPTY_FILTER_MODEL);
    setResetKey((revision) => revision + 1);
    onApply(EMPTY_FILTER_MODEL);
  };

  const applyFilters = () => {
    onApply(formRef.current?.getModel() ?? draftModel);
    onClose();
  };

  return (
    <OpsModal
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      title={labels.title}
      subtitle={labels.subtitle}
      closeButtonLabel={labels.closeButtonLabel}
      classNames={{ content: styles.dialogContent, actions: styles.actions }}
      actions={(
        <>
          <AppButton
            data-test-id="clear-grid-filters"
            onClick={clearFilters}
            variant="outlined"
            color="error"
          >
            {labels.removeAll}
          </AppButton>
          <Box className={styles.actionsSpacer} />
          <AppButton
            data-test-id="cancel-grid-filters"
            onClick={onClose}
            variant="outlined"
            color="inherit"
          >
            {labels.cancel}
          </AppButton>
          <AppButton
            data-test-id="apply-grid-filters"
            onClick={applyFilters}
            variant="contained"
            color="success"
            startIcon={<CheckOutlinedIcon fontSize="small" />}
          >
            {applyLabel}
          </AppButton>
        </>
      )}
    >
      <div>
        <SuperDataGridPolyFilterForm
          ref={formRef}
          columns={columns}
          labels={builderLabels}
          initialModel={resetModel}
          resetKey={resetKey}
          onChange={handleDraftChange}
          addButtonLabel={labels.addFilter}
          startWithBlankCondition
        />
      </div>
    </OpsModal>
  );
}
