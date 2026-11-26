import AddIcon from "@mui/icons-material/Add";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  useFormState,
  useWatch,
  type ControllerRenderProps,
  type FieldErrors,
  type Path,
} from "react-hook-form";
import {
  FieldType,
  HierarchicalAutocompleteInput,
  PolyForm,
  type FieldConfig,
  type FormCardConfig,
  ROOT_PRODUCT_CATEGORY_OPTIONS,
  getProductCategoriesByParentId,
  getProductCategoryById,
  type PolyFormProps,
} from "@simplishelf/polyform";
import type { GridSortModel, GridValidRowModel } from "@mui/x-data-grid";
import type { SuperDataGridFilterModel } from "../Tables/types";
import { PolyFormActionButton, PolyFormFillTestDataButton } from "../Content/PolyFormCards";
import { ProductDetailsCard } from "./ProductDetailsCard";
import { toast } from "../Toast";
import styles from "../../styles/products.module.scss";
import detailStyles from "../../styles/viewProductDetails.module.scss";

/** Field kinds supported by the schema-driven product editor. */
export enum AddEditProductFieldType {
  Text = "text",
  Email = "email",
  Url = "url",
  Phone = "phone",
  Password = "password",
  Number = "number",
  Date = "date",
  DateRange = "date-range",
  DateTime = "datetime",
  Time = "time",
  Select = "select",
  Autocomplete = "autocomplete",
  LazyAutocomplete = "lazy-autocomplete",
  Textarea = "textarea",
  RichText = "richtext",
  Image = "image",
  MultipleImage = "multiple-image",
  MultipleFile = "multiple-file",
  Code = "code",
  Checkbox = "checkbox",
  MultiCheckbox = "multi-checkbox",
  Radio = "radio",
  RadioGroup = "radio-group",
  MultiSelect = "multi-select",
  LeadLabels = "lead-labels",
  Address = "address",
  Switch = "switch",
  Currency = "currency",
  Slider = "slider",
  RangeSlider = "range-slider",
  Rating = "rating",
  EmojiText = "emoji-text",
  Color = "color",
  KeyValue = "key-value",
  KeyValueSelect = "key-value-select",
  Category = "category",
  DataGrid = "datagrid",
  OpsCard = "opscard",
  Custom = "custom",
}

export type AddEditProductValues = Record<string, any>;

export interface AddEditProductOption {
  value: string | number;
  label: string;
  color?: string;
  [key: string]: unknown;
}

export interface AddEditProductDataGridQuery {
  page: number;
  pageSize: number;
  filterModel?: SuperDataGridFilterModel;
  sortModel?: GridSortModel;
}

export interface AddEditProductDataGridResult {
  rows: readonly GridValidRowModel[];
  rowCount: number;
}

export interface ProductFormFieldContext {
  name: string;
  value: unknown;
  data?: unknown;
  endpoint?: string;
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
}

type StandardFieldConfig = Omit<Partial<FieldConfig<AddEditProductValues>>, "name" | "label" | "type" | "data" | "options" | "fetchOptions" | "onImageChange" | "required" | "gridSize">;

export interface AddEditProductFieldConfig extends StandardFieldConfig {
  name: string;
  label: string;
  /** PolyForm FieldType (Date, Time, Switch, Select, etc.) or OpsCards-specific AddEditProductFieldType (Category, DataGrid, OpsCard, Custom). */
  type: FieldType | AddEditProductFieldType;
  required?: boolean;
  /** Use the full card row; otherwise the schema's gridSize or PolyForm's default applies. */
  fullRow?: boolean;
  gridSize?: { xs: number; sm: number };
  defaultValue?: unknown;
  /** Dropdown choices, category tree data, or rows supplied by the host. */
  data?: readonly unknown[] | readonly AddEditProductOption[];
  options?: readonly AddEditProductOption[];
  helperText?: string;
  /** Date and date-time limits can be fixed values or computed when the form is created. */
  minDate?: Date;
  maxDate?: Date;
  minDateTime?: Date;
  maxDateTime?: Date;
  minimum?: number;
  maximum?: number;
  integer?: boolean;
  /** Optional boolean field path (supports `{index}`) that toggles a number field between currency and `%` adornment. */
  percentToggleFieldName?: string;
  /** Called for changes to this field. The host may instead use the single form-level onFieldChange. */
  onChange?: (value: unknown, name: string) => void;
  onImageChange?: (value: string) => void;
  /** Controlled renderer used by custom fields, OpsCards, and server-driven grids. */
  render?: (context: ProductFormFieldContext) => ReactNode;
  component?: ReactNode;
  /** Singular server endpoint / query callback for DataGrid fields (pagination, filtering, sorting). */
  endpoint?: string;
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  /** Hierarchical category behavior; `data` is the root set and fetchOptions loads children. */
  fetchOptions?: (parentId: number | null) => Promise<unknown[]>;
  lazyFetchOptions?: FieldConfig<AddEditProductValues>["fetchOptions"];
  getOptionId?: (option: any) => number;
  getOptionName?: (option: any) => string;
  getOptionPath?: (option: any) => string;
  isOptionLeaf?: (option: any) => boolean;
  getOptionById?: (id: number, data: readonly any[]) => any;
  displayPathName?: string;
  initialSelectedLabel?: string;
  initialParentId?: number | null;
}

