import type { GridColDef, GridPaginationModel, GridValidRowModel } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import { memo, useEffect, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { Controller, useForm, useWatch, type Control, type Path, type UseFormSetValue } from "react-hook-form";
import {
  FieldType,
  PackageAttachments,
} from "@simplishelf/polyform";
import { PolyFormActionButton, PolyFormActionRow, PolyFormFillTestDataButton } from "../Content/PolyFormCards";
import { IsolatedPolyFormCard, type OpsFormCardConfig } from "../Content/OpsFormCard";
import { TextFieldInput } from "../Primitives/inputs";
import { PickupLocationGrid, type PickupLocationGridProps } from "../FulfillmentCenters/PickupLocationGrid";
import { AddEditProduct, type AddEditProductCardConfig, type AddEditProductProps, type AddEditProductValues } from "../Products/AddEditProduct";
import type { ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import type { SuperDataGridCellComponent, SuperDataGridLabels } from "../Tables/types";
import {
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_SUPER_DATA_GRID_LABELS,
} from "../Tables/defaultGridLabels";
import { toast } from "../Toast";
import styles from "../../styles/addEditOperationalForm.module.scss";

export type PackageType =
  | "STANDARD"
  | "FRAGILE"
  | "OVERSIZED"
  | "ENVELOPE"
  | "BOX"
  | "TUBE"
  | "CUSTOM";

export interface PackagePickupLocationQuantity {
  quantity: number;
  lastRestockDate?: string;
}

export interface PackagePickupLocationOption {
  pickupLocationId: number;
  name: string;
  address?: string | Record<string, unknown>;
  [key: string]: unknown;
}

/** Package form payload aligned with UltimateCompany's Package and package-location mapping models. */
export interface AddEditPackageValues {
  packageId?: number | string;
  packageName: string;
  packageType: PackageType;
  length: number;
  breadth: number;
  height: number;
  maxWeight: number;
  standardCapacity: number;
  packingWeightLimit: number;
  currency: "USD" | "INR";
  pricePerUnit: number;
  notes: string;
  attachment1: string;
  attachment2: string;
  attachment3: string;
  attachment4: string;
  attachment5: string;
  pickupLocationQuantities: Record<number, PackagePickupLocationQuantity>;
}

type PackageInitialValues = Partial<AddEditPackageValues> & {
  attachment1Url?: string;
  attachment2Url?: string;
  attachment3Url?: string;
  attachment4Url?: string;
  attachment5Url?: string;
  pickupLocationQuantities?: Record<
    number,
    { quantity?: number; availableQuantity?: number; lastRestockDate?: string }
  >;
};

export interface AddEditPackageProps {
  /** Caller-owned card and section schema for prop-driven mode. */
  cards?: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: PackageInitialValues;
  /** Single handler for form changes in prop-driven mode. Receives the exact dot path and changed value. */
  onFieldChange?: (name: string, value: unknown) => void;
  /** Optional JSON schema/data shown in the showcase { } Data tab. */
  dataPreview?: unknown;
  /** Locations are supplied by the host app; the form emits stock keyed by pickupLocationId. */
  pickupLocations?: readonly PackagePickupLocationOption[];
  /** Caller-owned copy for the reused PickupLocationGrid (required only when `cards` is omitted). */
  pickupLocationGridLabels?: SuperDataGridLabels;
  /** Gallery labels required by the shared grid shell (required only when `cards` is omitted). */
  pickupLocationGridImageGalleryLabels?: ProductImageGalleryLabels;
  /** Optional location card, external ID, inventory dialog, and action settings for the shared grid. */
  pickupLocationGridOptions?: Pick<
    PickupLocationGridProps,
    | "locationDetailsLabels"
    | "externalIdentifierOptions"
    | "inventoryDialog"
    | "onAction"
    | "disableFilter"
    | "disableDensity"
    | "disableExport"
    | "disableColumns"
    | "disableViews"
    | "toolbar"
    | "actionButtons"
  >;
  onSubmit?: (values: AddEditPackageValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditPackageValues>;
  pickupLocationGridProps?: AddEditProductProps["pickupLocationGridProps"];
  className?: string;
  style?: CSSProperties;
  disabledBgCard?: boolean;
  /** Receives the form payload and interaction type (`fill-test-data` | `submit` | `field-change` | `click` | `cancel`). */
  testId?: string;
}

const PACKAGE_TYPES: Array<{ value: PackageType; label: string }> = [
  { value: "STANDARD", label: "Standard" },
  { value: "FRAGILE", label: "Fragile" },
  { value: "OVERSIZED", label: "Oversized" },
  { value: "ENVELOPE", label: "Envelope" },
  { value: "BOX", label: "Box" },
  { value: "TUBE", label: "Tube" },
  { value: "CUSTOM", label: "Custom" },
];

const ATTACHMENT_FIELDS = [
  "attachment1",
  "attachment2",
  "attachment3",
  "attachment4",
  "attachment5",
] as const;

const emptyPackage = (): AddEditPackageValues => ({
  packageName: "",
  packageType: "STANDARD",
  length: 0,
  breadth: 0,
  height: 0,
  maxWeight: 0,
  standardCapacity: 5,
  packingWeightLimit: 0,
  currency: "USD",
  pricePerUnit: 0,
  notes: "",
  attachment1: "",
  attachment2: "",
  attachment3: "",
  attachment4: "",
  attachment5: "",
  pickupLocationQuantities: {},
});

const localDateString = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const normalizeInitialValues = (values?: PackageInitialValues): AddEditPackageValues => {
  const base = emptyPackage();
  if (!values) return base;
  const pickupLocationQuantities = Object.fromEntries(
    Object.entries(values.pickupLocationQuantities ?? {}).map(([id, stock]) => [
      Number(id),
      {
        quantity: Number(stock.quantity ?? stock.availableQuantity ?? 0),
        ...(stock.lastRestockDate ? { lastRestockDate: stock.lastRestockDate.slice(0, 10) } : {}),
      },
    ]),
  );
  return {
    ...base,
    packageId: values.packageId,
    packageName: values.packageName ?? base.packageName,
    packageType: values.packageType ?? base.packageType,
    length: Number(values.length ?? base.length),
    breadth: Number(values.breadth ?? base.breadth),
    height: Number(values.height ?? base.height),
    maxWeight: Number(values.maxWeight ?? base.maxWeight),
    standardCapacity: Number(values.standardCapacity ?? base.standardCapacity),
    packingWeightLimit: Number(values.packingWeightLimit ?? base.packingWeightLimit),
    currency: values.currency ?? base.currency,
    pricePerUnit: Number(values.pricePerUnit ?? base.pricePerUnit),
    notes: values.notes ?? base.notes,
    attachment1: values.attachment1 ?? values.attachment1Url ?? base.attachment1,
    attachment2: values.attachment2 ?? values.attachment2Url ?? base.attachment2,
    attachment3: values.attachment3 ?? values.attachment3Url ?? base.attachment3,
    attachment4: values.attachment4 ?? values.attachment4Url ?? base.attachment4,
    attachment5: values.attachment5 ?? values.attachment5Url ?? base.attachment5,
    pickupLocationQuantities,
  };
};

const validatePackage = (
  values: AddEditPackageValues,
  setError: (name: Path<AddEditPackageValues>, error: { type: string; message: string }) => void,
): boolean => {
  let valid = true;
  const fail = (name: Path<AddEditPackageValues>, message: string): void => {
    setError(name, { type: "manual", message });
    valid = false;
  };
  if (!values.packageName.trim()) fail("packageName", "Package name is required.");
  if (values.packageName.length > 255) fail("packageName", "Package name must be 255 characters or fewer.");
  for (const field of ["length", "breadth", "height"] as const) {
    if (!Number.isInteger(values[field]) || values[field] <= 0) {
      fail(field, `${field[0].toUpperCase()}${field.slice(1)} must be a positive whole number.`);
    }
  }
  if (!Number.isFinite(values.maxWeight) || values.maxWeight < 0) fail("maxWeight", "Maximum weight cannot be negative.");
  if (!Number.isInteger(values.standardCapacity) || values.standardCapacity <= 0) fail("standardCapacity", "Standard capacity must be a positive whole number.");
  if (!Number.isFinite(values.packingWeightLimit) || values.packingWeightLimit <= 0) fail("packingWeightLimit", "Packing weight limit must be greater than zero.");
  else if (values.packingWeightLimit > values.maxWeight) fail("packingWeightLimit", "Packing weight limit cannot exceed maximum weight.");
  if (!Number.isFinite(values.pricePerUnit) || values.pricePerUnit < 0) fail("pricePerUnit", "Price per unit cannot be negative.");
  Object.entries(values.pickupLocationQuantities).forEach(([locationId, stock]) => {
    if (!Number.isInteger(stock.quantity) || stock.quantity < 0) {
      fail(`pickupLocationQuantities.${locationId}.quantity` as Path<AddEditPackageValues>, "Stock quantity must be a non-negative whole number.");
    }
    if (stock.lastRestockDate && stock.lastRestockDate > localDateString(new Date())) {
      fail(`pickupLocationQuantities.${locationId}.lastRestockDate` as Path<AddEditPackageValues>, "Last restocked must be today or earlier.");
    }
  });
  return valid;
};

interface PackageStockGridRow extends GridValidRowModel {
  id: number;
  pickupLocationId: number;
  locationName: string;
  address?: string | Record<string, unknown>;
  packageQuantity: number;
  lastRestockDate: string;
  testId: string;
  disabled: boolean;
  onLastRestockDateChange: (date: string) => void;
}

const PackageRestockDateCell: SuperDataGridCellComponent = ({ value, row }) => {
  const packageRow = row as PackageStockGridRow;
  return (
    <TextFieldInput
      fullWidth={false}
      type="date"
      formatNumber={false}
      value={String(value ?? "")}
      disabled={packageRow.disabled}
      error={Boolean(value && String(value) > localDateString(new Date()))}
      helperText={value && String(value) > localDateString(new Date()) ? "Choose today or an earlier date." : undefined}
      inputProps={{
        "aria-label": `Last restocked at ${packageRow.locationName}`,
        "data-testid": `${packageRow.testId}-input`,
        "data-test-id": `${packageRow.testId}-input`,
        max: localDateString(new Date()),
        onClick: (event) => event.stopPropagation(),
        onKeyDown: (event) => event.stopPropagation(),
      }}
      onChange={(event) => {
        if (!event.target.value || event.target.value <= localDateString(new Date())) {
          packageRow.onLastRestockDateChange(event.target.value);
        }
      }}
    />
  );
};

const packageStockColumns: GridColDef[] = [
  { field: "packageQuantity", headerName: "Package stock", type: "number", width: 180, minWidth: 180 },
  { field: "lastRestockDate", headerName: "Last restocked", type: "string", width: 200, minWidth: 200 },
];

const PackageStockLocationGrid = ({
  locations,
  value,
  onChange,
  disabled,
  labels,
  imageGalleryLabels,
  gridOptions,
  testId,
}: {
  locations: readonly PackagePickupLocationOption[];
  value: AddEditPackageValues["pickupLocationQuantities"];
  onChange: (value: AddEditPackageValues["pickupLocationQuantities"]) => void;
  disabled: boolean;
  labels: SuperDataGridLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  gridOptions?: AddEditPackageProps["pickupLocationGridOptions"];
  testId: string;
}): JSX.Element => {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const knownIds = new Set(locations.map((location) => location.pickupLocationId));
  const rows: PackagePickupLocationOption[] = [
    ...locations,
    ...Object.keys(value)
      .map(Number)
      .filter((id) => Number.isFinite(id) && !knownIds.has(id))
      .map((pickupLocationId) => ({ pickupLocationId, name: `Pickup location ${pickupLocationId}` })),
  ];

  if (rows.length === 0) {
    return (
      <p className={styles.emptyState} data-testid={`${testId}-empty`} data-test-id={`${testId}-empty`}>
        Add pickup locations through the <code>pickupLocations</code> prop to enter package stock by location.
      </p>
    );
  }

  const updateLocation = (
    locationId: number,
    change: Partial<PackagePickupLocationQuantity>,
  ): void => {
    const current = value[locationId] ?? { quantity: 0 };
    onChange({ ...value, [locationId]: { ...current, ...change } });
  };

  const gridRows: PackageStockGridRow[] = rows.map((location) => {
    const current = value[location.pickupLocationId] ?? { quantity: 0 };
    return {
      ...location,
      id: location.pickupLocationId,
      pickupLocationId: location.pickupLocationId,
      locationName: location.name,
      address: location.address ?? "",
      packageQuantity: current.quantity,
      lastRestockDate: current.lastRestockDate ?? "",
      testId: `${testId}-location-${location.pickupLocationId}-restock-date`,
      disabled,
      onLastRestockDateChange: (date) => updateLocation(location.pickupLocationId, { lastRestockDate: date || undefined }),
    };
  });

  return (
    <PickupLocationGrid
      {...gridOptions}
      rows={gridRows}
      additionalColumns={packageStockColumns}
      labels={labels}
      imageGalleryLabels={imageGalleryLabels}
      columnTypes={{ packageQuantity: "editableNumber", lastRestockDate: "longText" }}
      columnOptions={{
        packageQuantity: {
          editableNumber: {
            min: 0,
            showWhenEmpty: true,
            readOnly: disabled,
            onChange: (quantity, row) => updateLocation(Number(row.pickupLocationId), { quantity }),
          },
        },
      }}
      cellComponents={{ lastRestockDate: PackageRestockDateCell }}
      embedded
      embeddedFrame={false}
      height="min(650px, 65vh)"
      minHeight={0}
      paginationMode="client"
      paginationModel={paginationModel}
      onPaginationModelChange={setPaginationModel}
      columnHeaderHeight={72}
      gridClassName={styles.packageLocationGrid}
      workspacePadding="none"
      dataTestId={testId}
      aria-label="Package stock by pickup location"
    />
  );
};

/** PolyForm package editor modeled on UltimateCompany's package create/edit form. */
export function AddEditPackage(props: Readonly<AddEditPackageProps>): JSX.Element {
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
        submitLabel={props.submitLabel ?? (mode === "edit" ? "Save package changes" : "Create package")}
        cancelLabel={props.cancelLabel}
        successMessage={mode === "edit" ? "Package changes saved successfully." : "Package created successfully."}
        errorMessage="Could not save this package. Review the form and try again."
        testData={props.testData as Partial<AddEditProductValues>}
        pickupLocationGridProps={props.pickupLocationGridProps}
        dataPreview={props.dataPreview}
        className={props.className}
        style={props.style}
        testId={props.testId ?? "add-edit-package"}
        disabledBgCard={props.disabledBgCard}
      />
    );
  }
  return <LegacyAddEditPackage {...props} />;
}

const PackageAttachmentsField = memo(function PackageAttachmentsField({
  control,
  setValue,
  disabled,
  testId,
}: {
  control: Control<AddEditPackageValues>;
  setValue: UseFormSetValue<AddEditPackageValues>;
  disabled: boolean;
  testId: string;
}): JSX.Element {
  const watchedAttachments = [
    useWatch({ control, name: "attachment1" }),
    useWatch({ control, name: "attachment2" }),
    useWatch({ control, name: "attachment3" }),
    useWatch({ control, name: "attachment4" }),
    useWatch({ control, name: "attachment5" }),
  ].map((value) => value ?? "");

  return (
    <div data-testid={testId} data-test-id={testId}>
    <PackageAttachments
      values={watchedAttachments}
      onChange={(next) => ATTACHMENT_FIELDS.forEach((name, index) => setValue(name, next[index] ?? "", { shouldDirty: true, shouldValidate: true }))}
      disabled={disabled}
      showHeader={false}
    />
    </div>
  );
});

function LegacyAddEditPackage({
  mode = "add",
  initialValues,
  pickupLocations = [],
  pickupLocationGridLabels = DEFAULT_SUPER_DATA_GRID_LABELS,
  pickupLocationGridImageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  pickupLocationGridOptions,
  onSubmit,
  disabled = false,
  submitLabel = mode === "edit" ? "Save package changes" : "Create package",
  testData,
  className,
  style,
  testId = "add-edit-package",
}: Readonly<AddEditPackageProps>): JSX.Element {
  const [submitting, setSubmitting] = useState(false);
  const [fillingTestData, setFillingTestData] = useState(false);
  const defaults = useMemo(() => normalizeInitialValues(initialValues), [initialValues]);
  const {
    control,
    clearErrors,
    getValues,
    reset,
    setError,
    setValue,
  } = useForm<AddEditPackageValues>({ defaultValues: defaults });

  useEffect(() => reset(defaults), [defaults, reset]);

  const fillTestData = (): void => {
    if (!testData) return;
    const suppliedQuantities = testData.pickupLocationQuantities;
    const today = localDateString(new Date());
    const pickupLocationQuantities = {
      ...Object.fromEntries(pickupLocations.map((location) => [location.pickupLocationId, { quantity: 24, lastRestockDate: today }])),
      ...Object.fromEntries(Object.entries(suppliedQuantities ?? {}).map(([id, stock]) => [id, {
        ...stock,
        lastRestockDate: stock.lastRestockDate && stock.lastRestockDate <= today ? stock.lastRestockDate : today,
      }])),
    };
    const values = normalizeInitialValues({ ...testData, pickupLocationQuantities });
    reset(values);
    clearErrors();
  };

  const cards = useMemo<Array<OpsFormCardConfig<AddEditPackageValues>>>(() => [
    {
      id: "package-details",
      header: "Package details",
      subtitle: "Define the package type, dimensions, weight limits, and unit price.",
      sections: [
        {
          fields: [
            { name: "packageName", label: "Package name", required: true, gridSize: { xs: 12, sm: 6 }, placeholder: "e.g. Small Box, Large Envelope" },
            { name: "packageType", label: "Package type", type: FieldType.Select, required: true, options: PACKAGE_TYPES },
          ],
        },
        {
          fields: [
            { name: "length", label: "Length", type: FieldType.Number, required: true, startAdornment: "cm", unit: " cm" },
            { name: "breadth", label: "Breadth", type: FieldType.Number, required: true, startAdornment: "cm", unit: " cm" },
            { name: "height", label: "Height", type: FieldType.Number, required: true, startAdornment: "cm", unit: " cm" },
            { name: "maxWeight", label: "Maximum weight", type: FieldType.Number, required: true, startAdornment: "kg", unit: " kg" },
            { name: "standardCapacity", label: "Standard capacity", type: FieldType.Number, required: true, unit: " items" },
            { name: "packingWeightLimit", label: "Packing weight limit", type: FieldType.Number, required: true, startAdornment: "kg", unit: " kg" },
          ],
        },
        {
          fields: [
            { name: "currency", label: "Currency", type: FieldType.Select, required: true, options: [{ value: "USD", label: "USD · US Dollar" }, { value: "INR", label: "INR · Indian Rupee" }] },
            { name: "pricePerUnit", label: "Price per unit", type: FieldType.Number, required: true, currencyFieldName: "currency" },
          ],
        },
      ],
    },
    {
      id: "package-notes",
      header: "Notes",
      subtitle: "Keep optional handling instructions with this package record.",
      sections: [{ fields: [{ name: "notes", label: "Internal notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 }, placeholder: "Add packaging or handling instructions" }] }],
    },
    {
      id: "package-images",
      header: "Package images",
      subtitle: "Add up to five reference images for this package.",
      sections: [{ fields: [{
        type: FieldType.Custom,
        id: "package-image-attachments",
        gridSize: { xs: 12, sm: 12 },
        component: (
          <PackageAttachmentsField
            control={control}
            setValue={setValue}
            disabled={disabled || submitting || fillingTestData}
            testId={`${testId}-attachments`}
          />
        ),
      }] }],
    },
    {
      id: "package-stock-locations",
      header: "Stock & pickup locations",
      subtitle: "Set package inventory and the most recent restock date for each location.",
      sections: [{ fields: [{
        type: FieldType.Custom,
        id: "package-stock-grid",
        gridSize: { xs: 12, sm: 12 },
        component: (
          <Controller
            name="pickupLocationQuantities"
            control={control}
            render={({ field }) => (
              <PackageStockLocationGrid
                locations={pickupLocations}
                value={field.value ?? {}}
                onChange={(next) => field.onChange(next)}
                disabled={disabled || submitting || fillingTestData}
                labels={pickupLocationGridLabels!}
                imageGalleryLabels={pickupLocationGridImageGalleryLabels!}
                gridOptions={pickupLocationGridOptions}
                testId={`${testId}-pickup-location-grid`}
              />
            )}
          />
        ),
      }] }],
    },
  ], [control, disabled, fillingTestData, pickupLocationGridImageGalleryLabels, pickupLocationGridLabels, pickupLocationGridOptions, pickupLocations, setValue, submitting]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    clearErrors();
    const values = getValues();
    if (!validatePackage(values, setError)) {
      if (Object.values(values.pickupLocationQuantities).some((stock) => stock.lastRestockDate && stock.lastRestockDate > localDateString(new Date()))) {
        toast.error("Last restocked dates must be today or earlier.");
      }
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit?.(values);
      toast.success(mode === "edit" ? "Package changes saved successfully." : "Package created successfully.");
    } catch {
      toast.error("Could not save this package. Review the form and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={`${styles.root} ${className ?? ""}`.trim()} style={style} data-test-id={testId} data-testid={testId}>
      <form className={styles.packageForm} onSubmit={(event) => void handleSubmit(event)} noValidate>
        <PolyFormActionRow className={styles.packageFormActions}>
          {testData && <PolyFormFillTestDataButton onClick={fillTestData} onLoadingChange={setFillingTestData} disabled={disabled || submitting} data-test-id={`${testId}-fill-test-data`} data-testid={`${testId}-fill-test-data`} />}
          <PolyFormActionButton type="submit" appearance="green" startIcon={mode === "add" ? <AddIcon /> : undefined} disabled={disabled || submitting || fillingTestData} data-test-id={`${testId}-submit`} data-testid={`${testId}-submit`}>
            {submitting ? "Saving…" : submitLabel}
          </PolyFormActionButton>
        </PolyFormActionRow>
        {cards.map((card) => (
          <IsolatedPolyFormCard
            key={card.id}
            cardId={card.id}
            title={card.header ?? "Package details"}
            subtitle={card.subtitle}
            sections={card.sections}
            control={control}
            setValue={setValue}
            disabled={disabled || submitting || fillingTestData}
            testId={`${testId}-${card.id}`}
          />
        ))}
      </form>
    </section>
  );
}

export default AddEditPackage;
