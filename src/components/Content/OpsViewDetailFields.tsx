import type { OpsViewDetailField } from "../../models/common";
import { resolveOpsIcon } from "../../utils/iconResolver";
import styles from "../../styles/viewProductDetails.module.scss";

export interface OpsViewDetailFieldsProps {
  fields: readonly OpsViewDetailField[];
  className?: string;
  testId?: string;
}

/** Renders caller-supplied title/value pairs without adding a card surface. */
export function OpsViewDetailFields({
  fields,
  className,
  testId = "ops-view-detail-fields",
}: Readonly<OpsViewDetailFieldsProps>): JSX.Element | null {
  if (fields.length === 0) return null;

  return (
    <dl
      className={[styles.fields, className].filter(Boolean).join(" ")}
      data-testid={testId}
      data-test-id={testId}
    >
      {fields.map((field, index) => {
        const key = field.id ?? index;
        const icon = resolveOpsIcon(field.icon);
        return (
          <div
            className={styles.field}
            key={key}
            data-testid={`${testId}-field-${key}`}
            data-test-id={`${testId}-field-${key}`}
          >
            <dt><span className={styles.fieldLabel}>
              {icon != null && (
                <span className={styles.fieldLabelIcon} aria-hidden="true">{icon}</span>
              )}
              <span>{field.title}</span>
            </span></dt>
            <dd>{field.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export default OpsViewDetailFields;
