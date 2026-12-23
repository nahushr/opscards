import { useCallback, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type ReactNode } from "react";
import Avatar from "@mui/material/Avatar";
import Checkbox from "@mui/material/Checkbox";
import Collapse from "@mui/material/Collapse";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import AddIcon from "@mui/icons-material/Add";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExtensionOutlinedIcon from "@mui/icons-material/ExtensionOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { PhoneInput } from "@simplishelf/polyform";
import { ProviderSetupGuide, type ProviderSetupStep } from "../Integrations";
import { OpsFormCard } from "../Content/OpsFormCard";
import { PolyFormActionButton, PolyFormFillTestDataButton } from "../Content/PolyFormCards";
import { GridChip } from "../Grid/GridChip";
import { toast } from "../Toast";
import {
  DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
  type StorefrontAddressBookCardLabels,
} from "./StorefrontAddressBookCard";

export type CompanySettingsTab = "integrations" | "profile" | "addresses" | "features";

export interface CompanyIntegrationCategoryOption {
  id: string;
  label: string;
}

export interface CompanyIntegrationFieldConfig {
  key: string;
  label: string;
  type: "text" | "password" | "email" | "number";
  placeholder?: string;
  disabled?: boolean;
  readOnlyValue?: string;
}

export interface CompanyIntegrationDefinition {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
  brandColor?: string;
  /** Caller-supplied logo (SVG component, <img>, etc.). Falls back to initials badge if omitted. */
  logo?: ReactNode;
  dashboardUrl?: string;
  dashboardLabel?: string;
  /** Keys inside `values.credentials` (or top-level values) checked to determine Connected status. */
  credentialKeys: readonly string[];
  requiredFields?: readonly string[];
  securityNote?: ReactNode;
  steps?: readonly ProviderSetupStep[];
  /** Optional custom setup guide override; otherwise renders `ProviderSetupGuide` when `dashboardUrl` is set. */
  setupGuide?: ReactNode;
  /** Optional footer slot inside the setup guide (e.g. `BrevoUsagePanel`, `ApifyUsagePanel`, `PingramUsagePanel`, `GroqModelsPanel`). */
  footer?: ReactNode;
  fields: readonly CompanyIntegrationFieldConfig[];
}

export interface CompanySettingsFeatureItem {
  featureCode: string;
  featureName: string;
  featurePlatform?: "ADMIN" | "STOREFRONT" | string;
  description?: string;
  isActive?: boolean;
  enabled?: boolean;
  requiredFeatureCodes?: string[];
}

export interface CompanySettingsValues {
  clientId?: number;
  name: string;
  description: string;
  supportEmail: string;
  website: string;
  supportPhone: string;
  logoUrl?: string;
  operatingCountries: string[];
  notes: string;
  addresses: StorefrontAddressBookCardData[];
  enabledFeatureCodes: string[];
  /** Map of integration credential key -> string or number value. Fully caller-defined. */
  credentials: Record<string, string | number>;
}

export interface CompanySettingsAddressTypeOption {
  value: string;
  label: string;
}

export interface CompanySettingsLabels {
  saveButton?: string;
  savingButton?: string;
  fillTestDataButton?: string;
  tabsAriaLabel?: string;
  tabIntegrations?: string;
  tabProfile?: string;
  tabAddresses?: string;
  tabFeatures?: string;
  directoryTitle?: string;
  directorySubtitle?: (configuredCount: number, totalCount: number) => string;
  allCategoryLabel?: string;
  connectedLabel?: string;
  needsSetupLabel?: string;
  hideGuideLabel?: string;
  showGuideLabel?: string;
  openDashboardTooltip?: (name: string) => string;
  emptyIntegrationsMessage?: string;
  basicInfoTitle?: string;
  basicInfoSubtitle?: string;
  uploadLogoLabel?: string;
  removeLogoLabel?: string;
  logoHint?: string;
  clientNameLabel?: string;
  clientNamePlaceholder?: string;
  supportEmailLabel?: string;
  supportEmailPlaceholder?: string;
  websiteLabel?: string;
  websitePlaceholder?: string;
  supportPhoneLabel?: string;
  supportPhonePlaceholder?: string;
  descriptionLabel?: string;
  descriptionPlaceholder?: string;
  operatingCountriesTitle?: string;
  operatingCountriesSubtitle?: string;
  internalNotesTitle?: string;
  internalNotesSubtitle?: string;
  internalNotesPlaceholder?: string;
  addressesTitle?: string;
  addressesSubtitle?: string;
  addAddressLabel?: string;
  cancelAddAddressLabel?: string;
  saveAddressLabel?: string;
  emptyAddressesMessage?: string;
  addressTypeLabel?: string;
  nameOnAddressLabel?: string;
  streetAddressLabel?: string;
  streetAddress2Label?: string;
  cityLabel?: string;
  stateLabel?: string;
  postalCodeLabel?: string;
  countryLabel?: string;
  emailOnAddressLabel?: string;
  phoneOnAddressLabel?: string;
  adminFeaturesTitle?: string;
  adminFeaturesSubtitle?: string;
  storefrontFeaturesTitle?: string;
  storefrontFeaturesSubtitle?: string;
  featuresEmptyTitle?: string;
  featuresEmptySubtitle?: string;
  featuresEmptyMessage?: string;
  featureRequiresLabel?: (codes: string[]) => string;
  featureLockedLabel?: string;
  featureCountLabel?: (enabled: number, total: number) => string;
  toastSaved?: string;
  toastTestDataFilled?: string;
  toastNameRequired?: string;
  toastAddressRequired?: string;
  toastAddressAdded?: string;
  toastDefaultAddressUpdated?: string;
  toastAddressRemoved?: string;
}

