import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GridRowId, GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import {
  CheckboxInput,
  FieldType,
  ImageUploadInput,
  PolyForm,
  WebsiteProjectEditor,
  type FieldConfig,
  type PolyFormProps,
  type WebsiteProject,
} from "@simplishelf/polyform";
import { AppButton } from "@simplishelf/polyform/mui";
import { useForm } from "react-hook-form";
import { OpsText } from "../Primitives/typography";
import { ProductGrid, type ProductGridProps } from "../Products/ProductGrid";
import { OpsPressable } from "../Primitives/inputs";
import { resolveOpsIcon } from "../../utils/iconResolver";
import OpsFormCard from "./OpsFormCard";
import { PolyFormActionButton } from "./PolyFormCards";
import styles from "../../styles/content.module.scss";

const ControlledWebTemplateFields = ({
  id,
  fields,
  data,
  disabled,
  onFieldChange,
}: {
  id: string;
  fields: FieldConfig<AddEditWebTemplateData>[];
  data: AddEditWebTemplateData;
  disabled: boolean;
  onFieldChange: AddEditWebTemplateProps["onFieldChange"];
}): JSX.Element => {
  const { control, formState: { errors }, getValues, setValue, trigger, watch } = useForm<AddEditWebTemplateData>({
    defaultValues: data,
  });
  const syncingExternalData = useRef(false);
  const cards = useMemo(() => [{
    id,
    appearance: "embedded" as const,
    sections: [{ fields }],
  }], [fields, id]);

  useEffect(() => {
    const subscription = watch((values, event) => {
      if (syncingExternalData.current || !event.name) return;
      const fieldName = event.name as keyof AddEditWebTemplateData;
      if (!fields.some((field) => "name" in field && field.name === event.name)) return;
      const value = (values as Partial<AddEditWebTemplateData>)[fieldName];
      const previousValue = data[fieldName];
      if (value === undefined || JSON.stringify(value) === JSON.stringify(previousValue)) return;
      onFieldChange(
        fieldName,
        value as AddEditWebTemplateData[keyof AddEditWebTemplateData],
      );
    });
    return () => subscription.unsubscribe();
  }, [data, fields, onFieldChange, watch]);

  useEffect(() => {
    syncingExternalData.current = true;
    for (const field of fields) {
      if (!("name" in field)) continue;
      const fieldName = field.name;
      const nextValue = (data as unknown as Record<string, unknown>)[fieldName];
      const currentValue = getValues(fieldName);
      if (JSON.stringify(currentValue) !== JSON.stringify(nextValue)) {
        setValue(fieldName, nextValue as never, { shouldDirty: false, shouldTouch: false, shouldValidate: false });
      }
    }
    syncingExternalData.current = false;
  }, [data, fields, getValues, setValue]);

  return (
    <PolyForm<AddEditWebTemplateData>
      cards={cards}
      control={control as PolyFormProps<AddEditWebTemplateData>["control"]}
      errors={errors as PolyFormProps<AddEditWebTemplateData>["errors"]}
      setValue={setValue as PolyFormProps<AddEditWebTemplateData>["setValue"]}
      trigger={trigger as PolyFormProps<AddEditWebTemplateData>["trigger"]}
      disabled={disabled}
    />
  );
};

const removeLogoButtonSx = {
  color: "#b91c1c !important",
  borderColor: "#fca5a5 !important",
  backgroundColor: "#fff !important",
  "& .MuiSvgIcon-root": {
    color: "#b91c1c !important",
  },
  "&:hover": {
    backgroundColor: "#fef2f2 !important",
    borderColor: "#ef4444 !important",
    color: "#991b1b !important",
  },
} as const;

export type WebTemplateThemeMode = "SYSTEM" | "LIGHT" | "DARK";

export interface AddEditWebTemplateOption {
  value: string | number;
  label: string;
}

export interface AddEditWebTemplateProductOption {
  id: number;
  label: string;
}

export interface AddEditWebTemplateData {
  templateName: string;
  domain: string;
  logoUrl: string;
  isPublished: boolean;
  notes: string;
  productIds: readonly number[];
  paymentMethods: readonly string[];
  filterOptions: readonly string[];
  sortOptions: readonly string[];
  themeColor: string;
  themeMode: WebTemplateThemeMode;
  themeToggleEnabled: boolean;
  websiteProject: WebsiteProject;
  previewValues?: Readonly<Record<string, string>>;
}

