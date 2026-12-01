import { memo, useEffect, useMemo, useState, type FormEvent } from "react";
import { Controller, useForm, type Control, type Path } from "react-hook-form";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import {
  FieldType,
  type AddressFormData,
  type FormCardConfig,
  type PolyFormProps,
} from "@simplishelf/polyform";
import AddIcon from "@mui/icons-material/Add";
import { PolyFormActionButton, PolyFormActionRow, PolyFormFillTestDataButton } from "../Content/PolyFormCards";
import { IsolatedPolyFormCard, OpsFormCard } from "../Content/OpsFormCard";
import { AddEditProduct, type AddEditProductCardConfig, type AddEditProductValues } from "../Products/AddEditProduct";
import { ProductGrid, type ProductGridProps } from "../Products/ProductGrid";
import { PackageGrid, type PackageGridProps } from "../Packaging/PackageGrid";
import { TextFieldInput } from "../Primitives/inputs";
import type { SuperDataGridCellComponent } from "../Tables/types";
import { toast } from "../Toast";
import { fulfillmentCenterFormTestData } from "./utils/fulfillmentCenterFormTestData";
import styles from "../../styles/addEditOperationalForm.module.scss";

export interface AddEditFulfillmentCenterValues {
  pickupLocationId?: number | string;
  addressNickName: string;
  address: AddressFormData;
  notes: string;
  productStock: Record<string, LocationInventoryStock>;
  packageStock: Record<string, LocationInventoryStock>;
}

export interface LocationInventoryStock { quantity: number; lastRestockDate?: string }

export interface AddEditFulfillmentCenterProps {
  /** Caller-owned card and section schema for prop-driven mode. */
  cards?: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditFulfillmentCenterValues>;
  /** Single handler for form changes in prop-driven mode. Receives the exact dot path and changed value. */
  onFieldChange?: (name: string, value: unknown) => void;
  /** Optional JSON schema/data shown in the showcase { } Data tab. */
  dataPreview?: unknown;
  /** Optional allowlist for the address country control. */
  allowedCountries?: readonly string[];
  productGrid?: Omit<ProductGridProps, "rows"> & { rows: GridValidRowModel[] };
  packageGrid?: Omit<PackageGridProps, "rows"> & { rows: GridValidRowModel[] };
  onSubmit?: (values: AddEditFulfillmentCenterValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditFulfillmentCenterValues>;
  /** Receives the form payload on interactions (`fill-test-data` | `submit` | `field-change` | `click` | `cancel`). */
  onCustomConsoleLog?: (values: AddEditFulfillmentCenterValues, action?: "fill-test-data" | "submit" | "field-change" | "click" | "cancel") => void;
  testId?: string;
}

const emptyAddress = (): AddressFormData => ({
  streetAddress: "",
  streetAddress2: "",
  streetAddress3: "",
  city: "",
  state: "",
  postalCode: "",
  country: "United States",
  addressType: "OFFICE",
  nameOnAddress: "",
  emailOnAddress: "",
  phoneOnAddress: "",
});

const emptyFulfillmentCenter = (): AddEditFulfillmentCenterValues => ({
  addressNickName: "",
  address: emptyAddress(),
  notes: "",
  productStock: {},
  packageStock: {},
});

const normalizeInitialValues = (
  values?: Partial<AddEditFulfillmentCenterValues>,
): AddEditFulfillmentCenterValues => ({
  ...emptyFulfillmentCenter(),
  ...values,
  address: { ...emptyAddress(), ...(values?.address ?? {}) },
  productStock: { ...(values?.productStock ?? {}) },
  packageStock: { ...(values?.packageStock ?? {}) },
});

const validateFulfillmentCenter = (
  values: AddEditFulfillmentCenterValues,
  setError: (name: Path<AddEditFulfillmentCenterValues>, error: { type: string; message: string }) => void,
): boolean => {
  let valid = true;
  const fail = (name: Path<AddEditFulfillmentCenterValues>, message: string): void => {
    setError(name, { type: "manual", message });
    valid = false;
  };
  const address = values.address;
  if (!values.addressNickName.trim()) fail("addressNickName", "Location name is required.");
  if (values.addressNickName.trim().length > 36) fail("addressNickName", "Location name must be 36 characters or fewer.");
  if (!address.streetAddress.trim()) fail("address.streetAddress", "Street address is required.");
  if (!address.city.trim()) fail("address.city", "City is required.");
  if (!address.state.trim()) fail("address.state", "State or region is required.");
  if (!address.postalCode.trim()) fail("address.postalCode", "Postal code is required.");
  else if (address.postalCode.trim().length > 10) fail("address.postalCode", "Postal code must be 10 characters or fewer.");
  if (!address.country.trim()) fail("address.country", "Country is required.");
  if (!address.addressType.trim()) fail("address.addressType", "Address type is required.");
  for (const field of ["productStock", "packageStock"] as const) {
    for (const [id, stock] of Object.entries(values[field])) {
      if (!Number.isInteger(stock.quantity) || stock.quantity < 0) fail(`${field}.${id}.quantity` as Path<AddEditFulfillmentCenterValues>, "Quantity must be a non-negative whole number.");
      if (stock.lastRestockDate && stock.lastRestockDate > today()) fail(`${field}.${id}.lastRestockDate` as Path<AddEditFulfillmentCenterValues>, "Last restocked must be today or earlier.");
    }
  }
  if (address.emailOnAddress?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.emailOnAddress.trim())) {
    fail("address.emailOnAddress", "Enter a valid email address.");
  }
  const phone = address.phoneOnAddress?.trim() ?? "";
  const digits = phone.replace(/\D/g, "");
  const country = address.country.trim().toLowerCase();
  if (phone && (country === "united states" || country === "united states of america") &&
    !(digits.length === 10 || (digits.length === 11 && digits.startsWith("1")))) {
    fail("address.phoneOnAddress", "Enter a valid U.S. phone number.");
  } else if (phone && country === "india" && !/^[6-9]\d{9}$/.test(digits.length > 10 ? digits.slice(-10) : digits)) {
    fail("address.phoneOnAddress", "Enter a valid 10-digit Indian phone number.");
  } else if (phone && country !== "india" && country !== "united states" && country !== "united states of america" &&
    (digits.length < 7 || digits.length > 15)) {
    fail("address.phoneOnAddress", "Enter a phone number containing 7 to 15 digits.");
  }
  if (country === "united states" || country === "united states of america") {
    if (!/^\d{5}(?:-\d{4})?$/.test(address.postalCode.trim())) {
      fail("address.postalCode", "Enter a valid U.S. ZIP code or ZIP+4.");
    }
  } else if (country === "india" && !/^\d{6}$/.test(address.postalCode.trim())) {
    fail("address.postalCode", "Enter a valid 6-digit PIN code.");
  }
  return valid;
};

