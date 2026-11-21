import { useMemo } from "react";
import type { SuperDataGridFilterModel, SuperDataGridLabels } from "../types";
import type { SuperDataGridFilterField } from "../utils/filterFields";
import SuperDataGridPolyFilterForm from "./SuperDataGridPolyFilterForm";

interface SuperDataGridViewFilterBuilderProps {
  labels: SuperDataGridLabels["filterBuilder"];
  title: string;
  addConditionLabel: string;
  emptyConditionsLabel: string;
  columns: SuperDataGridFilterField[];
  initialModel: SuperDataGridFilterModel;
  onChange: (model: SuperDataGridFilterModel) => void;
}

export default function SuperDataGridViewFilterBuilder({
  labels,
  title,
  addConditionLabel,
  emptyConditionsLabel,
  columns,
  initialModel,
  onChange,
}: Readonly<SuperDataGridViewFilterBuilderProps>) {
  const filterableColumns = useMemo(
    () => columns.filter((column) => column.filterable !== false),
    [columns],
  );

  return (
    <SuperDataGridPolyFilterForm
      columns={filterableColumns}
      labels={labels}
      initialModel={initialModel}
      onChange={onChange}
      title={title}
      addButtonLabel={addConditionLabel}
      emptyMessage={emptyConditionsLabel}
    />
  );
}
