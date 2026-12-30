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
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import { PickupLocationGrid, type PickupLocationGridProps, type PickupLocationStockEntry } from "../FulfillmentCenters/PickupLocationGrid";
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

export type {
  AddEditProductValues,
  AddEditProductOption,
  AddEditProductDataGridQuery,
  AddEditProductDataGridResult,
  ProductFormFieldContext,
  AddEditProductFieldConfig,
  AddEditProductSectionConfig,
  AddEditProductCardConfig,
} from "./productTypes";
import type { OpsAddEditFormProps } from "../../models";
import type {
  AddEditProductValues,
  AddEditProductOption,
  AddEditProductFieldConfig,
  AddEditProductCardConfig,
} from "./productTypes";

export interface AddEditProductProps extends OpsAddEditFormProps<AddEditProductValues, AddEditProductCardConfig> {
  /** Props forwarded to the built-in PickupLocationGrid rendered for DataGrid fields. */
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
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
  [AddEditProductFieldType.LeadLabels]: FieldType.MultiSelect,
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

const PICKUP_LOCATION_PAGE_SIZE_OPTIONS = [10, 25, 50];
const DEFAULT_PICKUP_LOCATION_ACTION_BUTTONS = {
  showView: false,
  showEdit: false,
  showDelete: false,
  showDeactivate: false,
  showShare: false,
} as const;
const DEFAULT_PICKUP_LOCATION_LAYOUT = {
  embedded: true,
  embeddedFrame: false,
  height: "min(650px, 65vh)",
  minHeight: 0,
  columnHeaderHeight: 72,
  workspacePadding: "none",
} as const;

function AddEditProductPickupLocationGrid({
  config,
  value,
  disabled,
  onChange,
  pickupLocationGridProps,
}: {
  config: AddEditProductFieldConfig;
  value: unknown;
  disabled: boolean;
  onChange: (value: unknown) => void;
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
}): JSX.Element {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [serverRows, setServerRows] = useState<GridValidRowModel[]>([]);
  const [rowCount, setRowCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchDataRef = useRef(config.fetchData);
  fetchDataRef.current = config.fetchData;
  const queryKey = useMemo(
    () => JSON.stringify({ paginationModel, filterModel, sortModel }),
    [paginationModel, filterModel, sortModel],
  );

  useEffect(() => {
    const fn = fetchDataRef.current;
    if (!fn) return undefined;
    let active = true;
    setLoading(true);
    void fn({
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
      filterModel,
      sortModel,
    })
      .then((result) => {
        if (!active) return;
        setServerRows([...result.rows]);
        setRowCount(result.rowCount);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [queryKey]);

  const stock = (value ?? {}) as Record<string, PickupLocationStockEntry>;
  const handlePaginationModelChange = useCallback((model: GridPaginationModel) => {
    setPaginationModel((current) =>
      current.page === model.page && current.pageSize === model.pageSize ? current : model,
    );
  }, []);
  const handleFilterModelChange = useCallback((model: SuperDataGridFilterModel) => {
    setPaginationModel((current) => (current.page === 0 ? current : { ...current, page: 0 }));
    setFilterModel((current) => (JSON.stringify(current) === JSON.stringify(model) ? current : model));
  }, []);
  const handleSortModelChange = useCallback((model: GridSortModel) => {
    setSortModel((current) => (JSON.stringify(current) === JSON.stringify(model) ? current : model));
  }, []);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const handleStockChange = useCallback((nextStock: Record<string, PickupLocationStockEntry>) => {
    onChangeRef.current(nextStock);
  }, []);

  const columnsConfig = useMemo(
    () => ({
      visibleColumns: config.columns ?? pickupLocationGridProps?.columnsConfig?.visibleColumns ?? pickupLocationGridProps?.visibleColumns,
      additionalColumns: pickupLocationGridProps?.columnsConfig?.additionalColumns ?? pickupLocationGridProps?.additionalColumns,
    }),
    [config.columns, pickupLocationGridProps?.columnsConfig?.visibleColumns, pickupLocationGridProps?.visibleColumns, pickupLocationGridProps?.columnsConfig?.additionalColumns, pickupLocationGridProps?.additionalColumns],
  );
  const inventoryConfig = useMemo(
    () => ({
      dialog: pickupLocationGridProps?.inventory?.dialog ?? pickupLocationGridProps?.inventoryDialog,
      endpoints: config.inventoryEndpoints ?? pickupLocationGridProps?.inventory?.endpoints ?? pickupLocationGridProps?.inventoryEndpoints,
    }),
    [config.inventoryEndpoints, pickupLocationGridProps?.inventory?.dialog, pickupLocationGridProps?.inventoryDialog, pickupLocationGridProps?.inventory?.endpoints, pickupLocationGridProps?.inventoryEndpoints],
  );
  const stockConfig = useMemo(
    () => ({
      stockMap: stock,
      onStockChange: handleStockChange,
      readOnly: disabled,
    }),
    [stock, handleStockChange, disabled],
  );
  const queryConfig = useMemo(
    () => ({
      paginationMode: "server" as const,
      paginationModel,
      onPaginationModelChange: handlePaginationModelChange,
      rowCount,
      pageSizeOptions: PICKUP_LOCATION_PAGE_SIZE_OPTIONS,
      filterMode: "server" as const,
      filterModel,
      onFilterModelChange: handleFilterModelChange,
      sortingMode: "server" as const,
      sortModel,
      onSortModelChange: handleSortModelChange,
    }),
    [paginationModel, handlePaginationModelChange, rowCount, filterModel, handleFilterModelChange, sortModel, handleSortModelChange],
  );
  const toolbarConfig = useMemo(
    () => ({
      disableFilter: config.disableFilter ?? pickupLocationGridProps?.disableFilter,
      disableDensity: config.disableDensity ?? pickupLocationGridProps?.disableDensity,
      disableExport: config.disableExport ?? pickupLocationGridProps?.disableExport,
      disableColumns: config.disableColumns ?? pickupLocationGridProps?.disableColumns,
      disableViews: config.disableViews ?? pickupLocationGridProps?.disableViews,
      showAllView: false,
      ...config.toolbar,
      ...pickupLocationGridProps?.toolbar,
    }),
    [config.disableFilter, config.disableDensity, config.disableExport, config.disableColumns, config.disableViews, config.toolbar, pickupLocationGridProps?.disableFilter, pickupLocationGridProps?.disableDensity, pickupLocationGridProps?.disableExport, pickupLocationGridProps?.disableColumns, pickupLocationGridProps?.disableViews, pickupLocationGridProps?.toolbar],
  );

  return (
    <PickupLocationGrid
      rows={serverRows}
      loading={loading}
      columnsConfig={columnsConfig}
      inventory={inventoryConfig}
      stock={stockConfig}
      query={queryConfig}
      actionButtons={config.actionButtons ?? pickupLocationGridProps?.actionButtons ?? DEFAULT_PICKUP_LOCATION_ACTION_BUTTONS}
      toolbar={toolbarConfig}
      layout={DEFAULT_PICKUP_LOCATION_LAYOUT}
      {...pickupLocationGridProps}
      dataTestId={config.dataTestId ?? pickupLocationGridProps?.dataTestId ?? "product-pickup-location-grid"}
    />
  );
}

const MemoDataGridField = memo(function MemoDataGridField({
  config,
  value,
  data,
  disabled,
  error,
  onChange,
  setValue,
  pickupLocationGridProps,
}: {
  config: AddEditProductFieldConfig;
  value: unknown;
  data: readonly unknown[] | undefined;
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
}): JSX.Element {
  const content = config.render?.({
    name: config.name,
    value,
    data: data ?? config.data,
    fetchData: config.fetchData,
    disabled,
    error,
    onChange,
    setValue,
  }) ?? config.component ?? (
    <AddEditProductPickupLocationGrid
      config={config}
      value={value}
      disabled={disabled}
      onChange={onChange}
      pickupLocationGridProps={pickupLocationGridProps}
    />
  );
  const gridTestId = config.dataTestId ?? `product-data-grid-${config.name}`;
  return <div className={styles.dataGridField} data-test-id={`${gridTestId}-field`} data-testid={`${gridTestId}-field`}>{content}{error && <div role="alert" className={styles.gridError}>{error}</div>}</div>;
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
  pickupLocationGridProps,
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
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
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
          <div
            className={styles.categoryPicker}
            data-testid={config.dataTestId ?? `product-field-${name}-category`}
            data-test-id={config.dataTestId ?? `product-field-${name}-category`}
          >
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
              dataTestIdPrefix={config.inputTestId?.replaceAll("{index}", indexStr) ?? `product-category-${name.replaceAll(".", "-")}`}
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
            pickupLocationGridProps={pickupLocationGridProps}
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
        const currentConfig = configRef.current;
        const fallbackFieldTestId = currentConfig.dataTestId?.replaceAll("{index}", indexStr) ?? `product-field-${name.replaceAll(".", "-")}`;
        const inputTestId = currentConfig.inputTestId?.replaceAll("{index}", indexStr) ?? `${fallbackFieldTestId}-input`;
        const labelTestId = currentConfig.labelTestId?.replaceAll("{index}", indexStr) ?? `${fallbackFieldTestId}-label`;
        const extended = base as typeof base & {
          inputProps?: Record<string, unknown>;
          InputLabelProps?: Record<string, unknown>;
        };
        return {
          ...base,
          onChange: (...args: any[]) => {
            priorOnChange(...args);
            reportChange(args[0]);
          },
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
        } as typeof base;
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
  pickupLocationGridProps,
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
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
}): JSX.Element {
  return (
    <ProductDetailsCard title={card.title} subtitle={card.subtitle} icon={resolveIcon(card.icon)} testId={card.dataTestId ?? `product-edit-${card.id}-card`}>
      {card.repeatable ? (
        <RepeatableCardFields card={card} control={control} setValue={setValue} getValues={getValues} trigger={trigger} clearErrors={clearErrors} disabled={disabled} onFieldChange={onFieldChange} data={data} pickupLocationGridProps={pickupLocationGridProps} />
      ) : (
        card.sections.map((section, sectionIndex) => (
          <div className={styles.formSection} key={section.id ?? sectionIndex}>
            {section.title && <h4 className={styles.sectionTitle}>{section.title}</h4>}
            <SchemaFields fields={section.fields} index={index} control={control} setValue={setValue} getValues={getValues} trigger={trigger} clearErrors={clearErrors} disabled={disabled} onFieldChange={onFieldChange} data={data} pickupLocationGridProps={pickupLocationGridProps} />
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
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
}): JSX.Element {
  return <div className={styles.schemaFields}>{fields.map((field, fieldIndex) => {
    const name = field.name.replaceAll("{index}", String(index ?? 0));
    const span = field.fullRow ? 12 : field.gridSize?.sm ?? 6;
    const resolvedFieldTestId = field.dataTestId?.replaceAll("{index}", String(index ?? 0)) ?? `product-field-${name}`;
    return <div
      className={styles.schemaField}
      data-field-type={field.type}
      data-testid={resolvedFieldTestId}
      data-test-id={resolvedFieldTestId}
      data-full-row={field.fullRow ? "true" : undefined}
      style={{ "--product-field-span": span } as React.CSSProperties}
      key={`${name}-${fieldIndex}`}
    >
      <SchemaField {...props} config={field} name={name} index={index} dataOverride={field.type === AddEditProductFieldType.DataGrid ? props.data : undefined} />
    </div>;
  })}</div>;
});

function RepeatableCardFields({ card, control, setValue, getValues, trigger, clearErrors, disabled, onFieldChange, data, pickupLocationGridProps }: {
  card: AddEditProductCardConfig;
  control: any;
  setValue: (name: Path<AddEditProductValues>, value: unknown, options?: Record<string, unknown>) => void;
  getValues: () => AddEditProductValues;
  trigger: (name?: Path<AddEditProductValues>) => Promise<boolean>;
  clearErrors: (name?: Path<AddEditProductValues>) => void;
  disabled: boolean;
  onFieldChange?: AddEditProductProps["onFieldChange"];
  data?: readonly GridValidRowModel[];
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
}): JSX.Element {
  const repeatable = card.repeatable!;
  const { fields, prepend, remove } = useFieldArray({ control, name: repeatable.path as Path<AddEditProductValues> });
  return <>
    <div className={styles.variantActions}>
      <span data-testid={`${card.dataTestId ?? `product-edit-${card.id}-card`}-count`}>{fields.length} {fields.length === 1 ? "variant" : "variants"}</span>
      <PolyFormActionButton type="button" appearance="secondary" startIcon={<AddIcon />} data-testid={`${card.dataTestId ?? `product-edit-${card.id}-card`}-add`} onClick={() => {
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
      const itemPrefix = `${card.dataTestId ?? `product-edit-${card.id}-card`}-item-${index}`;
      return (
      <section className={`${detailStyles.variant} ${detailStyles.variantExpanded} ${styles.repeatableItem}`} key={item.id} data-testid={itemPrefix}>
        <div className={styles.variantFormHeader}>
          <h4 data-testid={`${itemPrefix}-title`}>{(repeatable.itemTitle ?? "Item {index}").replace("{index}", String(displayNumber))}</h4>
          {fields.length > (repeatable.minItems ?? 0) && <PolyFormActionButton type="button" appearance="secondary" variant="outlined" size="small" startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />} data-testid={`${itemPrefix}-remove`} onClick={() => {
            const current = getPathValue(getValues(), repeatable.path);
            remove(index);
            if (Array.isArray(current)) {
              onFieldChange?.(repeatable.path, current.filter((_, i) => i !== index));
            }
          }} disabled={disabled} className={styles.variantRemoveButton} aria-label={`Remove item ${displayNumber}`}>Remove</PolyFormActionButton>}
        </div>
        {card.sections.map((section, sectionIndex) => <div className={styles.formSection} key={section.id ?? sectionIndex}>
          {section.title && <h4 className={styles.sectionTitle} data-testid={`${itemPrefix}-section-${section.id ?? sectionIndex}-title`}>{section.title}</h4>}
          <SchemaFields fields={section.fields} index={index} control={control} setValue={setValue} getValues={getValues} trigger={trigger} clearErrors={clearErrors} disabled={disabled} onFieldChange={onFieldChange} data={data} pickupLocationGridProps={pickupLocationGridProps} />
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
  pickupLocationGridProps,
  testId = "add-edit-product",
  className,
  style,
  disabledBgCard = false,
}: Readonly<AddEditProductProps>): JSX.Element {
  const [submitting, setSubmitting] = useState(false);
  const [fillingTestData, setFillingTestData] = useState(false);
  const onFieldChangeRef = useRef(onFieldChange);
  onFieldChangeRef.current = onFieldChange;
  const schemaKey = useMemo(() => JSON.stringify(cards.map((card) => ({
    id: card.id,
    repeatable: card.repeatable,
    sections: card.sections.map((section) => section.fields.map(({ name, type, defaultValue, required, minimum, maximum, integer }) => ({ name, type, defaultValue, required, minimum, maximum, integer }))),
  }))), [cards]);
  const defaults = useMemo(() => mergeValues(buildDefaultValues(cards), initialValues), [schemaKey, initialValues]);
  const { control, clearErrors, getValues, reset, setError, setValue, trigger } = useForm<AddEditProductValues>({ defaultValues: defaults });
  const stableOnFieldChange = useCallback((name: string, value: unknown) => {
    onFieldChangeRef.current?.(name, value);
  }, [getValues]);

  useEffect(() => reset(defaults), [defaults, reset]);

  const fillTestData = async (): Promise<void> => {
    if (!testData) return;
    const values = cloneTestData(testData, cards);
    reset(values);
    clearErrors();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    clearErrors();
    const values = getValues();
    if (!validateForm(values, cards, setError)) return;
    setSubmitting(true);
    try {
      await onSubmit?.(values);
      toast.success(successMessage ?? (mode === "edit" ? "Product changes saved successfully." : "Product created successfully."));
    } catch {
      toast.error(errorMessage ?? "Could not save this product. Review the form and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={`${styles.root} ${disabledBgCard ? `${detailStyles.rootDisabledBgCard} ops-disabled-bg-card` : ""} ${className ?? ""}`.trim()}
      style={style}
      data-test-id={testId}
      data-testid={testId}
    >
      <form onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className={styles.topActions}>
          {testData && <PolyFormFillTestDataButton onClick={fillTestData} onLoadingChange={setFillingTestData} disabled={disabled || submitting} data-test-id={`${testId}-fill-test-data`} data-testid={`${testId}-fill-test-data`} />}
          {onCancel && <PolyFormActionButton type="button" appearance="secondary" onClick={onCancel} disabled={disabled || submitting || fillingTestData} data-test-id={`${testId}-cancel`} data-testid={`${testId}-cancel`}>{cancelLabel}</PolyFormActionButton>}
          <PolyFormActionButton type="submit" appearance="green" startIcon={mode === "add" ? <AddIcon /> : undefined} disabled={disabled || submitting || fillingTestData} data-test-id={`${testId}-submit`} data-testid={`${testId}-submit`}>{submitting ? "Saving…" : submitLabel}</PolyFormActionButton>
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
          pickupLocationGridProps={pickupLocationGridProps}
        />)}
      </form>
    </section>
  );
}

export default AddEditProduct;
