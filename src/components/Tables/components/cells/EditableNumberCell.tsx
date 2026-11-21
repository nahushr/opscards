import { useEffect, useState, type ChangeEvent } from "react";
import type { SuperDataGridEditableNumberOptions } from "../../types";
import { TextFieldInput } from "../../../Primitives/inputs";
import styles from "../../styles/predefined-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface EditableNumberCellProps {
  value: unknown;
  row: Readonly<Record<string, unknown>>;
  options?: SuperDataGridEditableNumberOptions;
}

export default function EditableNumberCell({
  value,
  row,
  options = {},
}: Readonly<EditableNumberCellProps>) {
  const cellLabels = useSuperDataGridLabels().cells;
  const emptyValue = cellLabels.emptyValue;
  const isEmpty = value == null || value === "";
  const minimum = options.min ?? 1;
  const [draft, setDraft] = useState(isEmpty ? "" : String(value));

  useEffect(() => {
    setDraft(isEmpty ? "" : String(value));
  }, [isEmpty, value]);

  if (options.readOnly) {
    return (
      <span className={styles.readOnlyNumberValue}>
        {isEmpty ? emptyValue : String(value)}
      </span>
    );
  }

  if (isEmpty && !options.showWhenEmpty) return <span className={styles.emptyValue}>{emptyValue}</span>;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value);
  };
  const commit = () => {
    const numeric = Number.parseInt(draft, 10);
    const normalized = Number.isFinite(numeric) ? Math.max(minimum, numeric) : minimum;
    setDraft(String(normalized));
    options.onChange?.(normalized, row);
  };

  return (
    <TextFieldInput
      fullWidth={false}
      type="number"
      formatNumber={false}
      className={styles.editableNumberField}
      inputProps={{
        "aria-label": cellLabels.quantityAriaLabel,
        className: styles.editableNumberInput,
        min: minimum,
        onClick: (event) => event.stopPropagation(),
        onKeyDown: (event) => event.stopPropagation(),
        placeholder: options.placeholder ?? String(minimum),
      }}
      onBlur={commit}
      onChange={handleChange}
      value={draft}
    />
  );
}