export interface AddEditProductSectionConfig {
  id?: string;
  title?: string;
  fields: readonly AddEditProductFieldConfig[];
}

export interface AddEditProductCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode | "inventory" | "sell" | "notes" | "location" | "package" | "warehouse" | "order" | "delivery" | "items" | "financials";
  sections: readonly AddEditProductSectionConfig[];
  /** Repeat all card fields for an array property, replacing `{index}` in field paths. */
  repeatable?: {
    path: string;
    itemTitle?: string;
    addLabel?: string;
    minItems?: number;
    testItemCount?: readonly [number, number];
  };
  /** Optional data source and controlled data-grid query props, isolated to this card. */
  data?: readonly GridValidRowModel[];
}

export interface AddEditProductProps {
  /** All visible fields and cards come from this caller-owned schema. */
  cards: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditProductValues>;
  onSubmit?: (values: AddEditProductValues) => void | Promise<void>;
  onCancel?: () => void;
  /** Single handler for form changes. Receives the exact path and changed value. */
  onFieldChange?: (name: string, value: unknown) => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  testData?: Partial<AddEditProductValues>;
  /** Optional JSON schema/data shown in the showcase Data tab. */
  dataPreview?: unknown;
  onCustomConsoleLog?: (values: AddEditProductValues, action?: "fill-test-data" | "submit" | "field-change" | "click" | "cancel") => void;
  testId?: string;
}

const FIELD_TYPE_MAP: Partial<Record<AddEditProductFieldType, FieldType>> = {
  [AddEditProductFieldType.Text]: FieldType.Text,
  [AddEditProductFieldType.Email]: FieldType.Email,
  [AddEditProductFieldType.Url]: FieldType.Url,
  [AddEditProductFieldType.Phone]: FieldType.Phone,
  [AddEditProductFieldType.Password]: FieldType.Password,
  [AddEditProductFieldType.Number]: FieldType.Number,
  [AddEditProductFieldType.Date]: FieldType.Date,
  [AddEditProductFieldType.DateRange]: FieldType.DateRange,
  [AddEditProductFieldType.DateTime]: FieldType.DateTime,
  [AddEditProductFieldType.Time]: FieldType.Time,
  [AddEditProductFieldType.Select]: FieldType.Select,
  [AddEditProductFieldType.Autocomplete]: FieldType.Autocomplete,
  [AddEditProductFieldType.LazyAutocomplete]: FieldType.LazyAutocomplete,
  [AddEditProductFieldType.Textarea]: FieldType.Textarea,
  [AddEditProductFieldType.RichText]: FieldType.RichText,
  [AddEditProductFieldType.Image]: FieldType.Image,
  [AddEditProductFieldType.MultipleImage]: FieldType.MultipleImage,
  [AddEditProductFieldType.MultipleFile]: FieldType.MultipleFile,
  [AddEditProductFieldType.Code]: FieldType.Code,
  [AddEditProductFieldType.Checkbox]: FieldType.Checkbox,
  [AddEditProductFieldType.MultiCheckbox]: FieldType.MultiCheckbox,
  [AddEditProductFieldType.Radio]: FieldType.Radio,
  [AddEditProductFieldType.RadioGroup]: FieldType.RadioGroup,
  [AddEditProductFieldType.MultiSelect]: FieldType.MultiSelect,
  [AddEditProductFieldType.LeadLabels]: FieldType.LeadLabels,
  [AddEditProductFieldType.Address]: FieldType.Address,
  [AddEditProductFieldType.Switch]: FieldType.Switch,
  [AddEditProductFieldType.Currency]: FieldType.Currency,
  [AddEditProductFieldType.Slider]: FieldType.Slider,
  [AddEditProductFieldType.RangeSlider]: FieldType.RangeSlider,
  [AddEditProductFieldType.Rating]: FieldType.Rating,
  [AddEditProductFieldType.EmojiText]: FieldType.EmojiText,
  [AddEditProductFieldType.Color]: FieldType.Color,
  [AddEditProductFieldType.KeyValue]: FieldType.KeyValue,
  [AddEditProductFieldType.KeyValueSelect]: FieldType.KeyValueSelect,
};

const asFieldType = (type: AddEditProductFieldConfig["type"]): FieldType | undefined => {
  if (Object.values(FieldType).includes(type as FieldType)) return type as FieldType;
  return FIELD_TYPE_MAP[type as AddEditProductFieldType];
};

const getPathValue = (values: unknown, name: string): unknown => name
  .split(".")
  .reduce<unknown>((value, part) => {
    if (value == null || typeof value !== "object") return undefined;
    return (value as Record<string, unknown>)[part];
  }, values);

