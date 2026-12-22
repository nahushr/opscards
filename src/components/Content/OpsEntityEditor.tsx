import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import AddIcon from "@mui/icons-material/Add";
import { get, useForm, type DefaultValues, type FieldValues, type Path, type UseFormReturn, type UseFormSetError } from "react-hook-form";
import { type FormCardConfig } from "@simplishelf/polyform";
import { PolyFormActionButton, PolyFormFillTestDataButton } from "./PolyFormCards";
import { IsolatedPolyFormCard } from "./OpsFormCard";
import { toast } from "../Toast";
import styles from "../../styles/opsEntityEditor.module.scss";

export interface OpsEntityEditorCard<T extends FieldValues> {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  sections: FormCardConfig<T>["sections"];
  /** Optional custom master card content rendered instead of PolyForm fields. */
  render?: () => ReactNode;
}

export interface OpsEntityEditorProps<T extends FieldValues> {
  mode: "add" | "edit";
  initialValues: T;
  cards: (form: UseFormReturn<T, any, T>, formDisabled: boolean) => OpsEntityEditorCard<T>[];
  onSubmit?: (values: T) => void | Promise<void>;
  onCancel?: () => void;
  validate?: (values: T, setError: UseFormSetError<T>) => boolean;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  /** Data to place into the form when the user selects Fill test data. */
  testData?: Partial<T>;
  /** Optional callback triggered when Fill test data is clicked (for non-PolyForm state like grid selections). */
  onFillTestData?: () => void;
  /** Receives the full form payload on user interactions (`submit`, `fill-test-data`, `field-change`, `click`). */
  successMessage?: string;
  testId: string;
}

function mergeFormValues<T>(base: T, override: Partial<T>): T {
  if (!base || typeof base !== "object" || Array.isArray(base)) return (override as T) ?? base;
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  Object.entries(override as Record<string, unknown>).forEach(([key, value]) => {
    const current = result[key];
    result[key] = current && value && typeof current === "object" && typeof value === "object" &&
      !Array.isArray(current) && !Array.isArray(value)
      ? mergeFormValues(current, value as Partial<typeof current>)
      : value;
  });
  return result as T;
}

export interface RequiredField<T extends FieldValues> {
  name: Path<T>;
  label: string;
}

/** Shared required-field validation for the standalone AddEdit components. */
export function validateRequiredFields<T extends FieldValues>(
  values: T,
  requiredFields: readonly RequiredField<T>[],
  setError: UseFormSetError<T>,
): boolean {
  let valid = true;
  requiredFields.forEach(({ name, label }) => {
    const value = get(values, name);
    if (value == null || (typeof value === "string" && !value.trim())) {
      setError(name, { type: "required", message: `${label} is required.` });
      valid = false;
    }
  });
  return valid;
}

/** Shared OpsCards card layout with embedded PolyForm fields and top-right actions. */
export function OpsEntityEditor<T extends FieldValues>({
  mode,
  initialValues,
  cards,
  onSubmit,
  validate,
  disabled = false,
  submitLabel,
  testData,
  onFillTestData,
  successMessage,
  testId,
}: Readonly<OpsEntityEditorProps<T>>): JSX.Element {
  const [submitting, setSubmitting] = useState(false);
  const [fillingTestData, setFillingTestData] = useState(false);
  const form = useForm<T, any, T>({ defaultValues: initialValues as DefaultValues<T> });
  const { clearErrors, getValues, reset, setError, watch } = form;

  const emitCustomConsole = (_values: T, _action: "fill-test-data" | "submit" | "field-change" | "click" = "submit"): void => {
  };

  useEffect(() => {
    const subscription = watch((values, info) => {
      if (info.name) emitCustomConsole({ ...(values as T) }, "field-change");
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const fillTestData = (): void => {
    const values = mergeFormValues(initialValues, testData ?? {});
    reset(values as DefaultValues<T>);
    clearErrors();
    onFillTestData?.();
    emitCustomConsole(values, "fill-test-data");
  };

  useEffect(() => reset(initialValues), [initialValues, reset]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    clearErrors();
    const values = getValues();
    if (validate && !validate(values, setError)) return;
    setSubmitting(true);
    try {
      await onSubmit?.(values);
      emitCustomConsole(values, "submit");
      toast.success(successMessage ?? (mode === "edit" ? "Changes saved successfully." : "Created successfully."));
    } catch {
      toast.error("Could not save this record. Review the form and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.root} data-test-id={testId}>
      <form
        className={styles.form}
        onClickCapture={(event) => {
          const target = (event.target as HTMLElement | null)?.closest("button, [role='button'], input, select, textarea, a");
          if (target) emitCustomConsole(getValues(), "click");
        }}
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
      >
        <div className={styles.actions}>
          {testData && <PolyFormFillTestDataButton onClick={fillTestData} onLoadingChange={setFillingTestData} disabled={disabled || submitting} data-test-id={`${testId}-fill-test-data`} data-testid={`${testId}-fill-test-data`} />}
          <PolyFormActionButton type="submit" appearance="green" startIcon={mode === "add" ? <AddIcon /> : undefined} disabled={disabled || submitting || fillingTestData} data-test-id={`${testId}-submit`} data-testid={`${testId}-submit`}>
            {submitting ? "Saving…" : submitLabel ?? (mode === "edit" ? "Save changes" : "Create")}
          </PolyFormActionButton>
        </div>
        {cards(form, disabled || submitting || fillingTestData).map((card) =>
          card.render ? (
            <div key={card.id} data-test-id={`${testId}-${card.id}`}>
              {card.render()}
            </div>
          ) : (
            <IsolatedPolyFormCard
              key={card.id}
              cardId={card.id}
              title={card.title}
              subtitle={card.subtitle}
              icon={card.icon}
              sections={card.sections}
              control={form.control}
              setValue={form.setValue}
              trigger={form.trigger}
              disabled={disabled || submitting || fillingTestData}
              testId={`${testId}-${card.id}`}
            />
          ),
        )}
      </form>
    </section>
  );
}

export default OpsEntityEditor;
