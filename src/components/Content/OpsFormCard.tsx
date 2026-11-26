import { memo, useMemo, type ReactNode } from "react";
import { useFormState, type Control, type FieldValues, type Path, type UseFormSetValue, type UseFormTrigger } from "react-hook-form";
import { PolyForm, type FormCardConfig, type PolyFormProps } from "@simplishelf/polyform";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/opsFormCard.module.scss";

export interface OpsFormCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  testId?: string;
}

/** OpsCards-owned card frame for PolyForm-backed entity editors. */
export function OpsFormCard({ title, subtitle, icon, children, testId }: Readonly<OpsFormCardProps>): JSX.Element {
  return (
    <section className={styles.card} data-test-id={testId}>
      <header className={styles.header}>
        <OpsText kind="heading" component="h3">{icon}{title}</OpsText>
        {subtitle && <OpsText kind="secondary" component="p">{subtitle}</OpsText>}
      </header>
      {children}
    </section>
  );
}

export interface IsolatedPolyFormCardProps<T extends FieldValues> {
  cardId?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  sections: FormCardConfig<T>["sections"];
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
    () => [{ id: cardId, appearance: "embedded", sections: sections.map((section) => ({ ...section, title: undefined })) }],
    [cardId, sections],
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