const setPathValue = (target: Record<string, any>, name: string, value: unknown): void => {
  const parts = name.split(".");
  let cursor = target;
  parts.forEach((part, index) => {
    if (index === parts.length - 1) cursor[part] = value;
    else {
      if (cursor[part] == null || typeof cursor[part] !== "object") cursor[part] = {};
      cursor = cursor[part];
    }
  });
};

const mergeValues = (defaults: Record<string, any>, supplied?: Record<string, any>): AddEditProductValues => {
  const clone = (value: any): any => Array.isArray(value)
    ? value.map(clone)
    : value && typeof value === "object" && !(value instanceof Date)
      ? Object.fromEntries(Object.entries(value).map(([key, child]) => [key, clone(child)]))
      : value;
  const merge = (base: any, next: any): any => {
    if (Array.isArray(next)) return clone(next);
    if (!next || typeof next !== "object" || next instanceof Date) return next;
    const result = base && typeof base === "object" && !Array.isArray(base) ? clone(base) : {};
    Object.entries(next).forEach(([key, value]) => { result[key] = merge(result[key], value); });
    return result;
  };
  return merge(clone(defaults), supplied ?? {});
};

const buildDefaultValues = (cards: readonly AddEditProductCardConfig[]): AddEditProductValues => {
  const values: AddEditProductValues = {};
  cards.forEach((card) => {
    card.sections.forEach((section) => section.fields.forEach((field) => {
      if (field.defaultValue === undefined || field.type === AddEditProductFieldType.DataGrid) return;
      const path = field.name.replaceAll("{index}", "0");
      setPathValue(values, path, field.defaultValue);
    }));
    if (card.repeatable) {
      const initialItem = getPathValue(values, card.repeatable.path);
      const items = Array.isArray(initialItem)
        ? initialItem
        : initialItem && typeof initialItem === "object"
          ? Object.entries(initialItem).filter(([key]) => /^\d+$/.test(key)).sort(([left], [right]) => Number(left) - Number(right)).map(([, item]) => item)
          : [];
      const min = Math.max(0, card.repeatable.minItems ?? 1);
      while (items.length < min) items.push({});
      setPathValue(values, card.repeatable.path, items);
    }
  });
  return values;
};

const cloneTestData = (data: Partial<AddEditProductValues>, cards: readonly AddEditProductCardConfig[]): AddEditProductValues => {
  const result = mergeValues(buildDefaultValues(cards), data);
  cards.forEach((card) => {
    const repeatable = card.repeatable;
    if (!repeatable) return;
    const items = getPathValue(result, repeatable.path);
    if (!Array.isArray(items) || !items.length || !repeatable.testItemCount) return;
    const [minimum, maximum] = repeatable.testItemCount;
    const available = Math.min(maximum, items.length);
    const count = Math.min(minimum, available) + Math.floor(Math.random() * (available - Math.min(minimum, available) + 1));
    setPathValue(result, repeatable.path, items.slice(0, count));
  });
  return result;
};

const fieldErrorMessage = (errors: FieldErrors<AddEditProductValues>, name: string): string | undefined => {
  const error = getPathValue(errors, name) as { message?: unknown } | undefined;
  return typeof error?.message === "string" ? error.message : undefined;
};

const eventValue = (value: unknown): unknown => {
  if (!value || typeof value !== "object" || !("target" in value)) return value;
  const target = (value as { target?: { type?: string; checked?: boolean; value?: unknown } }).target;
  if (!target) return value;
  return target.type === "checkbox" ? target.checked : target.value;
};

const isEmpty = (value: unknown): boolean =>
  value == null || value === "" || (Array.isArray(value) && value.length === 0);

const validateForm = (
  values: AddEditProductValues,
  cards: readonly AddEditProductCardConfig[],
  setError: (name: Path<AddEditProductValues>, error: { type: string; message: string }) => void,
): boolean => {
  let valid = true;
  const fail = (name: string, message: string): void => {
    setError(name as Path<AddEditProductValues>, { type: "manual", message });
    valid = false;
  };
  cards.forEach((card) => {
    const repeatPath = card.repeatable?.path;
    const repeated = repeatPath ? getPathValue(values, repeatPath) : undefined;
    const indexes = repeatPath && Array.isArray(repeated) ? repeated.map((_, index) => index) : [0];
    indexes.forEach((index) => card.sections.forEach((section) => section.fields.forEach((field) => {
      const path = field.name.replaceAll("{index}", String(index));
      const value = getPathValue(values, path);
      if (field.required && isEmpty(value)) {
        fail(path, `${field.label} is required.`);
        return;
      }
      if (field.type === AddEditProductFieldType.Number && !isEmpty(value)) {
        const numericValue = typeof value === "number" ? value : Number(value);
        if (!Number.isFinite(numericValue)) fail(path, `Enter a valid ${field.label.toLowerCase()}.`);
        else if (field.minimum != null && numericValue < field.minimum) fail(path, `${field.label} must be ${field.minimum} or greater.`);
        else if (field.maximum != null && numericValue > field.maximum) fail(path, `${field.label} must be ${field.maximum} or less.`);
        else if (field.integer && !Number.isInteger(numericValue)) fail(path, `${field.label} must be a whole number.`);
      }
    })));
  });
  return valid;
};