export interface CompanySettingsFormProps {
  /** Initial client settings values (all fields optional). */
  initialValues?: Partial<CompanySettingsValues>;
  /** Caller-supplied integration definitions (including logos, fields, setup guides, and usage panels). */
  integrations?: readonly CompanyIntegrationDefinition[];
  /** Caller-supplied category filter chips for the integration directory. */
  categories?: readonly CompanyIntegrationCategoryOption[];
  /** Caller-supplied feature flags for the Features tab. */
  features?: readonly CompanySettingsFeatureItem[];
  /** Caller-supplied operational country options. */
  availableCountries?: readonly string[];
  /** Caller-supplied address type options for the inline add-address form. */
  addressTypeOptions?: readonly CompanySettingsAddressTypeOption[];
  /** Which tabs to render and in what order. */
  visibleTabs?: readonly CompanySettingsTab[];
  /** Default active tab. */
  defaultTab?: CompanySettingsTab;
  /** Default selected integration ID. */
  defaultSelectedIntegrationId?: string;
  /** Labels for every piece of text in the form (zero hardcoded assumptions when supplied). */
  labels?: CompanySettingsLabels;
  /** Optional labels for the reused `StorefrontAddressBookCard`. */
  addressBookLabels?: StorefrontAddressBookCardLabels;
  /** Disable inputs and show saving state. */
  loading?: boolean;
  /** Show the Fill test data button (defaults to true when `testData` or `onFillTestData` is supplied). */
  showFillTestDataButton?: boolean;
  /** Called when the user clicks Save Settings. */
  onSave?: (values: CompanySettingsValues) => void | Promise<void>;
  /** Optional custom handler for Fill test data. */
  onFillTestData?: () => Partial<CompanySettingsValues> | void;
  /** Optional test data object applied by Fill test data. */
  testData?: Partial<CompanySettingsValues>;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_LABELS: Required<CompanySettingsLabels> = {
  saveButton: "Save Settings",
  savingButton: "Saving...",
  fillTestDataButton: "Fill test data",
  tabsAriaLabel: "Company settings sections",
  tabIntegrations: "Third-Party Integrations",
  tabProfile: "Company Profile",
  tabAddresses: "Addresses & Locations",
  tabFeatures: "Features",
  directoryTitle: "Integration Directory",
  directorySubtitle: (configured, total) =>
    `Select a service below to view setup instructions and configure credentials (${configured}/${total} configured).`,
  allCategoryLabel: "All Integrations",
  connectedLabel: "Connected",
  needsSetupLabel: "Needs Setup",
  hideGuideLabel: "Hide Guide",
  showGuideLabel: "Setup Guide",
  openDashboardTooltip: (name) => `Open ${name} Dashboard`,
  emptyIntegrationsMessage: "No integrations provided.",
  basicInfoTitle: "Basic Information",
  basicInfoSubtitle: "Core company identity, logo, and public support contact details.",
  uploadLogoLabel: "Upload logo",
  removeLogoLabel: "Remove",
  logoHint: "PNG, JPG, or SVG · Recommended 150×150px",
  clientNameLabel: "Client Name",
  clientNamePlaceholder: "Enter company name",
  supportEmailLabel: "Support Email",
  supportEmailPlaceholder: "support@company.com",
  websiteLabel: "Website URL",
  websitePlaceholder: "https://www.company.com",
  supportPhoneLabel: "Support Phone",
  supportPhonePlaceholder: "(555) 000-0000",
  descriptionLabel: "Description",
  descriptionPlaceholder: "Enter client description...",
  operatingCountriesTitle: "Operational Countries",
  operatingCountriesSubtitle: "Choose where this client operates.",
  internalNotesTitle: "Internal notes",
  internalNotesSubtitle: "Private notes about this client configuration.",
  internalNotesPlaceholder: "Enter any internal notes or comments...",
  addressesTitle: "Addresses & Locations",
  addressesSubtitle: "Manage client pickup, billing, and warehouse locations.",
  addAddressLabel: "Add address",
  cancelAddAddressLabel: "Cancel",
  saveAddressLabel: "Save address",
  emptyAddressesMessage: "No locations added yet.",
  addressTypeLabel: "Address Type",
  nameOnAddressLabel: "Name on Address",
  streetAddressLabel: "Street Address",
  streetAddress2Label: "Suite / Unit",
  cityLabel: "City",
  stateLabel: "State / Province",
  postalCodeLabel: "Postal Code",
  countryLabel: "Country",
  emailOnAddressLabel: "Email on Address",
  phoneOnAddressLabel: "Phone on Address",
  adminFeaturesTitle: "Admin Features",
  adminFeaturesSubtitle: "Enable or disable admin workspace features.",
  storefrontFeaturesTitle: "Storefront Features",
  storefrontFeaturesSubtitle: "Control customer-facing storefront capabilities.",
  featuresEmptyTitle: "Features",
  featuresEmptySubtitle: "No feature flags provided.",
  featuresEmptyMessage: "Pass a `features` array to configure client capabilities.",
  featureRequiresLabel: (codes) => `Requires: ${codes.join(", ")}`,
  featureLockedLabel: "Required by a selected feature",
  featureCountLabel: (enabled, total) => `${enabled} of ${total} enabled`,
  toastSaved: "Company settings saved.",
  toastTestDataFilled: "Test data filled.",
  toastNameRequired: "Company name is required.",
  toastAddressRequired: "Street address and city are required.",
  toastAddressAdded: "Address added.",
  toastDefaultAddressUpdated: "Default address updated.",
  toastAddressRemoved: "Address removed.",
};

const opsFieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "10px",
    backgroundColor: "#fff",
    fontSize: "14px",
    "& fieldset": { borderColor: "#d5e5d9" },
    "&:hover fieldset": { borderColor: "#8ec1a2" },
    "&.Mui-focused fieldset": { borderColor: "#087d70", borderWidth: "1.5px" },
  },
};

