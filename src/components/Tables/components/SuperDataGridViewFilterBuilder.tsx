import { forwardRef, useMemo } from "react";
import type { SuperDataGridFilterModel, SuperDataGridLabels } from "../types";
import type { SuperDataGridFilterField } from "../utils/filterFields";
import SuperDataGridPolyFilterForm, { type SuperDataGridPolyFilterFormHandle } from "./SuperDataGridPolyFilterForm";

interface SuperDataGridViewFilterBuilderProps {
  labels: SuperDataGridLabels["filterBuilder"];
  title: string;
  addConditionLabel: string;
  emptyConditionsLabel: string;
  columns: SuperDataGridFilterField[];
  initialModel: SuperDataGridFilterModel;
  onChange: (model: SuperDataGridFilterModel) => void;
}

const SuperDataGridViewFilterBuilder = forwardRef<SuperDataGridPolyFilterFormHandle, SuperDataGridViewFilterBuilderProps>(function SuperDataGridViewFilterBuilder({
  labels,
  title,
  addConditionLabel,
  emptyConditionsLabel,
  columns,
  initialModel,
  onChange,
}: Readonly<SuperDataGridViewFilterBuilderProps>, ref) {
  const filterableColumns = useMemo(
    () => columns.filter((column) => column.filterable !== false),
    [columns],
  );

  return (
    <SuperDataGridPolyFilterForm
      ref={ref}
      columns={filterableColumns}
      labels={labels}
      initialModel={initialModel}
      onChange={onChange}
      title={title}
      addButtonLabel={addConditionLabel}
      emptyMessage={emptyConditionsLabel}
    />
  );
});

export default SuperDataGridViewFilterBuilder;
