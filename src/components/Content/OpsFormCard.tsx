import { memo, useMemo, type ReactNode } from "react";
import { useFormState, type Control, type FieldValues, type Path, type UseFormSetValue, type UseFormTrigger } from "react-hook-form";
import {
  PolyForm,
  type CustomFormItemConfig,
  type FieldConfig,
  type FormCardConfig,
  type PolyFormProps,
  type SectionConfig,
} from "@simplishelf/polyform";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/opsFormCard.module.scss";

export interface OpsFormCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  headerAction?: ReactNode;
  children: ReactNode;
  testId?: string;
}

/** Form schemas authored by OpsCards and bound to its existing React Hook Form instance. */
export type OpsFormFieldConfig<T extends FieldValues> = Omit<FieldConfig<T>, "value" | "onChange"> &
  Partial<Pick<FieldConfig<T>, "value" | "onChange">>;

export type OpsFormSectionConfig<T extends FieldValues> = Omit<SectionConfig<T>, "fields"> & {
  fields: Array<OpsFormFieldConfig<T> | CustomFormItemConfig<T>>;
};

export type OpsFormCardConfig<T extends FieldValues> = Omit<FormCardConfig<T>, "sections"> & {
  sections: OpsFormSectionConfig<T>[];
};

/** OpsCards-owned card frame for PolyForm-backed entity editors. */
export function OpsFormCard({ title, subtitle, icon, headerAction, children, testId }: Readonly<OpsFormCardProps>): JSX.Element {
  const hasHeader = Boolean(title || subtitle || icon || headerAction);
  return (
    <section className={styles.card} data-test-id={testId} data-testid={testId}>
      {hasHeader && (
        <header
          className={styles.header}
          style={
            headerAction
              ? { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }
              : undefined
          }
        >
          <div style={{ minWidth: 0 }}>
            {(title || icon) && <OpsText kind="heading" component="h3">{icon}{title}</OpsText>}
            {subtitle && <OpsText kind="secondary" component="p">{subtitle}</OpsText>}
          </div>
          {headerAction && <div style={{ flexShrink: 0 }}>{headerAction}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export interface IsolatedPolyFormCardProps<T extends FieldValues> {
  cardId?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  sections: OpsFormSectionConfig<T>[];
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  trigger?: UseFormTrigger<T>;
  disabled?: boolean;
  testId?: string;
}

function IsolatedPolyFormCardInner<T extends FieldValues>({
  cardId,
  title,
  subtitle,
  icon,
  sections,
  control,
  setValue,
  trigger,
  disabled,
  testId,
}: Readonly<IsolatedPolyFormCardProps<T>>): JSX.Element {
  const fieldNames = useMemo(() => {
    const names: Path<T>[] = [];
    for (const section of sections) {
      for (const field of section.fields) {
        if ("name" in field && typeof field.name === "string" && field.name) {
          names.push(field.name as unknown as Path<T>);
        }
        if ("currencyFieldName" in field && typeof field.currencyFieldName === "string" && field.currencyFieldName) {
          names.push(field.currencyFieldName as unknown as Path<T>);
        }
      }
    }
    return names.length > 0 ? names : (["__ops_no_fields__"] as Path<T>[]);
  }, [sections]);

  const { errors } = useFormState({ control, name: fieldNames });

  const polyCards = useMemo<Array<FormCardConfig<T>>>(
    () => [{
      id: cardId,
      appearance: "embedded",
      sections: sections.map((section) => ({
        ...section,
        title: undefined,
        fields: section.fields.map((field) => {
          if (!("name" in field)) return field;
          const fieldConfig = field as typeof field & {
            dataTestId?: string;
            labelTestId?: string;
            inputTestId?: string;
          };
          const fieldPath = field.name.replaceAll(".", "-").replaceAll("{index}", "0");
          const fieldTestId = fieldConfig.dataTestId ?? `${testId ?? cardId ?? "ops-form"}-${fieldPath}`;
          const labelTestId = fieldConfig.labelTestId ?? `${fieldTestId}-label`;
          const inputTestId = fieldConfig.inputTestId ?? `${fieldTestId}-input`;
          const priorModifyFieldProps = field.modifyFieldProps;

          const fieldWithoutValue = { ...field };
          delete (fieldWithoutValue as { value?: unknown }).value;
          return {
            ...fieldWithoutValue,
            stateBinding: "react-hook-form" as const,
            modifyFieldProps: (original) => {
              const base = priorModifyFieldProps?.(original) ?? original;
              const extended = base as typeof base & {
                inputProps?: Record<string, unknown>;
                InputLabelProps?: Record<string, unknown>;
                "data-testid"?: string;
                "data-test-id"?: string;
              };
              return Object.assign({}, extended, {
                "data-testid": fieldTestId,
                "data-test-id": fieldTestId,
                inputProps: {
                  ...extended.inputProps,
                  "data-testid": inputTestId,
                  "data-test-id": inputTestId,
                },
                InputLabelProps: {
                  ...extended.InputLabelProps,
                  "data-testid": labelTestId,
                  "data-test-id": labelTestId,
                },
              }) as typeof original;
            },
          };
        }),
      })),
    }],
    [cardId, sections, testId],
  );

  return (
    <OpsFormCard title={title} subtitle={subtitle} icon={icon} testId={testId}>
      <PolyForm<T>
        cards={polyCards}
        control={control as unknown as PolyFormProps<T>["control"]}
        errors={errors as unknown as PolyFormProps<T>["errors"]}
        setValue={setValue as unknown as PolyFormProps<T>["setValue"]}
        trigger={trigger as unknown as PolyFormProps<T>["trigger"]}
        disabled={disabled}
      />
    </OpsFormCard>
  );
}

/** Memoized OpsFormCard + PolyForm wrapper that subscribes only to errors for fields within this card. */
export const IsolatedPolyFormCard = memo(IsolatedPolyFormCardInner) as typeof IsolatedPolyFormCardInner;

export default OpsFormCard;