export interface AddEditWebTemplatePaymentPlatform {
  id: string;
  name: string;
  description: string;
  badge: string;
  accentColor: string;
  methods: readonly AddEditWebTemplateOption[];
}

export interface AddEditWebTemplateOptions {
  paymentMethods: readonly AddEditWebTemplateOption[];
  /** Optional grouped platform definitions for the 2-step payment platform → methods selector. */
  paymentPlatforms?: readonly AddEditWebTemplatePaymentPlatform[];
  filterOptions: readonly AddEditWebTemplateOption[];
  sortOptions: readonly AddEditWebTemplateOption[];
  themeModes: readonly { value: WebTemplateThemeMode; label: string }[];
  products: readonly AddEditWebTemplateProductOption[];
}

export interface AddEditWebTemplateLabels {
  title: string;
  subtitle: string;
  identityTitle: string;
  identitySubtitle: string;
  logoUrl: string;
  domain: string;
  checkAvailability: string;
  templateName: string;
  publishImmediately: string;
  controlsTitle: string;
  controlsSubtitle: string;
  paymentMethods: string;
  filterOptions: string;
  sortOptions: string;
  themeTitle: string;
  themeColor: string;
  themeMode: string;
  themeToggleEnabled: string;
  websiteProjectTitle: string;
  websiteProjectSubtitle: string;
  productsTitle: string;
  productsSubtitle: string;
  products: string;
  notesTitle: string;
  notesSubtitle: string;
  notes: string;
  save: string;
  saving: string;
  fillTestData?: string;
}

export interface AddEditWebTemplateProps {
  data: AddEditWebTemplateData;
  options: AddEditWebTemplateOptions;
  labels: AddEditWebTemplateLabels;
  /** Optional ProductGrid rows for selecting products shown in this storefront. */
  productRows?: readonly GridValidRowModel[];
  /** Optional full ProductGrid props (endpoints, variantDetails, filterFields, etc.) for server-backed catalogs. */
  productGridProps?: Partial<ProductGridProps>;
  onFieldChange: <K extends keyof AddEditWebTemplateData>(
    field: K,
    value: AddEditWebTemplateData[K],
  ) => void;
  onCheckDomain?: (domain: string) => void;
  onFillTestData?: () => void;
  onSave?: (data: AddEditWebTemplateData) => void;
  disabled?: boolean;
  saving?: boolean;
}