const FieldWithLabel = ({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5, minWidth: 0 }}>
    <label style={{ fontSize: 12.5, fontWeight: 700, color: "#173e2c" }}>
      {label}
      {required ? <span style={{ color: "#dc2626", marginLeft: 3 }}>*</span> : null}
    </label>
    {children}
  </div>
);

const FallbackLogo = ({ name, color = "#087d70", size = 34 }: { name: string; color?: string; size?: number }) => (
  <span
    aria-hidden="true"
    style={{
      width: size,
      height: size,
      borderRadius: 9,
      background: `${color}18`,
      color,
      border: `1px solid ${color}40`,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 800,
      fontSize: Math.max(11, Math.round(size * 0.36)),
      flexShrink: 0,
    }}
  >
    {name.slice(0, 2).toUpperCase()}
  </span>
);

const expandFeatureDependencies = (
  featureCodes: string[],
  availableFeatures: readonly CompanySettingsFeatureItem[],
): string[] => {
  const byCode = new Map(availableFeatures.map((f) => [f.featureCode, f]));
  const expanded = new Set(featureCodes);
  const pending = [...featureCodes];
  while (pending.length > 0) {
    const code = pending.pop();
    if (!code) continue;
    const feat = byCode.get(code);
    for (const dep of feat?.requiredFeatureCodes ?? []) {
      if (!expanded.has(dep)) {
        expanded.add(dep);
        pending.push(dep);
      }
    }
  }
  return [...expanded];
};

const isIntegrationConfigured = (
  def: CompanyIntegrationDefinition,
  credentials: Record<string, string | number>,
): boolean =>
  def.credentialKeys.some((key) => {
    const val = credentials[key];
    return typeof val === "string" ? val.trim().length > 0 : val != null;
  });

const createEmptyAddress = (defaultType = "OFFICE"): StorefrontAddressBookCardData => ({
  addressId: Date.now(),
  addressType: defaultType,
  nameOnAddress: "",
  emailOnAddress: "",
  phoneOnAddress: "",
  streetAddress: "",
  streetAddress2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  countryCode: "US",
  isPrimary: false,
});

const buildInitialState = (
  initialValues: Partial<CompanySettingsValues> | undefined,
  features: readonly CompanySettingsFeatureItem[],
): CompanySettingsValues => {
  const featureDefaults = initialValues?.enabledFeatureCodes
    ? initialValues.enabledFeatureCodes
    : features.filter((f) => f.enabled).map((f) => f.featureCode);
  return {
    clientId: initialValues?.clientId,
    name: initialValues?.name ?? "",
    description: initialValues?.description ?? "",
    supportEmail: initialValues?.supportEmail ?? "",
    website: initialValues?.website ?? "",
    supportPhone: initialValues?.supportPhone ?? "",
    logoUrl: initialValues?.logoUrl,
    operatingCountries: initialValues?.operatingCountries ? [...initialValues.operatingCountries] : [],
    notes: initialValues?.notes ?? "",
    addresses: Array.isArray(initialValues?.addresses) ? [...initialValues.addresses] : [],
    enabledFeatureCodes: expandFeatureDependencies(featureDefaults, features),
    credentials: { ...(initialValues?.credentials ?? {}) },
  };
};