const today = (): string => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const inventoryColumns: GridColDef[] = [
  { field: "stockQuantity", headerName: "Quantity", width: 160, sortable: false },
  { field: "lastRestockDate", headerName: "Last restocked", width: 200, sortable: false },
];
const RestockCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row, value }) => (
  <TextFieldInput type="date" value={String(value ?? "")} disabled={Boolean(row.stockDisabled)} inputProps={{ max: today(), "aria-label": `Last restocked for ${String(row.stockName)}`, onClick: (event) => event.stopPropagation(), onKeyDown: (event) => event.stopPropagation() }} onChange={(event) => { if (!event.target.value || event.target.value <= today()) row.updateRestock(event.target.value); }} />
);

function InventoryGrid({ kind, options, value, onChange, disabled }: {
  kind: "products" | "packages";
  options: AddEditFulfillmentCenterProps["productGrid"] | AddEditFulfillmentCenterProps["packageGrid"];
  value: Record<string, LocationInventoryStock>;
  onChange: (value: Record<string, LocationInventoryStock>) => void;
  disabled: boolean;
}): JSX.Element {
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
  if (!options) return <p className={styles.emptyState}>Provide {kind} to manage inventory at this location.</p>;
  const rows = options.rows.map((row) => {
    const id = String(kind === "products" ? row.productId ?? row.id : row.packageId ?? row.id);
    const stock = value[id] ?? { quantity: 0 };
    return { ...row, stockId: id, stockName: row.title ?? row.packageName ?? id, stockQuantity: stock.quantity, lastRestockDate: stock.lastRestockDate ?? "", stockDisabled: disabled, updateRestock: (date: string) => onChange({ ...value, [id]: { ...stock, lastRestockDate: date || undefined } }) };
  });
  const shared = {
    ...options, rows, additionalColumns: inventoryColumns,
    columnTypes: { ...options.columnTypes, stockQuantity: "editableNumber" as const, lastRestockDate: "longText" as const },
    columnOptions: { ...options.columnOptions, stockQuantity: { editableNumber: { min: 0, readOnly: disabled, onChange: (quantity: number, row: Readonly<Record<string, unknown>>) => { const id = String(row.stockId); onChange({ ...value, [id]: { ...(value[id] ?? { quantity: 0 }), quantity } }); } } } },
    cellComponents: { ...options.cellComponents, lastRestockDate: RestockCell },
    embedded: true, embeddedFrame: false, height: "min(650px, 65vh)", minHeight: 0, columnHeaderHeight: 72, workspacePadding: "none" as const, gridClassName: styles.packageLocationGrid,
    paginationMode: "client" as const, paginationModel, onPaginationModelChange: setPaginationModel,
  };
  return kind === "products" ? <ProductGrid {...(shared as ProductGridProps)} /> : <PackageGrid {...(shared as PackageGridProps)} />;
}