const resolveIcon = (icon: AddEditProductCardConfig["icon"]): ReactNode => {
  if (icon === "inventory") return <Inventory2OutlinedIcon />;
  if (icon === "sell") return <SellOutlinedIcon />;
  if (icon === "notes") return <NotesOutlinedIcon />;
  if (icon === "location") return <LocationOnOutlinedIcon />;
  if (icon === "package") return <LocalShippingOutlinedIcon />;
  if (icon === "warehouse") return <WarehouseOutlinedIcon />;
  if (icon === "order") return <AssignmentOutlinedIcon />;
  if (icon === "delivery") return <PlaceOutlinedIcon />;
  if (icon === "items") return <ShoppingCartOutlinedIcon />;
  if (icon === "financials") return <ReceiptLongOutlinedIcon />;
  return icon;
};

const MemoDataGridField = memo(function MemoDataGridField({
  config,
  value,
  data,
  disabled,
  error,
  onChange,
  setValue,
}: {
  config: AddEditProductFieldConfig;
  value: unknown;
  data: readonly unknown[] | undefined;
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
}): JSX.Element {
  const content = config.render?.({
    name: config.name,
    value,
    data: data ?? config.data,
    endpoint: config.endpoint,
    fetchData: config.fetchData,
    disabled,
    error,
    onChange,
    setValue,
  }) ?? config.component;
  return <div className={styles.dataGridField} data-test-id={`product-data-grid-${config.name}`}>{content}{error && <div role="alert" className={styles.gridError}>{error}</div>}</div>;
});

const PercentAwarePolyField = memo(function PercentAwarePolyField({
  name,
  percentToggleFieldName,
  currencyFieldName,
  control,
  polyFieldBase,
  errors,
  setValue,
  trigger,
  disabled,
}: {
  name: string;
  percentToggleFieldName: string;
  currencyFieldName?: string;
  control: any;
  polyFieldBase: Record<string, unknown>;
  errors: FieldErrors<AddEditProductValues>;
  setValue: (name: Path<AddEditProductValues>, value: unknown, options?: Record<string, unknown>) => void;
  trigger: (name?: Path<AddEditProductValues>) => Promise<boolean>;
  disabled: boolean;
}): JSX.Element {
  const watchedPercentToggle = useWatch({
    control,
    name: percentToggleFieldName as Path<AddEditProductValues>,
  });
  const isPercentMode = Boolean(watchedPercentToggle);
  const cards = useMemo<Array<FormCardConfig<AddEditProductValues>>>(() => [{
    id: `field-${name}`,
    appearance: "embedded",
    sections: [{
      fields: [{
        ...polyFieldBase,
        ...(isPercentMode
          ? { currencyFieldName: undefined, startAdornment: "%" }
          : currencyFieldName
            ? { currencyFieldName }
            : {}),
      } as FieldConfig<AddEditProductValues>],
    }],
  }], [name, polyFieldBase, isPercentMode, currencyFieldName]);

  return (
    <PolyForm<AddEditProductValues>
      cards={cards}
      control={control}
      errors={errors}
      setValue={setValue as PolyFormProps<AddEditProductValues>["setValue"]}
      trigger={trigger as PolyFormProps<AddEditProductValues>["trigger"]}
      disabled={disabled}
    />
  );
});