/** OpsCards-styled editor for storefront identity, controls, products, and website project files. */
export function AddEditWebTemplate({
  data,
  options,
  labels,
  productRows = [],
  productGridProps,
  onFieldChange,
  onCheckDomain,
  onFillTestData,
  onSave,
  disabled = false,
  saving = false,
}: Readonly<AddEditWebTemplateProps>): JSX.Element {
  const handleRemoveLogo = useCallback(() => {
    onFieldChange("logoUrl", "");
  }, [onFieldChange]);

  const paymentPlatforms = options.paymentPlatforms ?? [];
  const hasPlatforms = paymentPlatforms.length > 0;
  const domainFields = useMemo<FieldConfig<AddEditWebTemplateData>[]>(() => [{
    name: "domain",
    label: labels.domain,
    type: FieldType.Url,
    required: true,
    disabled,
    placeholder: "northstar or northstar.surge.sh",
    gridSize: { xs: 12, sm: 12 },
  }], [disabled, labels.domain]);
  const identityFields = useMemo<FieldConfig<AddEditWebTemplateData>[]>(() => [
    { name: "templateName", label: labels.templateName, type: FieldType.Text, required: true, disabled },
    { name: "isPublished", label: labels.publishImmediately, type: FieldType.Checkbox, disabled, gridSize: { xs: 12, sm: 6 } },
  ], [disabled, labels.publishImmediately, labels.templateName]);
  const controlFields = useMemo<FieldConfig<AddEditWebTemplateData>[]>(() => [
    ...(!hasPlatforms ? [{
      name: "paymentMethods" as const,
      label: labels.paymentMethods,
      type: FieldType.MultiSelect,
      options: options.paymentMethods.map((option) => ({ ...option })),
      disabled,
      placeholder: "Select payment methods...",
    }] : []),
    {
      name: "filterOptions",
      label: labels.filterOptions,
      type: FieldType.MultiSelect,
      options: options.filterOptions.map((option) => ({ ...option })),
      disabled,
      placeholder: "Select catalog filters...",
    },
    {
      name: "sortOptions",
      label: labels.sortOptions,
      type: FieldType.MultiSelect,
      options: options.sortOptions.map((option) => ({ ...option })),
      disabled,
      placeholder: "Select sort options...",
    },
    { name: "themeColor", label: labels.themeColor, type: FieldType.Color, disabled },
    {
      name: "themeMode",
      label: labels.themeMode,
      type: FieldType.Select,
      options: options.themeModes.map((option) => ({ ...option })),
      disabled,
    },
    { name: "themeToggleEnabled", label: labels.themeToggleEnabled, type: FieldType.Checkbox, disabled },
  ], [disabled, hasPlatforms, labels.filterOptions, labels.paymentMethods, labels.themeColor, labels.themeMode, labels.themeToggleEnabled, labels.sortOptions, options.filterOptions, options.paymentMethods, options.sortOptions, options.themeModes]);
  const notesFields = useMemo<FieldConfig<AddEditWebTemplateData>[]>(() => [{
    name: "notes",
    label: labels.notes,
    type: FieldType.Textarea,
    rows: 4,
    disabled,
    gridSize: { xs: 12, sm: 12 },
  }], [disabled, labels.notes]);

  const initialPlatformIds = useMemo(() => {
    if (!hasPlatforms) return [];
    const selectedSet = new Set(data.paymentMethods);
    const matched = paymentPlatforms
      .filter((platform) => platform.methods.some((method) => selectedSet.has(String(method.value))))
      .map((platform) => platform.id);
    return matched.length > 0 ? matched : [paymentPlatforms[0].id];
  }, [data.paymentMethods, hasPlatforms, paymentPlatforms]);

  const [enabledPlatformIds, setEnabledPlatformIds] = useState<string[]>(initialPlatformIds);

  const selectedMethodSet = useMemo(() => new Set(data.paymentMethods), [data.paymentMethods]);

  const handleTogglePlatform = useCallback(
    (platform: AddEditWebTemplatePaymentPlatform) => {
      if (disabled) return;
      const isEnabled = enabledPlatformIds.includes(platform.id);
      if (isEnabled) {
        setEnabledPlatformIds((prev) => prev.filter((id) => id !== platform.id));
        const platformMethodValues = new Set(platform.methods.map((method) => String(method.value)));
        onFieldChange(
          "paymentMethods",
          data.paymentMethods.filter((method) => !platformMethodValues.has(method)),
        );
      } else {
        setEnabledPlatformIds((prev) => [...prev, platform.id]);
      }
    },
    [data.paymentMethods, disabled, enabledPlatformIds, onFieldChange],
  );

  const handleToggleMethod = useCallback(
    (methodValue: string) => {
      if (disabled) return;
      if (selectedMethodSet.has(methodValue)) {
        onFieldChange(
          "paymentMethods",
          data.paymentMethods.filter((item) => item !== methodValue),
        );
      } else {
        onFieldChange("paymentMethods", [...data.paymentMethods, methodValue]);
      }
    },
    [data.paymentMethods, disabled, onFieldChange, selectedMethodSet],
  );

  const handleSelectAllPlatformMethods = useCallback(
    (platform: AddEditWebTemplatePaymentPlatform) => {
      if (disabled) return;
      const nextSet = new Set(data.paymentMethods);
      for (const method of platform.methods) {
        nextSet.add(String(method.value));
      }
      onFieldChange("paymentMethods", Array.from(nextSet));
    },
    [data.paymentMethods, disabled, onFieldChange],
  );

  const handleClearPlatformMethods = useCallback(
    (platform: AddEditWebTemplatePaymentPlatform) => {
      if (disabled) return;
      const removeSet = new Set(platform.methods.map((method) => String(method.value)));
      onFieldChange(
        "paymentMethods",
        data.paymentMethods.filter((item) => !removeSet.has(item)),
      );
    },
    [data.paymentMethods, disabled, onFieldChange],
  );

  return (
    <section className={styles.webTemplateForm} aria-label={labels.title}>
      {(onFillTestData || onSave) && (
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10, width: "100%", marginBottom: 4, flexWrap: "wrap" }}>
          {onFillTestData && (
            <AppButton
              variant="outlined"
              type="button"
              startIcon={resolveOpsIcon("autoFix")}
              disabled={disabled || saving}
              onClick={onFillTestData}
              data-testid="web-template-fill-test-data"
              sx={{
                borderColor: "#b8d9c9",
                color: "#087d70",
                backgroundColor: "#ffffff",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "8px",
                px: 2,
                py: 1,
                "&:hover": {
                  borderColor: "#087d70",
                  backgroundColor: "#eef8f3",
                },
                "&.Mui-disabled": {
                  borderColor: "#dce9df",
                  color: "#94a3b8",
                },
              }}
            >
              {labels.fillTestData ?? "Fill test data"}
            </AppButton>
          )}
          {onSave && (
            <AppButton
              variant="contained"
              type="button"
              startIcon={resolveOpsIcon("save")}
              disabled={disabled || saving}
              onClick={() => onSave(data)}
              sx={{
                backgroundColor: "#087d70",
                color: "#ffffff",
                fontWeight: 700,
                textTransform: "none",
                borderRadius: "8px",
                px: 2.25,
                py: 1,
                boxShadow: "0 1px 2px rgb(6 106 96 / 20%)",
                "&:hover": {
                  backgroundColor: "#066a60",
                  boxShadow: "0 2px 6px rgb(6 106 96 / 28%)",
                },
                "&.Mui-disabled": {
                  backgroundColor: "#9ccac4",
                  color: "#ffffff",
                },
              }}
            >
              {saving ? labels.saving : labels.save}
            </AppButton>
          )}
        </div>
      )}

      <div className={styles.webTemplateFormCards}>
        <OpsFormCard title={labels.identityTitle} subtitle={labels.identitySubtitle} icon={resolveOpsIcon("language")}>
          <div className={styles.webTemplateFormGrid}>
            <div className={styles.webTemplateFormWide}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", padding: "14px 16px", borderRadius: 12, border: "1px dashed #c8d9ce", background: "#f7fbf8" }}>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <OpsText kind="inherit" component="div" sx={{ fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
                    {labels.logoUrl}
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 12.5 }}>
                    Upload a JPG, PNG, or WebP logo displayed on your storefront header and template cards.
                  </OpsText>
                </div>
                <div style={{ minWidth: 190, maxWidth: 280 }}>
                  <ImageUploadInput
                    value={data.logoUrl}
                    label={labels.logoUrl}
                    accept="image/png,image/jpeg,image/webp"
                    disabled={disabled}
                    onChange={(logoUrl) => onFieldChange("logoUrl", logoUrl)}
                    uploadAction={data.logoUrl ? (
                      <PolyFormActionButton type="button" appearance="secondary" variant="outlined" startIcon={resolveOpsIcon("delete")} onClick={handleRemoveLogo} disabled={disabled} sx={removeLogoButtonSx} data-testid="web-template-logo-remove-btn">
                        Remove
                      </PolyFormActionButton>
                    ) : undefined}
                  />
                  {data.logoUrl && (
                    <OpsText kind="caption" component="span">Logo saved</OpsText>
                  )}
                </div>
              </div>
            </div>
            <div className={styles.webTemplateDomainField}>
              <ControlledWebTemplateFields id="web-template-domain" fields={domainFields} data={data} disabled={disabled} onFieldChange={onFieldChange} />
              {onCheckDomain && (
                <AppButton
                  variant="outlined"
                  type="button"
                  startIcon={resolveOpsIcon("language")}
                  disabled={disabled || !data.domain.trim()}
                  onClick={() => onCheckDomain(data.domain)}
                  sx={{
                    borderColor: "#b8d9c9",
                    color: "#087d70",
                    backgroundColor: "#ffffff",
                    fontWeight: 700,
                    textTransform: "none",
                    borderRadius: "8px",
                    px: 2,
                    py: 1,
                    whiteSpace: "nowrap",
                    "&:hover": {
                      borderColor: "#087d70",
                      backgroundColor: "#eef8f3",
                    },
                  }}
                >
                  {labels.checkAvailability}
                </AppButton>
              )}
            </div>
            <div className={styles.webTemplateFormWide}>
              <ControlledWebTemplateFields id="web-template-identity" fields={identityFields} data={data} disabled={disabled} onFieldChange={onFieldChange} />
            </div>
          </div>
        </OpsFormCard>

        <OpsFormCard title={labels.controlsTitle} subtitle={labels.controlsSubtitle} icon={resolveOpsIcon("tune")}>
          <div className={styles.webTemplateFormGrid}>
            {hasPlatforms && (
              <div className={styles.webTemplateFormWide} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 18, color: "#087d70" }}>{resolveOpsIcon("creditCard")}</span>
                      <span style={{ fontSize: 13.5, fontWeight: 700, color: "#173e2c" }}>
                        1. Select payment platforms
                      </span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "#527064" }}>
                      {enabledPlatformIds.length} of {paymentPlatforms.length} active · {data.paymentMethods.length} methods enabled
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                    {paymentPlatforms.map((platform) => {
                      const active = enabledPlatformIds.includes(platform.id);
                      const enabledCount = platform.methods.filter((method) =>
                        selectedMethodSet.has(String(method.value)),
                      ).length;

                      return (
                        <OpsPressable
                          key={platform.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => handleTogglePlatform(platform)}
                          aria-pressed={active}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            padding: "12px 14px",
                            borderRadius: 12,
                            border: active ? "1.5px solid #087d70" : "1px solid #d5e5d9",
                            background: active ? "#eef8f3" : "#ffffff",
                            boxShadow: active ? "0 1px 4px rgb(8 125 112 / 12%)" : "none",
                            textAlign: "left",
                            cursor: disabled ? "not-allowed" : "pointer",
                            transition: "all 140ms ease",
                            width: "100%",
                          }}
                        >
                          <span
                            style={{
                              display: "grid",
                              placeItems: "center",
                              width: 38,
                              height: 38,
                              borderRadius: 10,
                              background: platform.accentColor,
                              color: "#ffffff",
                              fontWeight: 800,
                              fontSize: 14,
                              letterSpacing: "-0.02em",
                              flexShrink: 0,
                            }}
                          >
                            {platform.badge}
                          </span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13.5, fontWeight: 700, color: "#173e2c", lineHeight: 1.25 }}>
                              {platform.name}
                            </div>
                            <div style={{ fontSize: 11.5, color: "#5c7268", lineHeight: 1.3, marginTop: 2 }}>
                              {platform.description}
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: "3px 8px",
                                borderRadius: 999,
                                background: active ? "#087d70" : "#f0f5f2",
                                color: active ? "#ffffff" : "#527064",
                              }}
                            >
                              {enabledCount}/{platform.methods.length}
                            </span>
                            {active && <span style={{ fontSize: 18, color: "#087d70" }}>{resolveOpsIcon("checkCircle")}</span>}
                          </div>
                        </OpsPressable>
                      );
                    })}
                  </div>
                </div>

                {enabledPlatformIds.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: "#173e2c" }}>
                      2. Choose accepted payment methods
                    </div>
                    {paymentPlatforms
                      .filter((platform) => enabledPlatformIds.includes(platform.id))
                      .map((platform) => {
                        const enabledCount = platform.methods.filter((method) =>
                          selectedMethodSet.has(String(method.value)),
                        ).length;
                        return (
                          <div
                            key={`${platform.id}-methods`}
                            style={{
                              border: "1px solid #d5e5d9",
                              borderRadius: 12,
                              background: "#fbfdfb",
                              padding: "12px 14px",
                              display: "flex",
                              flexDirection: "column",
                              gap: 10,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8,
                                flexWrap: "wrap",
                                paddingBottom: 8,
                                borderBottom: "1px solid #e4ece6",
                              }}
                            >
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                                <span
                                  style={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: 999,
                                    background: platform.accentColor,
                                    display: "inline-block",
                                  }}
                                />
                                <span style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>
                                  {platform.name} accepted methods
                                </span>
                                <span style={{ fontSize: 11.5, color: "#5c7268", fontWeight: 600 }}>
                                  ({enabledCount} selected)
                                </span>
                              </div>
                              <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                                <OpsPressable
                                  type="button"
                                  disabled={disabled || enabledCount === platform.methods.length}
                                  onClick={() => handleSelectAllPlatformMethods(platform)}
                                  style={{
                                    border: 0,
                                    background: "transparent",
                                    color: enabledCount === platform.methods.length ? "#94a3b8" : "#087d70",
                                    fontSize: 12,
                                    fontWeight: 700,
                                    cursor: disabled || enabledCount === platform.methods.length ? "default" : "pointer",
                                    padding: 0,
                                  }}
                                >
                                  Select all
                                </OpsPressable>
                                <OpsPressable
                                  type="button"
                                  disabled={disabled || enabledCount === 0}
                                  onClick={() => handleClearPlatformMethods(platform)}
                                  style={{
                                    border: 0,
                                    background: "transparent",
                                    color: enabledCount === 0 ? "#94a3b8" : "#b91c1c",
                                    fontSize: 12,
                                    fontWeight: 700,
                                    cursor: disabled || enabledCount === 0 ? "default" : "pointer",
                                    padding: 0,
                                  }}
                                >
                                  Clear
                                </OpsPressable>
                              </div>
                            </div>

                            <div
                              style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
                                gap: 8,
                              }}
                            >
                              {platform.methods.map((method) => {
                                const methodVal = String(method.value);
                                const checked = selectedMethodSet.has(methodVal);
                                return (
                                  <label
                                    key={methodVal}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 6,
                                      padding: "6px 10px",
                                      borderRadius: 9,
                                      border: checked ? "1px solid #087d70" : "1px solid #dce9df",
                                      background: checked ? "#eaf5ef" : "#ffffff",
                                      cursor: disabled ? "not-allowed" : "pointer",
                                      transition: "all 120ms ease",
                                      minWidth: 0,
                                    }}
                                  >
                                    <CheckboxInput size="small" checked={checked} disabled={disabled} ariaLabel={method.label} onChange={() => handleToggleMethod(methodVal)} />
                                    <span
                                      style={{
                                        fontSize: 12.5,
                                        fontWeight: checked ? 650 : 500,
                                        color: checked ? "#0d4a3f" : "#2e463b",
                                        lineHeight: 1.25,
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                        whiteSpace: "nowrap",
                                      }}
                                      title={method.label}
                                    >
                                      {method.label}
                                    </span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
            <div className={styles.webTemplateFormWide}>
              <ControlledWebTemplateFields id="web-template-controls" fields={controlFields} data={data} disabled={disabled} onFieldChange={onFieldChange} />
            </div>
          </div>
        </OpsFormCard>

        <OpsFormCard title={labels.productsTitle} subtitle={labels.productsSubtitle} icon={resolveOpsIcon("inventory")}>
          <div style={{ width: "100%", minWidth: 0 }}>
            <ProductGrid
              {...productGridProps}
              rows={productGridProps?.endpoints || productGridProps?.fetchData ? productGridProps?.rows : [...productRows]}
              showActionsColumn={false}
              checkboxSelection
              onAddProduct={undefined}
              onImportProducts={undefined}
              onAction={undefined}
              rowSelectionModel={{
                type: "include",
                ids: new Set<GridRowId>(data.productIds),
              } as GridRowSelectionModel}
              onRowSelectionModelChange={(model) => {
                const rawIds = model && typeof model === "object" && "ids" in model
                  ? Array.from((model as { ids: Set<GridRowId> }).ids)
                  : Array.isArray(model)
                    ? model
                    : [];
                const numericIds = rawIds
                  .map((id) => Number(id))
                  .filter((id) => Number.isFinite(id));
                onFieldChange("productIds", numericIds);
              }}
              disableViews={false}
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              autoSizeColumns={false}
              toolbarFeatures={["views", "filter", "columns", "density", "export", "reset"]}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={5}
              minHeight={0}
              height={640}
              gridKey="web-template-storefront-products"
              dataTestId="web-template-storefront-products"
            />
          </div>
        </OpsFormCard>

        <OpsFormCard title={labels.websiteProjectTitle} subtitle={labels.websiteProjectSubtitle} icon={resolveOpsIcon("code")}>
          <WebsiteProjectEditor
            value={data.websiteProject}
            previewValues={{ ...(data.previewValues ?? {}) }}
            disabled={disabled || saving}
            onChange={(websiteProject) => onFieldChange("websiteProject", websiteProject)}
          />
        </OpsFormCard>

        <OpsFormCard title={labels.notesTitle} subtitle={labels.notesSubtitle} icon={resolveOpsIcon("notes")}>
          <ControlledWebTemplateFields id="web-template-notes" fields={notesFields} data={data} disabled={disabled} onFieldChange={onFieldChange} />
        </OpsFormCard>
      </div>
    </section>
  );
}