/** PolyForm fulfillment-center editor based on UltimateCompany's pickup-location flow. */
export function AddEditFulfillmentCenter(props: Readonly<AddEditFulfillmentCenterProps>): JSX.Element {
  if (props.cards && props.cards.length > 0) {
    const mode = props.mode ?? "add";
    return (
      <AddEditProduct
        cards={props.cards}
        mode={mode}
        initialValues={props.initialValues as Partial<AddEditProductValues>}
        onSubmit={props.onSubmit as ((values: AddEditProductValues) => void | Promise<void>) | undefined}
        onCancel={props.onCancel}
        onFieldChange={props.onFieldChange}
        disabled={props.disabled}
        submitLabel={props.submitLabel ?? (mode === "edit" ? "Save fulfillment center" : "Create fulfillment center")}
        cancelLabel={props.cancelLabel}
        successMessage={mode === "edit" ? "Fulfillment center changes saved." : "Fulfillment center created successfully."}
        errorMessage="Could not save this fulfillment center. Review the form and try again."
        testData={props.testData as Partial<AddEditProductValues>}
        dataPreview={props.dataPreview}
        onCustomConsoleLog={props.onCustomConsoleLog as ((values: AddEditProductValues, action?: "fill-test-data" | "submit" | "field-change" | "click" | "cancel") => void) | undefined}
        testId={props.testId ?? "add-edit-fulfillment-center"}
      />
    );
  }
  return <LegacyAddEditFulfillmentCenter {...props} />;
}

const FulfillmentCenterInventoryCard = memo(function FulfillmentCenterInventoryCard({
  kind,
  title,
  subtitle,
  name,
  control,
  options,
  disabled,
}: {
  kind: "products" | "packages";
  title: string;
  subtitle: string;
  name: "productStock" | "packageStock";
  control: Control<AddEditFulfillmentCenterValues>;
  options: AddEditFulfillmentCenterProps["productGrid"] | AddEditFulfillmentCenterProps["packageGrid"];
  disabled: boolean;
}): JSX.Element {
  return (
    <OpsFormCard title={title} subtitle={subtitle}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => <InventoryGrid kind={kind} options={options as never} value={field.value} onChange={field.onChange} disabled={disabled} />}
      />
    </OpsFormCard>
  );
});