const SchemaField = memo(function SchemaField({
  config,
  name,
  index,
  control,
  setValue,
  getValues,
  trigger,
  clearErrors,
  disabled,
  onFieldChange,
  dataOverride,
}: {
  config: AddEditProductFieldConfig;
  name: string;
  index?: number;
  control: AddEditProductProps["cards"] extends never ? never : any;
  setValue: (name: Path<AddEditProductValues>, value: unknown, options?: Record<string, unknown>) => void;
  getValues: () => AddEditProductValues;
  trigger: (name?: Path<AddEditProductValues>) => Promise<boolean>;
  clearErrors: (name?: Path<AddEditProductValues>) => void;
  disabled: boolean;
  onFieldChange?: AddEditProductProps["onFieldChange"];
  dataOverride?: readonly GridValidRowModel[];
}): JSX.Element {
  const type = config.type as AddEditProductFieldType;
  const { errors } = useFormState({ control, name: name as Path<AddEditProductValues>, exact: true });
  const error = fieldErrorMessage(errors, name);
  const errorRef = useRef(error);
  errorRef.current = error;
  const configRef = useRef(config);
  configRef.current = config;
  const onFieldChangeRef = useRef(onFieldChange);
  onFieldChangeRef.current = onFieldChange;
  const indexStr = String(index ?? 0);
  const resolvedPercentToggleFieldName = config.percentToggleFieldName?.replaceAll("{index}", indexStr);

  const reportChange = useCallback((value: unknown): void => {
    const nextValue = eventValue(value);
    configRef.current.onChange?.(nextValue, name);
    onFieldChangeRef.current?.(name, nextValue);
    if (errorRef.current && !isEmpty(nextValue)) {
      if (type === AddEditProductFieldType.Number) {
        const numberValue = typeof nextValue === "number" ? nextValue : Number(nextValue);
        if (Number.isFinite(numberValue)
          && (configRef.current.minimum == null || numberValue >= configRef.current.minimum)
          && (configRef.current.maximum == null || numberValue <= configRef.current.maximum)
          && (!configRef.current.integer || Number.isInteger(numberValue))) {
          clearErrors(name as Path<AddEditProductValues>);
        }
      } else {
        clearErrors(name as Path<AddEditProductValues>);
      }
    }
  }, [name, type, clearErrors]);

  if (type === AddEditProductFieldType.Category) {
    const hasCustomData = Array.isArray(config.data) && config.data.length > 0;
    const data = (hasCustomData ? config.data : ROOT_PRODUCT_CATEGORY_OPTIONS) as readonly any[];
    const fetchOptions = async (parentId: number | null): Promise<any[]> => {
      if (parentId === null && data.length > 0) return [...data];
      if (config.fetchOptions) return config.fetchOptions(parentId);
      if (!hasCustomData) return getProductCategoriesByParentId(parentId);
      return data.filter((item) => (item.parentId ?? null) === parentId);
    };
    const resolveOptionId = (item: any): number =>
      config.getOptionId?.(item) ?? Number(item.categoryId ?? item.id);
    return (
      <Controller
        name={name as Path<AddEditProductValues>}
        control={control}
        render={({ field }) => (
          <div className={styles.categoryPicker}>
            <HierarchicalAutocompleteInput<any>
              value={Number(field.value ?? 0)}
              onChange={(nextId) => {
                field.onChange(nextId);
                const selected = config.getOptionById?.(nextId, data)
                  ?? (!hasCustomData ? getProductCategoryById(nextId) : undefined)
                  ?? data.find((item) => resolveOptionId(item) === nextId);
                if (config.displayPathName) {
                  setValue(
                    config.displayPathName as Path<AddEditProductValues>,
                    selected ? (config.getOptionPath?.(selected) ?? String(selected.fullPath ?? selected.name ?? "")) : "",
                    { shouldDirty: true },
                  );
                }
                reportChange(nextId);
              }}
              fetchOptions={fetchOptions as (parentId: number | null) => Promise<any[]>}
              getOptionId={resolveOptionId}
              getOptionName={(item) => config.getOptionName?.(item) ?? String(item.name ?? "")}
              getOptionPath={(item) => config.getOptionPath?.(item) ?? String(item.fullPath ?? item.name ?? "")}
              isOptionLeaf={(item) => config.isOptionLeaf?.(item) ?? Boolean(item.isEnd ?? item.isLeaf)}
              initialSelectedLabel={config.initialSelectedLabel ?? String(getPathValue(getValues(), config.displayPathName ?? "") ?? "")}
              initialParentId={config.initialParentId ?? null}
              label={config.label}
              placeholder={config.placeholder}
              disabled={disabled || Boolean(config.disabled)}
              required={config.required}
              error={Boolean(error)}
              helperText={error ?? config.helperText}
              dataTestIdPrefix={`product-category-${name.replaceAll(".", "-")}`}
            />
          </div>
        )}
      />
    );
  }

  if ([AddEditProductFieldType.Custom, AddEditProductFieldType.OpsCard].includes(type)) {
    return (
      <Controller
        name={name as Path<AddEditProductValues>}
        control={control}
        render={({ field }) => (
          <div className={styles.customField}>
            {config.render?.({ name, value: field.value, data: dataOverride ?? config.data, disabled: disabled || Boolean(config.disabled), error, onChange: (value) => { field.onChange(value); reportChange(value); }, setValue: (path, value) => setValue(path as Path<AddEditProductValues>, value, { shouldDirty: true }) }) ?? config.component}
            {error && <div role="alert" className={styles.customFieldError}>{error}</div>}
          </div>
        )}
      />
    );
  }

  if (type === AddEditProductFieldType.DataGrid) {
    return (
      <Controller
        name={name as Path<AddEditProductValues>}
        control={control}
        render={({ field }) => (
          <MemoDataGridField
            config={{ ...config, name }}
            value={field.value}
            data={dataOverride as readonly GridValidRowModel[] | undefined}
            disabled={disabled || Boolean(config.disabled)}
            error={error}
            onChange={(value) => { field.onChange(value); reportChange(value); }}
            setValue={(path, value) => setValue(path as Path<AddEditProductValues>, value, { shouldDirty: true })}
          />
        )}
      />
    );
  }

  const polyFormType = asFieldType(type);
  const resolvedCurrencyFieldName = typeof config.currencyFieldName === "string"
    ? config.currencyFieldName.replaceAll("{index}", indexStr)
    : undefined;
  const isFieldDisabled = disabled || Boolean(config.disabled);

  const polyFieldBase = useMemo(() => {
    if (!polyFormType) return null;
    const mapped = { ...config } as Record<string, unknown>;
    delete mapped.data;
    delete mapped.fullRow;
    delete mapped.minimum;
    delete mapped.maximum;
    delete mapped.integer;
    delete mapped.render;
    delete mapped.component;
    delete mapped.endpoint;
    delete mapped.fetchData;
    delete mapped.percentToggleFieldName;
    delete mapped.fetchOptions;
    delete mapped.lazyFetchOptions;
    delete mapped.getOptionId;
    delete mapped.getOptionName;
    delete mapped.getOptionPath;
    delete mapped.isOptionLeaf;
    delete mapped.getOptionById;
    delete mapped.displayPathName;
    delete mapped.initialSelectedLabel;
    delete mapped.initialParentId;
    delete mapped.onChange;
    delete mapped.helperText;
    const options = (config.data ?? config.options) as readonly AddEditProductOption[] | undefined;
    return {
      ...mapped,
      name,
      label: config.label,
      type: polyFormType,
      required: config.required,
      // Outer .schemaField already handles the 12-col span, so the inner PolyForm field should always fill 100% of it.
      gridSize: { xs: 12, sm: 12 },
      ...(resolvedCurrencyFieldName ? { currencyFieldName: resolvedCurrencyFieldName } : {}),
      ...(polyFormType === FieldType.Address
        ? {
            setValue: setValue as PolyFormProps<AddEditProductValues>["setValue"],
            trigger: trigger as PolyFormProps<AddEditProductValues>["trigger"],
          }
        : {}),
      options: options?.map((item) => ({ value: item.value, label: item.label, color: item.color })),
      ...(config.lazyFetchOptions ? { fetchOptions: config.lazyFetchOptions } : {}),
      disabled: isFieldDisabled,
      modifyFieldProps: (original: ControllerRenderProps<AddEditProductValues, Path<AddEditProductValues>>) => {
        const base = configRef.current.modifyFieldProps?.(original) ?? original;
        const priorOnChange = base.onChange;
        return {
          ...base,
          onChange: (...args: any[]) => {
            priorOnChange(...args);
            reportChange(args[0]);
          },
        };
      },
      ...(type === AddEditProductFieldType.Image ? {
        onImageChange: (value: string) => {
          configRef.current.onImageChange?.(value);
          reportChange(value);
        },
      } : {}),
    } as Record<string, unknown>;
  }, [polyFormType, config, name, resolvedCurrencyFieldName, isFieldDisabled, setValue, trigger, reportChange, type]);

  const staticPolyCards = useMemo<Array<FormCardConfig<AddEditProductValues>>>(
    () => (polyFieldBase ? [{ id: `field-${name}`, appearance: "embedded", sections: [{ fields: [polyFieldBase as unknown as FieldConfig<AddEditProductValues>] }] }] : []),
    [name, polyFieldBase],
  );

  if (!polyFormType || !polyFieldBase) return <div role="alert">Unsupported product field type: {String(config.type)}</div>;

  if (resolvedPercentToggleFieldName) {
    return (
      <PercentAwarePolyField
        name={name}
        percentToggleFieldName={resolvedPercentToggleFieldName}
        currencyFieldName={resolvedCurrencyFieldName}
        control={control}
        polyFieldBase={polyFieldBase}
        errors={errors}
        setValue={setValue}
        trigger={trigger}
        disabled={disabled}
      />
    );
  }

  return (
    <PolyForm<AddEditProductValues>
      cards={staticPolyCards}
      control={control}
      errors={errors}
      setValue={setValue as PolyFormProps<AddEditProductValues>["setValue"]}
      trigger={trigger as PolyFormProps<AddEditProductValues>["trigger"]}
      disabled={disabled}
    />
  );
});

