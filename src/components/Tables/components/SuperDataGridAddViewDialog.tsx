import { useEffect, useRef, useState } from "react";
import { OpsModal } from "../internal";
import { AppButton, TextFieldInput } from "../../Primitives/inputs";
import { Controller, useForm } from "react-hook-form";
import type { SuperDataGridFilterModel, SuperDataGridLabels, SuperDataGridView } from "../types";
import type { SuperDataGridFilterField } from "../utils/filterFields";
import SuperDataGridViewFilterBuilder from "./SuperDataGridViewFilterBuilder";
import type { SuperDataGridPolyFilterFormHandle } from "./SuperDataGridPolyFilterForm";
import styles from "../styles/add-view.module.css";

interface SuperDataGridAddViewDialogProps {
  labels: SuperDataGridLabels["addViewDialog"];
  builderLabels: SuperDataGridLabels["filterBuilder"];
  open: boolean;
  columns: SuperDataGridFilterField[];
  initialView: SuperDataGridView | null;
  onClose: () => void;
  onSave: (name: string, notes: string, filterModel: SuperDataGridFilterModel) => void;
}

interface ViewFormValues {
  name: string;
  notes: string;
}

const EMPTY_FILTER_MODEL: SuperDataGridFilterModel = { items: [] };

function createDefaultViewFormValues(): ViewFormValues {
  return { name: "", notes: "" };
}

export default function SuperDataGridAddViewDialog({
  labels,
  builderLabels,
  open,
  columns,
  initialView,
  onClose,
  onSave,
}: Readonly<SuperDataGridAddViewDialogProps>) {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>(
    EMPTY_FILTER_MODEL,
  );
  const filterFormRef = useRef<SuperDataGridPolyFilterFormHandle>(null);
  const { control, handleSubmit, reset, watch } = useForm<ViewFormValues>({
    defaultValues: createDefaultViewFormValues(),
  });
  const name = watch("name");

  useEffect(() => {
    if (!open) return;
    reset({
      name: initialView?.name ?? "",
      notes: initialView?.notes ?? "",
    });
    setFilterModel(initialView?.filterModel ?? EMPTY_FILTER_MODEL);
  }, [initialView, open, reset]);

  const saveView = handleSubmit((values) => {
    const trimmedName = values.name.trim();
    if (!trimmedName) return;
    onSave(trimmedName, values.notes.trim(), filterFormRef.current?.getModel() ?? filterModel);
  });

  const isEditing = initialView != null;

  return (
    <OpsModal
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      title={isEditing ? labels.editTitle : labels.addTitle}
      subtitle={labels.subtitle}
      closeButtonLabel={labels.closeButtonLabel}
      classNames={{ content: styles.dialogContent, actions: styles.actions }}
      actions={(
        <>
          <AppButton
            data-test-id="save-saved-view"
            type="submit"
            form="super-data-grid-saved-view-form"
            variant="contained"
            color="success"
            disabled={name.trim().length === 0}
          >
            {isEditing ? labels.saveChanges : labels.save}
          </AppButton>
        </>
      )}
    >
      <form
        id="super-data-grid-saved-view-form"
        className={styles.form}
        onSubmit={saveView}
      >
          <div className={styles.content}>
            <div className={styles.viewFields}>
              <Controller
                control={control}
                name="name"
                render={({ field, fieldState }) => (
                  <TextFieldInput
                    {...field}
                    fullWidth
                    required
                    label={labels.nameLabel}
                    placeholder={labels.namePlaceholder}
                    inputProps={{ maxLength: 150 }}
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                    data-testid="saved-view-name"
                  />
                )}
              />
              <Controller
                control={control}
                name="notes"
                render={({ field }) => (
                  <TextFieldInput
                    {...field}
                    fullWidth
                    label={labels.notesLabel}
                    placeholder={labels.notesPlaceholder}
                    multiline
                    minRows={3}
                    inputProps={{ maxLength: 1000 }}
                    data-testid="saved-view-notes"
                  />
                )}
              />
            </div>
            {open && (
              <SuperDataGridViewFilterBuilder
                ref={filterFormRef}
                columns={columns}
                labels={builderLabels}
                title={labels.filterTitle}
                addConditionLabel={labels.addCondition}
                emptyConditionsLabel={labels.emptyConditions}
                initialModel={initialView?.filterModel ?? EMPTY_FILTER_MODEL}
                onChange={setFilterModel}
              />
            )}
          </div>
      </form>
    </OpsModal>
  );
}