function LegacyAddEditFulfillmentCenter({
  mode = "add",
  initialValues,
  allowedCountries,
  productGrid,
  packageGrid,
  onSubmit,
  disabled = false,
  submitLabel = mode === "edit" ? "Save location changes" : "Create fulfillment center",
  testData = fulfillmentCenterFormTestData,
  onCustomConsoleLog,
  testId = "add-edit-fulfillment-center",
}: Readonly<AddEditFulfillmentCenterProps>): JSX.Element {
  const [submitting, setSubmitting] = useState(false);
  const [fillingTestData, setFillingTestData] = useState(false);
  const defaults = useMemo(() => normalizeInitialValues(initialValues), [initialValues]);
  const {
    clearErrors,
    control,
    getValues,
    reset,
    setError,
    setValue,
    trigger,
  } = useForm<AddEditFulfillmentCenterValues>({ defaultValues: defaults });

  useEffect(() => reset(defaults), [defaults, reset]);

  const fillTestData = (): void => {
    const values = normalizeInitialValues(testData);
    values.address.country = testData.address?.country ?? allowedCountries?.[0] ?? values.address.country;
    for (const [field, grid, idField] of [["productStock", productGrid, "productId"], ["packageStock", packageGrid, "packageId"]] as const) {
      for (const row of grid?.rows ?? []) {
        const id = String(row[idField] ?? row.id);
        const stock = values[field][id];
        values[field][id] = { quantity: stock?.quantity ?? 24, lastRestockDate: stock?.lastRestockDate && stock.lastRestockDate <= today() ? stock.lastRestockDate : today() };
      }
    }
    reset(values);
    clearErrors();
    onCustomConsoleLog?.(values, "fill-test-data");
  };

  const cards = useMemo<Array<FormCardConfig<AddEditFulfillmentCenterValues>>>(() => [
    {
      id: "fulfillment-center-details",
      header: "Location details",
      subtitle: "Give this fulfillment center a clear name for your team.",
      sections: [{ fields: [{
        name: "addressNickName",
        label: "Location name",
        type: FieldType.Text,
        required: true,
        maxLength: 36,
        gridSize: { xs: 12, sm: 12 },
        placeholder: "e.g. Main warehouse, Austin distribution center",
      }] }],
    },
    {
      id: "fulfillment-center-address",
      header: "Address & contact",
      subtitle: "Add the address and optional contact details used for pickup and shipping.",
      sections: [{ fields: [{
        name: "address",
        label: "Address",
        type: FieldType.Address,
        required: true,
        gridSize: { xs: 12, sm: 12 },
        setValue: setValue as unknown as PolyFormProps<AddEditFulfillmentCenterValues>["setValue"],
        trigger: trigger as unknown as PolyFormProps<AddEditFulfillmentCenterValues>["trigger"],
        allowedCountries: allowedCountries ? [...allowedCountries] : undefined,
      }] }],
    },
    {
      id: "fulfillment-center-notes",
      header: "Notes",
      subtitle: "Keep access details and other internal instructions with this location.",
      sections: [{ fields: [{
        name: "notes",
        label: "Internal notes",
        type: FieldType.Textarea,
        rows: 4,
        gridSize: { xs: 12, sm: 12 },
        placeholder: "Add receiving hours, access instructions, or operating notes",
      }] }],
    },
  ], [allowedCountries, setValue, trigger]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    clearErrors();
    const values = getValues();
    if (!validateFulfillmentCenter(values, setError)) {
      if ([...Object.values(values.productStock), ...Object.values(values.packageStock)].some(stock => stock.lastRestockDate && stock.lastRestockDate > today())) toast.error("Last restocked dates must be today or earlier.");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit?.(values);
      onCustomConsoleLog?.(values, "submit");
      toast.success(mode === "edit" ? "Fulfillment center changes saved." : "Fulfillment center created successfully.");
    } catch {
      toast.error("Could not save this fulfillment center. Review the form and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.root} data-test-id={testId}>
      <form className={styles.packageForm} onSubmit={(event) => void handleSubmit(event)} noValidate>
        <PolyFormActionRow className={styles.packageFormActions}>
          <PolyFormFillTestDataButton onClick={fillTestData} onLoadingChange={setFillingTestData} disabled={disabled || submitting} data-test-id={`${testId}-fill-test-data`} />
          <PolyFormActionButton type="submit" appearance="green" startIcon={mode === "add" ? <AddIcon /> : undefined} disabled={disabled || submitting || fillingTestData} data-test-id="fulfillment-center-submit">
            {submitting ? "Saving…" : submitLabel}
          </PolyFormActionButton>
        </PolyFormActionRow>
        {cards.map((card) => (
          <IsolatedPolyFormCard
            key={card.id}
            cardId={card.id}
            title={card.header ?? "Location details"}
            subtitle={card.subtitle}
            sections={card.sections}
            control={control}
            setValue={setValue}
            trigger={trigger}
            disabled={disabled || submitting || fillingTestData}
            testId={`${testId}-${card.id}`}
          />
        ))}
        <FulfillmentCenterInventoryCard
          kind="products"
          title="Products"
          subtitle="Manage product quantities and restock dates at this location."
          name="productStock"
          control={control}
          options={productGrid}
          disabled={disabled || submitting || fillingTestData}
        />
        <FulfillmentCenterInventoryCard
          kind="packages"
          title="Packages"
          subtitle="Manage package quantities and restock dates at this location."
          name="packageStock"
          control={control}
          options={packageGrid}
          disabled={disabled || submitting || fillingTestData}
        />
      </form>
    </section>
  );
}

export default AddEditFulfillmentCenter;