const ProductCardFields = memo(function ProductCardFields({
  card,
  index,
  control,
  setValue,
  getValues,
  trigger,
  clearErrors,
  disabled,
  onFieldChange,
  data,
}: {
  card: AddEditProductCardConfig;
  index?: number;
  control: any;
  setValue: (name: Path<AddEditProductValues>, value: unknown, options?: Record<string, unknown>) => void;
  getValues: () => AddEditProductValues;
  trigger: (name?: Path<AddEditProductValues>) => Promise<boolean>;
  clearErrors: (name?: Path<AddEditProductValues>) => void;
  disabled: boolean;
  onFieldChange?: AddEditProductProps["onFieldChange"];
  data?: readonly GridValidRowModel[];
}): JSX.Element {
  return (
    <ProductDetailsCard title={card.title} subtitle={card.subtitle} icon={resolveIcon(card.icon)} testId={`product-edit-${card.id}-card`}>
      {card.repeatable ? (
        <RepeatableCardFields card={card} control={control} setValue={setValue} getValues={getValues} trigger={trigger} clearErrors={clearErrors} disabled={disabled} onFieldChange={onFieldChange} data={data} />
      ) : (
        card.sections.map((section, sectionIndex) => (
          <div className={styles.formSection} key={section.id ?? sectionIndex}>
            {section.title && <h4 className={styles.sectionTitle}>{section.title}</h4>}
            <SchemaFields fields={section.fields} index={index} control={control} setValue={setValue} getValues={getValues} trigger={trigger} clearErrors={clearErrors} disabled={disabled} onFieldChange={onFieldChange} data={data} />
          </div>
        ))
      )}
    </ProductDetailsCard>
  );
});