/** Fully prop-driven company settings & third-party integrations configuration form. */
export function CompanySettingsForm({
  initialValues,
  integrations = [],
  categories = [],
  features = [],
  availableCountries = [],
  addressTypeOptions = [
    { value: "OFFICE", label: "Office / HQ" },
    { value: "WAREHOUSE", label: "Warehouse" },
    { value: "BILLING", label: "Billing" },
    { value: "FULFILLMENT", label: "Fulfillment Center" },
  ],
  visibleTabs = ["integrations", "profile", "addresses", "features"],
  defaultTab,
  defaultSelectedIntegrationId,
  labels: labelsProp,
  addressBookLabels,
  loading = false,
  showFillTestDataButton,
  onSave,
  onFillTestData,
  testData,
  testId = "company-settings-form",
  className,
  style,
}: CompanySettingsFormProps): JSX.Element {
  const labels: Required<CompanySettingsLabels> = useMemo(
    () => ({ ...DEFAULT_LABELS, ...labelsProp }),
    [labelsProp],
  );

  const resolvedDefaultTab = defaultTab ?? visibleTabs[0] ?? "integrations";
  const [values, setValues] = useState<CompanySettingsValues>(() =>
    buildInitialState(initialValues, features),
  );
  const [activeTab, setActiveTab] = useState<CompanySettingsTab>(resolvedDefaultTab);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedIntegrationId, setSelectedIntegrationId] = useState<string>(
    defaultSelectedIntegrationId ?? integrations[0]?.id ?? "",
  );
  const [guideExpandedMap, setGuideExpandedMap] = useState<Record<string, boolean>>({});
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [draftAddress, setDraftAddress] = useState<StorefrontAddressBookCardData>(() =>
    createEmptyAddress(addressTypeOptions[0]?.value ?? "OFFICE"),
  );
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = useCallback(
    <K extends keyof CompanySettingsValues>(key: K, value: CompanySettingsValues[K]) => {
      setValues((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const updateCredential = useCallback((key: string, value: string | number) => {
    setValues((prev) => ({
      ...prev,
      credentials: { ...prev.credentials, [key]: value },
    }));
  }, []);

  const configuredStatusMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const def of integrations) {
      map[def.id] = isIntegrationConfigured(def, values.credentials);
    }
    return map;
  }, [integrations, values.credentials]);

  const configuredCount = useMemo(
    () => Object.values(configuredStatusMap).filter(Boolean).length,
    [configuredStatusMap],
  );

  const filteredIntegrations = useMemo(
    () =>
      categoryFilter === "all"
        ? integrations
        : integrations.filter((item) => item.category === categoryFilter),
    [categoryFilter, integrations],
  );

  const selectedIntegration = useMemo(
    () =>
      integrations.find((item) => item.id === selectedIntegrationId) ??
      filteredIntegrations[0] ??
      integrations[0],
    [filteredIntegrations, integrations, selectedIntegrationId],
  );

  const adminFeatures = useMemo(
    () => features.filter((f) => (f.featurePlatform ?? "ADMIN") === "ADMIN"),
    [features],
  );
  const storefrontFeatures = useMemo(
    () => features.filter((f) => f.featurePlatform === "STOREFRONT"),
    [features],
  );

  const lockedFeatureCodes = useMemo(() => {
    const locked = new Set<string>();
    for (const code of values.enabledFeatureCodes) {
      const feat = features.find((f) => f.featureCode === code);
      for (const dep of feat?.requiredFeatureCodes ?? []) locked.add(dep);
    }
    return locked;
  }, [features, values.enabledFeatureCodes]);

  const shouldShowFillTestData = showFillTestDataButton ?? Boolean(testData || onFillTestData);

  const handleLogoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") updateField("logoUrl", reader.result);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleFillTestData = () => {
    const fromHandler = onFillTestData?.();
    const nextData = (fromHandler && typeof fromHandler === "object" ? fromHandler : testData) ?? undefined;
    if (!nextData) return;
    setValues((prev) => ({
      ...prev,
      ...nextData,
      credentials: nextData.credentials
        ? { ...prev.credentials, ...nextData.credentials }
        : prev.credentials,
      enabledFeatureCodes: nextData.enabledFeatureCodes
        ? expandFeatureDependencies(nextData.enabledFeatureCodes, features)
        : prev.enabledFeatureCodes,
    }));
    toast.success(labels.toastTestDataFilled);
  };

  const handleSave = async () => {
    if (visibleTabs.includes("profile") && !values.name.trim()) {
      setActiveTab("profile");
      toast.error(labels.toastNameRequired);
      return;
    }
    await onSave?.(values);
    toast.success(labels.toastSaved);
  };

  const handleAddDraftAddress = () => {
    if (!draftAddress.streetAddress?.trim() || !draftAddress.city?.trim()) {
      toast.error(labels.toastAddressRequired);
      return;
    }
    const nextAddress: StorefrontAddressBookCardData = {
      ...draftAddress,
      addressId: Date.now(),
      isPrimary: values.addresses.length === 0,
    };
    updateField("addresses", [...values.addresses, nextAddress]);
    setDraftAddress(createEmptyAddress(addressTypeOptions[0]?.value ?? "OFFICE"));
    setShowAddAddress(false);
    toast.success(labels.toastAddressAdded);
  };

  const tabMeta: Record<CompanySettingsTab, { label: string; icon: ReactNode; badge?: string }> = {
    integrations: {
      label: labels.tabIntegrations,
      icon: <ExtensionOutlinedIcon sx={{ fontSize: 18 }} />,
      badge: integrations.length > 0 ? `${configuredCount}/${integrations.length}` : undefined,
    },
    profile: {
      label: labels.tabProfile,
      icon: <BusinessOutlinedIcon sx={{ fontSize: 18 }} />,
    },
    addresses: {
      label: labels.tabAddresses,
      icon: <LocationOnOutlinedIcon sx={{ fontSize: 18 }} />,
      badge: values.addresses.length > 0 ? String(values.addresses.length) : undefined,
    },
    features: {
      label: labels.tabFeatures,
      icon: <TuneOutlinedIcon sx={{ fontSize: 18 }} />,
      badge: features.length > 0 ? `${values.enabledFeatureCodes.length}/${features.length}` : undefined,
    },
  };

  const renderFeatureGroup = (
    title: string,
    subtitle: string,
    list: readonly CompanySettingsFeatureItem[],
  ) => {
    const enabledCount = list.filter((f) => values.enabledFeatureCodes.includes(f.featureCode)).length;
    return (
      <OpsFormCard
        title={title}
        subtitle={subtitle}
        icon={<TuneOutlinedIcon />}
        headerAction={
          <GridChip
            label={labels.featureCountLabel(enabledCount, list.length)}
            color="#0f766e"
            variant="soft"
            size="small"
          />
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
          {list.map((feature) => {
            const checked = values.enabledFeatureCodes.includes(feature.featureCode);
            const locked = lockedFeatureCodes.has(feature.featureCode);
            const inactive = feature.isActive === false;
            return (
              <div
                key={feature.featureCode}
                style={{
                  border: `1px solid ${checked ? "#087d70" : "#dce9df"}`,
                  background: checked ? "#f2f9f5" : "#fff",
                  borderRadius: 10,
                  padding: "10px 14px",
                  opacity: inactive ? 0.55 : 1,
                }}
              >
                <FormControlLabel
                  sx={{ alignItems: "flex-start", m: 0, width: "100%" }}
                  control={
                    <Checkbox
                      size="small"
                      checked={checked}
                      disabled={loading || inactive || locked}
                      sx={{ p: 0.25, mr: 1, color: "#8ec1a2", "&.Mui-checked": { color: "#087d70" } }}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? expandFeatureDependencies([...values.enabledFeatureCodes, feature.featureCode], features)
                          : values.enabledFeatureCodes.filter((code) => code !== feature.featureCode);
                        updateField("enabledFeatureCodes", next);
                      }}
                    />
                  }
                  label={
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <strong style={{ fontSize: 13.5, color: "#173e2c" }}>{feature.featureName}</strong>
                      {feature.description && (
                        <span style={{ fontSize: 12, color: "#5f746b" }}>{feature.description}</span>
                      )}
                      {feature.requiredFeatureCodes?.length ? (
                        <span style={{ fontSize: 11.5, color: "#4e6b5d" }}>
                          {labels.featureRequiresLabel(feature.requiredFeatureCodes)}
                        </span>
                      ) : null}
                      {locked && (
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#087d70" }}>
                          {labels.featureLockedLabel}
                        </span>
                      )}
                    </div>
                  }
                />
              </div>
            );
          })}
        </div>
      </OpsFormCard>
    );
  };

  const resolvedCategories: readonly CompanyIntegrationCategoryOption[] = useMemo(
    () =>
      categories.length > 0
        ? categories
        : [{ id: "all", label: labels.allCategoryLabel }],
    [categories, labels.allCategoryLabel],
  );

  const isGuideExpanded = selectedIntegration
    ? (guideExpandedMap[selectedIntegration.id] ?? true)
    : false;

  return (
    <div
      data-testid={testId}
      className={className}
      style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%", minWidth: 0, ...style }}
    >
      {/* Top Action Bar (exact OpsCards theme matching AddEditLead / OpsEntityEditor) */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, flexWrap: "wrap", width: "100%" }}>
        {shouldShowFillTestData && (
          <PolyFormFillTestDataButton
            label={labels.fillTestDataButton}
            onClick={handleFillTestData}
            disabled={loading}
            data-testid={`${testId}-fill-test-data`}
          />
        )}
        <PolyFormActionButton
          type="button"
          appearance="green"
          startIcon={<SaveOutlinedIcon />}
          onClick={handleSave}
          disabled={loading}
          data-testid={`${testId}-save`}
        >
          {loading ? labels.savingButton : labels.saveButton}
        </PolyFormActionButton>
      </div>

      {/* Navigation Tabs */}
      {visibleTabs.length > 1 && (
        <div
          role="tablist"
          aria-label={labels.tabsAriaLabel}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 8,
            background: "#fff",
            border: "1px solid #dce9df",
            borderRadius: 12,
            padding: 6,
          }}
        >
          {visibleTabs.map((tabId) => {
            const tab = tabMeta[tabId];
            const isActive = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`${testId}-tab-${tabId}`}
                onClick={() => setActiveTab(tabId)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "10px 14px",
                  borderRadius: 8,
                  border: isActive ? "1px solid #b9dac7" : "1px solid transparent",
                  background: isActive ? "#ebf6f0" : "transparent",
                  color: isActive ? "#087d70" : "#4e6b5d",
                  fontWeight: isActive ? 750 : 600,
                  fontSize: 13.5,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      padding: "1px 7px",
                      borderRadius: 999,
                      background: isActive ? "#087d70" : "#eaf1ec",
                      color: isActive ? "#fff" : "#3a5a4a",
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: INTEGRATIONS */}
      {activeTab === "integrations" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {integrations.length === 0 ? (
            <OpsFormCard title={labels.directoryTitle} icon={<ExtensionOutlinedIcon />}>
              <p style={{ margin: 0, color: "#5f746b", fontSize: 13.5 }}>{labels.emptyIntegrationsMessage}</p>
            </OpsFormCard>
          ) : (
            <>
              <OpsFormCard
                title={labels.directoryTitle}
                subtitle={labels.directorySubtitle(configuredCount, integrations.length)}
                icon={<ExtensionOutlinedIcon />}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {resolvedCategories.length > 1 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {resolvedCategories.map((cat) => {
                        const selected = categoryFilter === cat.id;
                        const count =
                          cat.id === "all"
                            ? integrations.length
                            : integrations.filter((i) => i.category === cat.id).length;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setCategoryFilter(cat.id)}
                            style={{
                              padding: "5px 12px",
                              borderRadius: 999,
                              border: `1px solid ${selected ? "#087d70" : "#cfe0d5"}`,
                              background: selected ? "#087d70" : "#fff",
                              color: selected ? "#fff" : "#173e2c",
                              fontSize: 12.5,
                              fontWeight: 650,
                              cursor: "pointer",
                            }}
                          >
                            {cat.label} ({count})
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 12 }}>
                    {filteredIntegrations.map((integration) => {
                      const configured = configuredStatusMap[integration.id];
                      const isSelected = selectedIntegration?.id === integration.id;
                      return (
                        <button
                          key={integration.id}
                          type="button"
                          onClick={() => setSelectedIntegrationId(integration.id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 11,
                            padding: "12px 14px",
                            borderRadius: 10,
                            border: `1.5px solid ${isSelected ? "#087d70" : "#dce9df"}`,
                            background: isSelected ? "#eef7f2" : "#fff",
                            textAlign: "left",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          {integration.logo ?? (
                            <FallbackLogo name={integration.name} color={integration.brandColor} size={36} />
                          )}
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                              <strong style={{ fontSize: 13.5, color: "#173e2c", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {integration.name}
                              </strong>
                              <span
                                title={configured ? labels.connectedLabel : labels.needsSetupLabel}
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  flexShrink: 0,
                                  background: configured ? "#16a34a" : "#cbd5e1",
                                }}
                              />
                            </div>
                            <span style={{ fontSize: 12, color: "#5f746b", display: "block" }}>
                              {integration.categoryLabel}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </OpsFormCard>

              {selectedIntegration && (
                <OpsFormCard
                  title={selectedIntegration.name}
                  subtitle={selectedIntegration.description}
                  icon={
                    selectedIntegration.logo ?? (
                      <FallbackLogo name={selectedIntegration.name} color={selectedIntegration.brandColor} size={34} />
                    )
                  }
                  headerAction={
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <GridChip
                        label={selectedIntegration.categoryLabel}
                        color="#4e6b5d"
                        variant="soft"
                        size="small"
                      />
                      <GridChip
                        label={configuredStatusMap[selectedIntegration.id] ? labels.connectedLabel : labels.needsSetupLabel}
                        color={configuredStatusMap[selectedIntegration.id] ? "#0f766e" : "#64748b"}
                        variant="soft"
                        size="small"
                      />
                      {selectedIntegration.dashboardUrl && (
                        <Tooltip title={labels.openDashboardTooltip(selectedIntegration.name)}>
                          <IconButton
                            component="a"
                            href={selectedIntegration.dashboardUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            size="small"
                            sx={{ color: "#087d70" }}
                          >
                            <OpenInNewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                      {(selectedIntegration.setupGuide || selectedIntegration.dashboardUrl) && (
                        <button
                          type="button"
                          onClick={() =>
                            setGuideExpandedMap((prev) => ({
                              ...prev,
                              [selectedIntegration.id]: !isGuideExpanded,
                            }))
                          }
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "4px 10px",
                            borderRadius: 8,
                            border: "1px solid #cce3d6",
                            background: "#fff",
                            color: "#087d70",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {isGuideExpanded ? labels.hideGuideLabel : labels.showGuideLabel}
                          {isGuideExpanded ? <ExpandLessIcon sx={{ fontSize: 16 }} /> : <ExpandMoreIcon sx={{ fontSize: 16 }} />}
                        </button>
                      )}
                    </div>
                  }
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    {(selectedIntegration.setupGuide || selectedIntegration.dashboardUrl) && (
                      <Collapse in={isGuideExpanded} unmountOnExit={false}>
                        {selectedIntegration.setupGuide ?? (
                          <ProviderSetupGuide
                            provider={selectedIntegration.name}
                            description={selectedIntegration.description}
                            dashboardLabel={selectedIntegration.dashboardLabel ?? selectedIntegration.name}
                            dashboardUrl={selectedIntegration.dashboardUrl ?? "#"}
                            steps={selectedIntegration.steps ? [...selectedIntegration.steps] : []}
                            requiredFields={
                              selectedIntegration.requiredFields ? [...selectedIntegration.requiredFields] : []
                            }
                            securityNote={selectedIntegration.securityNote}
                            footer={selectedIntegration.footer}
                            logo={selectedIntegration.logo}
                          />
                        )}
                      </Collapse>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
                      {selectedIntegration.fields.map((field) => {
                        const pwKey = `${selectedIntegration.id}-${field.key}`;
                        const isVisible = Boolean(visiblePasswords[pwKey]);
                        const isPassword = field.type === "password";
                        const fieldValue = field.readOnlyValue ?? values.credentials[field.key] ?? "";
                        return (
                          <FieldWithLabel key={field.key} label={field.label}>
                            <TextField
                              fullWidth
                              size="small"
                              type={isPassword && !isVisible ? "password" : isPassword ? "text" : field.type}
                              value={fieldValue}
                              onChange={(e) =>
                                updateCredential(
                                  field.key,
                                  field.type === "number" ? Number(e.target.value) : e.target.value,
                                )
                              }
                              placeholder={field.placeholder}
                              disabled={loading || field.disabled}
                              sx={opsFieldSx}
                              InputProps={
                                isPassword
                                  ? {
                                      endAdornment: (
                                        <InputAdornment position="end">
                                          <IconButton
                                            size="small"
                                            onClick={() =>
                                              setVisiblePasswords((prev) => ({ ...prev, [pwKey]: !isVisible }))
                                            }
                                            aria-label={isVisible ? `Hide ${field.label}` : `Show ${field.label}`}
                                          >
                                            {isVisible ? (
                                              <VisibilityOffOutlinedIcon fontSize="small" />
                                            ) : (
                                              <VisibilityOutlinedIcon fontSize="small" />
                                            )}
                                          </IconButton>
                                        </InputAdornment>
                                      ),
                                    }
                                  : undefined
                              }
                            />
                          </FieldWithLabel>
                        );
                      })}
                    </div>
                  </div>
                </OpsFormCard>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: COMPANY PROFILE */}
      {activeTab === "profile" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <OpsFormCard
            title={labels.basicInfoTitle}
            subtitle={labels.basicInfoSubtitle}
            icon={<BusinessOutlinedIcon />}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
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
                  src={values.logoUrl || undefined}
                  variant="rounded"
                  alt={values.name || "Company logo"}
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
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
                    Company logo / icon
                  </div>
                  <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "#5f746b" }}>
                    {labels.logoHint}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    style={{ display: "none" }}
                    disabled={loading}
                    data-testid={`${testId}-logo-input`}
                  />
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    startIcon={<PhotoCameraOutlinedIcon fontSize="small" />}
                    onClick={() => logoInputRef.current?.click()}
                    disabled={loading}
                    data-testid={`${testId}-logo-upload-btn`}
                  >
                    {values.logoUrl ? "Change logo" : labels.uploadLogoLabel}
                  </PolyFormActionButton>
                  {values.logoUrl && (
                    <PolyFormActionButton
                      type="button"
                      appearance="secondary"
                      variant="outlined"
                      startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                      onClick={() => updateField("logoUrl", undefined)}
                      disabled={loading}
                      data-testid={`${testId}-logo-remove-btn`}
                      sx={{
                        color: "#dc2626 !important",
                        borderColor: "#fca5a5 !important",
                        backgroundColor: "#fff !important",
                        "&:hover": {
                          backgroundColor: "#fef2f2 !important",
                          borderColor: "#ef4444 !important",
                        },
                      }}
                    >
                      {labels.removeLogoLabel}
                    </PolyFormActionButton>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
                <FieldWithLabel label={labels.clientNameLabel} required>
                  <TextField
                    fullWidth
                    size="small"
                    value={values.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder={labels.clientNamePlaceholder}
                    disabled={loading}
                    sx={opsFieldSx}
                  />
                </FieldWithLabel>
                <FieldWithLabel label={labels.supportEmailLabel} required>
                  <TextField
                    fullWidth
                    size="small"
                    type="email"
                    value={values.supportEmail}
                    onChange={(e) => updateField("supportEmail", e.target.value)}
                    placeholder={labels.supportEmailPlaceholder}
                    disabled={loading}
                    sx={opsFieldSx}
                  />
                </FieldWithLabel>
                <FieldWithLabel label={labels.websiteLabel} required>
                  <TextField
                    fullWidth
                    size="small"
                    value={values.website}
                    onChange={(e) => updateField("website", e.target.value)}
                    placeholder={labels.websitePlaceholder}
                    disabled={loading}
                    sx={opsFieldSx}
                  />
                </FieldWithLabel>
                <FieldWithLabel label={labels.supportPhoneLabel} required>
                  <PhoneInput
                    value={values.supportPhone}
                    onChange={(eventOrValue) => {
                      const nextValue =
                        typeof eventOrValue === "string"
                          ? eventOrValue
                          : eventOrValue?.target?.value ?? "";
                      updateField("supportPhone", nextValue);
                    }}
                    disabled={loading}
                    placeholder={labels.supportPhonePlaceholder}
                    sx={opsFieldSx}
                  />
                </FieldWithLabel>
              </div>

              <FieldWithLabel label={labels.descriptionLabel} required>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={values.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder={labels.descriptionPlaceholder}
                  disabled={loading}
                  sx={opsFieldSx}
                />
              </FieldWithLabel>
            </div>
          </OpsFormCard>

          {availableCountries.length > 0 && (
            <OpsFormCard
              title={labels.operatingCountriesTitle}
              subtitle={labels.operatingCountriesSubtitle}
              icon={<LocationOnOutlinedIcon />}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
                {availableCountries.map((country) => {
                  const checked = values.operatingCountries.includes(country);
                  const onlyOne = checked && values.operatingCountries.length === 1;
                  return (
                    <div
                      key={country}
                      style={{
                        border: `1px solid ${checked ? "#087d70" : "#dce9df"}`,
                        background: checked ? "#f2f9f5" : "#fff",
                        borderRadius: 10,
                        padding: "8px 14px",
                      }}
                    >
                      <FormControlLabel
                        sx={{ m: 0, width: "100%" }}
                        control={
                          <Checkbox
                            size="small"
                            checked={checked}
                            disabled={loading || onlyOne}
                            sx={{ p: 0.25, mr: 1, color: "#8ec1a2", "&.Mui-checked": { color: "#087d70" } }}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...values.operatingCountries, country]
                                : values.operatingCountries.filter((c) => c !== country);
                              updateField("operatingCountries", next);
                            }}
                          />
                        }
                        label={<span style={{ fontSize: 13.5, fontWeight: 650, color: "#173e2c" }}>{country}</span>}
                      />
                    </div>
                  );
                })}
              </div>
            </OpsFormCard>
          )}

          <OpsFormCard
            title={labels.internalNotesTitle}
            subtitle={labels.internalNotesSubtitle}
            icon={<BusinessOutlinedIcon />}
          >
            <TextField
              fullWidth
              multiline
              rows={4}
              value={values.notes}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder={labels.internalNotesPlaceholder}
              disabled={loading}
              sx={opsFieldSx}
            />
          </OpsFormCard>
        </div>
      )}

      {/* TAB 3: ADDRESSES & LOCATIONS */}
      {activeTab === "addresses" && (
        <OpsFormCard
          title={labels.addressesTitle}
          subtitle={labels.addressesSubtitle}
          icon={<LocationOnOutlinedIcon />}
          headerAction={
            <PolyFormActionButton
              type="button"
              appearance="secondary"
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setShowAddAddress((prev) => !prev)}
            >
              {showAddAddress ? labels.cancelAddAddressLabel : labels.addAddressLabel}
            </PolyFormActionButton>
          }
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {showAddAddress && (
              <div
                style={{
                  border: "1px solid #cce3d6",
                  borderRadius: 12,
                  padding: 16,
                  background: "#f8fcf9",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
                  <FieldWithLabel label={labels.addressTypeLabel}>
                    <TextField
                      select
                      size="small"
                      value={draftAddress.addressType ?? addressTypeOptions[0]?.value ?? "OFFICE"}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, addressType: e.target.value }))}
                      sx={opsFieldSx}
                    >
                      {addressTypeOptions.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.nameOnAddressLabel}>
                    <TextField
                      size="small"
                      value={draftAddress.nameOnAddress ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, nameOnAddress: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.streetAddressLabel} required>
                    <TextField
                      size="small"
                      value={draftAddress.streetAddress ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, streetAddress: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.streetAddress2Label}>
                    <TextField
                      size="small"
                      value={draftAddress.streetAddress2 ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, streetAddress2: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.cityLabel} required>
                    <TextField
                      size="small"
                      value={draftAddress.city ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, city: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.stateLabel}>
                    <TextField
                      size="small"
                      value={draftAddress.state ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, state: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.postalCodeLabel}>
                    <TextField
                      size="small"
                      value={draftAddress.postalCode ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, postalCode: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.countryLabel}>
                    <TextField
                      size="small"
                      value={draftAddress.country ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, country: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.emailOnAddressLabel}>
                    <TextField
                      size="small"
                      type="email"
                      value={draftAddress.emailOnAddress ?? ""}
                      onChange={(e) => setDraftAddress((prev) => ({ ...prev, emailOnAddress: e.target.value }))}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                  <FieldWithLabel label={labels.phoneOnAddressLabel}>
                    <PhoneInput
                      value={draftAddress.phoneOnAddress ?? ""}
                      onChange={(eventOrValue) => {
                        const nextValue =
                          typeof eventOrValue === "string"
                            ? eventOrValue
                            : eventOrValue?.target?.value ?? "";
                        setDraftAddress((prev) => ({ ...prev, phoneOnAddress: nextValue }));
                      }}
                      placeholder={labels.supportPhonePlaceholder}
                      sx={opsFieldSx}
                    />
                  </FieldWithLabel>
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                  <PolyFormActionButton type="button" appearance="green" size="small" onClick={handleAddDraftAddress}>
                    {labels.saveAddressLabel}
                  </PolyFormActionButton>
                </div>
              </div>
            )}

            {values.addresses.length > 0 ? (
              <StorefrontAddressBookCard
                addresses={values.addresses}
                labels={addressBookLabels ?? DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS}
                onMakeDefault={(address) => {
                  updateField(
                    "addresses",
                    values.addresses.map((item) => ({
                      ...item,
                      isPrimary: item.addressId === address.addressId,
                    })),
                  );
                  toast.success(labels.toastDefaultAddressUpdated);
                }}
                onRemove={(address) => {
                  updateField(
                    "addresses",
                    values.addresses.filter((item) => item.addressId !== address.addressId),
                  );
                  toast.info(labels.toastAddressRemoved);
                }}
              />
            ) : (
              <p style={{ margin: 0, color: "#5f746b", fontSize: 13.5 }}>{labels.emptyAddressesMessage}</p>
            )}
          </div>
        </OpsFormCard>
      )}

      {/* TAB 4: FEATURES */}
      {activeTab === "features" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {adminFeatures.length > 0 &&
            renderFeatureGroup(labels.adminFeaturesTitle, labels.adminFeaturesSubtitle, adminFeatures)}
          {storefrontFeatures.length > 0 &&
            renderFeatureGroup(labels.storefrontFeaturesTitle, labels.storefrontFeaturesSubtitle, storefrontFeatures)}
          {features.length === 0 && (
            <OpsFormCard
              title={labels.featuresEmptyTitle}
              subtitle={labels.featuresEmptySubtitle}
              icon={<TuneOutlinedIcon />}
            >
              <p style={{ margin: 0, color: "#5f746b", fontSize: 13.5 }}>{labels.featuresEmptyMessage}</p>
            </OpsFormCard>
          )}
        </div>
      )}
    </div>
  );
}
