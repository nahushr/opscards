import { useCallback, useMemo, useRef, useState, type ChangeEvent } from "react";
import Avatar from "@mui/material/Avatar";
import Checkbox from "@mui/material/Checkbox";
import type { GridRowId, GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import AutoFixHighOutlinedIcon from "@mui/icons-material/AutoFixHighOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import {
  CheckboxInput,
  ColorPickerInput,
  MultiSelectInput,
  SelectInput,
  TextFieldInput,
  WebsiteProjectEditor,
  type WebsiteProject,
} from "@simplishelf/polyform";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsText } from "../Primitives/typography";
import { ProductGrid, type ProductGridProps } from "../Products/ProductGrid";
import OpsFormCard from "./OpsFormCard";
import { PolyFormActionButton } from "./PolyFormCards";
import styles from "../../styles/content.module.scss";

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
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        if (result) {
          onFieldChange("logoUrl", result);
        }
      };
      reader.readAsDataURL(file);
      event.target.value = "";
    },
    [onFieldChange],
  );

  const handleRemoveLogo = useCallback(() => {
    onFieldChange("logoUrl", "");
  }, [onFieldChange]);

  const paymentPlatforms = options.paymentPlatforms ?? [];
  const hasPlatforms = paymentPlatforms.length > 0;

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
    <form className={styles.webTemplateForm} onSubmit={(event) => event.preventDefault()} aria-label={labels.title}>
      {(onFillTestData || onSave) && (
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10, width: "100%", marginBottom: 4, flexWrap: "wrap" }}>
          {onFillTestData && (
            <AppButton
              variant="outlined"
              type="button"
              startIcon={<AutoFixHighOutlinedIcon fontSize="small" />}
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
              startIcon={<SaveOutlinedIcon fontSize="small" />}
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
        <OpsFormCard title={labels.identityTitle} subtitle={labels.identitySubtitle} icon={<LanguageOutlinedIcon />}>
          <div className={styles.webTemplateFormGrid}>
            <div className={styles.webTemplateFormWide}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  flexWrap: "wrap",
                  padding: "14px 16px",
                  borderRadius: 12,
                  border: "1px dashed #c8d9ce",
                  background: "#f7fbf8",
                }}
              >
                <Avatar
                  src={data.logoUrl || undefined}
                  variant="rounded"
                  alt={labels.logoUrl}
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: 2.5,
                    bgcolor: "#e7f5ef",
                    color: "#087d70",
                    fontSize: 22,
                    fontWeight: 700,
                    border: "2px solid #dce9df",
                  }}
                >
                  <BusinessOutlinedIcon sx={{ fontSize: 28 }} />
                </Avatar>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <OpsText kind="inherit" component="div" sx={{ fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
                    {labels.logoUrl}
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 12.5 }}>
                    Upload a JPG, PNG, or WebP logo displayed on your storefront header and template cards.
                  </OpsText>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileChange}
                    style={{ display: "none" }}
                    disabled={disabled}
                    data-testid="web-template-logo-input"
                  />
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    startIcon={<PhotoCameraOutlinedIcon fontSize="small" />}
                    onClick={() => logoInputRef.current?.click()}
                    disabled={disabled}
                    data-testid="web-template-logo-upload-btn"
                  >
                    {data.logoUrl ? "Change logo" : "Upload logo"}
                  </PolyFormActionButton>
                  {data.logoUrl && (
                    <PolyFormActionButton
                      type="button"
                      appearance="secondary"
                      variant="outlined"
                      startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                      onClick={handleRemoveLogo}
                      disabled={disabled}
                      sx={removeLogoButtonSx}
                      data-testid="web-template-logo-remove-btn"
                    >
                      Remove
                    </PolyFormActionButton>
                  )}
                </div>
              </div>
            </div>
            <div className={styles.webTemplateDomainField}>
              <TextFieldInput
                label={labels.domain}
                value={data.domain}
                placeholder="northstar or northstar.surge.sh"
                required
                disabled={disabled}
                onChange={(event) => onFieldChange("domain", event.target.value)}
              />
              {onCheckDomain && (
                <AppButton
                  variant="outlined"
                  type="button"
                  startIcon={<LanguageOutlinedIcon fontSize="small" />}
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
            <TextFieldInput
              label={labels.templateName}
              value={data.templateName}
              required
              disabled={disabled}
              onChange={(event) => onFieldChange("templateName", event.target.value)}
            />
            <CheckboxInput
              checked={data.isPublished}
              label={labels.publishImmediately}
              disabled={disabled}
              onChange={(isPublished) => onFieldChange("isPublished", isPublished)}
            />
          </div>
        </OpsFormCard>

        <OpsFormCard title={labels.controlsTitle} subtitle={labels.controlsSubtitle} icon={<TuneOutlinedIcon />}>
          <div className={styles.webTemplateFormGrid}>
            {hasPlatforms ? (
              <div className={styles.webTemplateFormWide} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <CreditCardOutlinedIcon sx={{ fontSize: 18, color: "#087d70" }} />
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
                        <button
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
                            {active && <CheckCircleRoundedIcon sx={{ fontSize: 18, color: "#087d70" }} />}
                          </div>
                        </button>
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
                                <button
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
                                </button>
                                <button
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
                                </button>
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
                                    <Checkbox
                                      size="small"
                                      checked={checked}
                                      disabled={disabled}
                                      onChange={() => handleToggleMethod(methodVal)}
                                      sx={{
                                        p: 0.25,
                                        color: "#8ec1a2",
                                        "&.Mui-checked": { color: "#087d70" },
                                      }}
                                    />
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
            ) : (
              <MultiSelectInput
                label={labels.paymentMethods}
                options={[...options.paymentMethods]}
                value={[...data.paymentMethods]}
                placeholder="Select payment methods..."
                disabled={disabled}
                onChange={(paymentMethods) => onFieldChange("paymentMethods", paymentMethods.map(String))}
              />
            )}
            <MultiSelectInput
              label={labels.filterOptions}
              options={[...options.filterOptions]}
              value={[...data.filterOptions]}
              placeholder="Select catalog filters..."
              disabled={disabled}
              onChange={(filterOptions) => onFieldChange("filterOptions", filterOptions.map(String))}
            />
            <MultiSelectInput
              label={labels.sortOptions}
              options={[...options.sortOptions]}
              value={[...data.sortOptions]}
              placeholder="Select sort options..."
              disabled={disabled}
              onChange={(sortOptions) => onFieldChange("sortOptions", sortOptions.map(String))}
            />
            <ColorPickerInput
              label={labels.themeColor}
              value={data.themeColor}
              disabled={disabled}
              onChange={(themeColor) => onFieldChange("themeColor", themeColor)}
            />
            <SelectInput
              label={labels.themeMode}
              options={[...options.themeModes]}
              value={data.themeMode}
              disabled={disabled}
              onChange={(event) => onFieldChange("themeMode", event.target.value as WebTemplateThemeMode)}
            />
            <CheckboxInput
              checked={data.themeToggleEnabled}
              label={labels.themeToggleEnabled}
              disabled={disabled}
              onChange={(themeToggleEnabled) => onFieldChange("themeToggleEnabled", themeToggleEnabled)}
            />
          </div>
        </OpsFormCard>

        <OpsFormCard title={labels.productsTitle} subtitle={labels.productsSubtitle} icon={<Inventory2OutlinedIcon />}>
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

        <OpsFormCard title={labels.websiteProjectTitle} subtitle={labels.websiteProjectSubtitle} icon={<CodeOutlinedIcon />}>
          <WebsiteProjectEditor
            value={data.websiteProject}
            previewValues={{ ...(data.previewValues ?? {}) }}
            disabled={disabled || saving}
            onChange={(websiteProject) => onFieldChange("websiteProject", websiteProject)}
          />
        </OpsFormCard>

        <OpsFormCard title={labels.notesTitle} subtitle={labels.notesSubtitle} icon={<NotesOutlinedIcon />}>
          <TextFieldInput
            label={labels.notes}
            value={data.notes}
            fullWidth
            multiline
            minRows={4}
            maxRows={10}
            disabled={disabled}
            onChange={(event) => onFieldChange("notes", event.target.value)}
          />
        </OpsFormCard>
      </div>
    </form>
  );
}