const SchemaFields = memo(function SchemaFields({ fields, index, ...props }: {
  fields: readonly AddEditProductFieldConfig[];
  index?: number;
  control: any;
  setValue: (name: Path<AddEditProductValues>, value: unknown, options?: Record<string, unknown>) => void;
  getValues: () => AddEditProductValues;
  trigger: (name?: Path<AddEditProductValues>) => Promise<boolean>;
  clearErrors: (name?: Path<AddEditProductValues>) => void;
  disabled: boolean;
  onFieldChange?: AddEditProductProps["onFieldChange"];
  data?: readonly GridValidRowModel[];
}): JSX.Element {
  return <div className={styles.schemaFields}>{fields.map((field, fieldIndex) => {
    const name = field.name.replaceAll("{index}", String(index ?? 0));
    const span = field.fullRow ? 12 : field.gridSize?.sm ?? 6;
    return <div
      className={styles.schemaField}
      data-field-type={field.type}
      data-full-row={field.fullRow ? "true" : undefined}
      style={{ "--product-field-span": span } as React.CSSProperties}
      key={`${name}-${fieldIndex}`}
    >
      <SchemaField {...props} config={field} name={name} index={index} dataOverride={field.type === AddEditProductFieldType.DataGrid ? props.data : undefined} />
    </div>;
  })}</div>;
});

function RepeatableCardFields({ card, control, setValue, getValues, trigger, clearErrors, disabled, onFieldChange, data }: {
  card: AddEditProductCardConfig;
  control: any;
  setValue: (name: Path<AddEditProductValues>, value: unknown, options?: Record<string, unknown>) => void;
  getValues: () => AddEditProductValues;
  trigger: (name?: Path<AddEditProductValues>) => Promise<boolean>;
  clearErrors: (name?: Path<AddEditProductValues>) => void;
  disabled: boolean;
  onFieldChange?: AddEditProductProps["onFieldChange"];
  data?: readonly GridValidRowModel[];
}): JSX.Element {
  const repeatable = card.repeatable!;
  const { fields, prepend, remove } = useFieldArray({ control, name: repeatable.path as Path<AddEditProductValues> });
  return <>
    <div className={styles.variantActions}>
      <span>{fields.length} {fields.length === 1 ? "variant" : "variants"}</span>
      <PolyFormActionButton type="button" appearance="secondary" startIcon={<AddIcon />} onClick={() => {
        const nextItem: Record<string, unknown> = {};
        card.sections.forEach((section) => section.fields.forEach((field) => {
          if (field.defaultValue !== undefined) setPathValue(nextItem, field.name.replace(`${repeatable.path}.{index}.`, ""), field.defaultValue);
        }));
        const current = getPathValue(getValues(), repeatable.path);
        const list = Array.isArray(current) ? [nextItem, ...current] : [nextItem];
        prepend(nextItem);
        onFieldChange?.(repeatable.path, list);
      }} disabled={disabled}>{repeatable.addLabel ?? "Add item"}</PolyFormActionButton>
    </div>
    {fields.map((item, index) => {
      const displayNumber = fields.length - index;
      return (
      <section className={`${detailStyles.variant} ${detailStyles.variantExpanded} ${styles.repeatableItem}`} key={item.id}>
        <div className={styles.variantFormHeader}>
          <h4>{(repeatable.itemTitle ?? "Item {index}").replace("{index}", String(displayNumber))}</h4>
          {fields.length > (repeatable.minItems ?? 0) && <PolyFormActionButton type="button" appearance="secondary" variant="outlined" size="small" startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />} onClick={() => {
            const current = getPathValue(getValues(), repeatable.path);
            remove(index);
            if (Array.isArray(current)) {
              onFieldChange?.(repeatable.path, current.filter((_, i) => i !== index));
            }
          }} disabled={disabled} className={styles.variantRemoveButton} aria-label={`Remove item ${displayNumber}`}>Remove</PolyFormActionButton>}
        </div>
        {card.sections.map((section, sectionIndex) => <div className={styles.formSection} key={section.id ?? sectionIndex}>
          {section.title && <h4 className={styles.sectionTitle}>{section.title}</h4>}
          <SchemaFields fields={section.fields} index={index} control={control} setValue={setValue} getValues={getValues} trigger={trigger} clearErrors={clearErrors} disabled={disabled} onFieldChange={onFieldChange} data={data} />
        </div>)}
      </section>
      );
    })}
  </>;
}

/** Schema driven editor. Product structure, data, field types, and validation rules are caller supplied. */
export function AddEditProduct({
  cards,
  mode = "add",
  initialValues,
  onSubmit,
  onCancel,
  onFieldChange,
  disabled = false,
  submitLabel = mode === "edit" ? "Save product changes" : "Create product",
  cancelLabel = "Cancel",
  successMessage,
  errorMessage,
  testData,
  onCustomConsoleLog,
  testId = "add-edit-product",
}: Readonly<AddEditProductProps>): JSX.Element {
  const [submitting, setSubmitting] = useState(false);
  const [fillingTestData, setFillingTestData] = useState(false);
  const onFieldChangeRef = useRef(onFieldChange);
  onFieldChangeRef.current = onFieldChange;
  const onCustomConsoleLogRef = useRef(onCustomConsoleLog);
  onCustomConsoleLogRef.current = onCustomConsoleLog;
  const schemaKey = useMemo(() => JSON.stringify(cards.map((card) => ({
    id: card.id,
    repeatable: card.repeatable,
    sections: card.sections.map((section) => section.fields.map(({ name, type, defaultValue, required, minimum, maximum, integer }) => ({ name, type, defaultValue, required, minimum, maximum, integer }))),
  }))), [cards]);
  const defaults = useMemo(() => mergeValues(buildDefaultValues(cards), initialValues), [schemaKey, initialValues]);
  const { control, clearErrors, getValues, reset, setError, setValue, trigger } = useForm<AddEditProductValues>({ defaultValues: defaults });
  const stableOnFieldChange = useCallback((name: string, value: unknown) => {
    onFieldChangeRef.current?.(name, value);
    onCustomConsoleLogRef.current?.({ name, value, values: getValues() }, "field-change");
  }, [getValues]);

  useEffect(() => reset(defaults), [defaults, reset]);

  const fillTestData = async (): Promise<void> => {
    if (!testData) return;
    const values = cloneTestData(testData, cards);
    reset(values);
    clearErrors();
    onCustomConsoleLogRef.current?.(values, "fill-test-data");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    clearErrors();
    const values = getValues();
    if (!validateForm(values, cards, setError)) return;
    setSubmitting(true);
    try {
      onCustomConsoleLogRef.current?.(values, "submit");
      await onSubmit?.(values);
      toast.success(successMessage ?? (mode === "edit" ? "Product changes saved successfully." : "Product created successfully."));
    } catch {
      toast.error(errorMessage ?? "Could not save this product. Review the form and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormClickCapture = (event: React.MouseEvent<HTMLFormElement>): void => {
    const target = (event.target as HTMLElement | null)?.closest("button, [role='button'], input, select, textarea, a");
    if (!target || !onCustomConsoleLogRef.current) return;
    const label = target.getAttribute("aria-label") || target.getAttribute("name") || target.textContent?.trim()?.slice(0, 48) || target.tagName.toLowerCase();
    onCustomConsoleLogRef.current({ element: target.tagName.toLowerCase(), label, values: getValues() }, "click");
  };

  return (
    <section className={styles.root} data-test-id={testId}>
      <form onClickCapture={handleFormClickCapture} onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className={styles.topActions}>
          {testData && <PolyFormFillTestDataButton onClick={fillTestData} onLoadingChange={setFillingTestData} disabled={disabled || submitting} data-test-id={`${testId}-fill-test-data`} />}
          {onCancel && <PolyFormActionButton type="button" appearance="secondary" onClick={() => { onCustomConsoleLogRef.current?.(getValues(), "cancel"); onCancel(); }} disabled={disabled || submitting || fillingTestData} data-test-id={`${testId}-cancel`}>{cancelLabel}</PolyFormActionButton>}
          <PolyFormActionButton type="submit" appearance="green" startIcon={mode === "add" ? <AddIcon /> : undefined} disabled={disabled || submitting || fillingTestData} data-test-id="product-submit">{submitting ? "Saving…" : submitLabel}</PolyFormActionButton>
        </div>
        {cards.map((card) => <ProductCardFields
          key={card.id}
          card={card}
          control={control}
          setValue={setValue as (name: Path<AddEditProductValues>, value: unknown, options?: Record<string, unknown>) => void}
          getValues={getValues}
          trigger={trigger as (name?: Path<AddEditProductValues>) => Promise<boolean>}
          clearErrors={clearErrors}
          disabled={disabled || submitting || fillingTestData}
          onFieldChange={stableOnFieldChange}
          data={card.data}
        />)}
      </form>
    </section>
  );
}

export default AddEditProduct;
