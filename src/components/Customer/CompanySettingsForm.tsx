import { createContext, useCallback, useContext, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import Autocomplete from "@mui/material/Autocomplete";
import Avatar from "@mui/material/Avatar";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import Collapse from "@mui/material/Collapse";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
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
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { FieldType, PhoneInput, type PolyFormProps } from "@simplishelf/polyform";
import { ProviderSetupGuide, type ProviderSetupStep } from "../Integrations";
import { IsolatedPolyFormCard, OpsFormCard } from "../Content/OpsFormCard";
import { OpsModal } from "../Dialog/OpsModal";
import { PolyFormActionButton, PolyFormFillTestDataButton } from "../Content/PolyFormCards";
import { GridChip } from "../Grid/GridChip";
import { toast } from "../Toast";
import {
  DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
  type StorefrontAddressBookCardLabels,
} from "./StorefrontAddressBookCard";

export type CompanySettingsTab = "integrations" | "profile" | "addresses" | "features" | "support";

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
  serviceableAreas: CompanyServiceableArea[];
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

export interface CompanyLocationStateOption {
  name: string;
  code?: string;
  cities: readonly string[];
}

export interface CompanyLocationCountryOption {
  name: string;
  code?: string;
  flag?: string;
  states: readonly CompanyLocationStateOption[];
}

export interface CompanyServiceableCityEntry {
  city: string;
  zipCodes: string[];
}

export interface CompanyServiceableStateEntry {
  state: string;
  stateCode?: string;
  cities: CompanyServiceableCityEntry[];
}

export interface CompanyServiceableArea {
  country: string;
  countryCode?: string;
  states: CompanyServiceableStateEntry[];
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
  tabSupport?: string;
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
  /** Caller-supplied operational country options (names). */
  availableCountries?: readonly string[];
  /** Caller-supplied Country -> State -> City dataset for operational coverage & serviceable zip codes. */
  locationData?: readonly CompanyLocationCountryOption[];
  /** Optional on-demand loader for all countries (called ONLY when user clicks Load countries). */
  onLoadCountries?: () => Promise<readonly CompanyLocationCountryOption[]>;
  /** Optional on-demand loader for all states of a country (called ONLY when user clicks Load states). */
  onLoadStates?: (countryCode: string, countryName: string) => Promise<readonly CompanyLocationStateOption[]>;
  /** Optional on-demand loader for all cities of a state (called ONLY when user clicks Load cities). */
  onLoadCities?: (countryCode: string, stateCode: string, stateName: string) => Promise<readonly string[]>;
  /** Optional on-demand loader for real postal/zip codes of a city. */
  onLoadZipCodes?: (countryCode: string, stateCode: string, cityName: string) => Promise<readonly string[]>;
  /** Optional bulk loader returning `normalizedCityName -> zipCodes[]` for an entire state in ONE request. */
  onLoadStateZipCodes?: (countryCode: string, stateCode: string, stateName: string) => Promise<Record<string, string[]>>;
  /** Optional status text shown next to the Operational Countries header (e.g. "99/100 API calls left today"). */
  locationQuotaLabel?: string;
  /** Caller-supplied address type options for the inline add-address form. */
  addressTypeOptions?: readonly CompanySettingsAddressTypeOption[];
  /** Which tabs to render and in what order. */
  visibleTabs?: readonly CompanySettingsTab[];
  /** Optional custom content rendered in the Support tab (e.g. SupportGrid). */
  supportTabContent?: ReactNode;
  /** Optional count/badge shown on the Support tab. */
  supportBadge?: string;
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
  tabSupport: "Support Tickets",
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

const cleanListboxSx = {
  "& .MuiAutocomplete-option[aria-selected='true']": {
    backgroundColor: "transparent !important",
  },
  "& .MuiAutocomplete-option[aria-selected='true']:hover, & .MuiAutocomplete-option[aria-selected='true'].Mui-focused": {
    backgroundColor: "#f2f9f5 !important",
  },
  "& .MuiAutocomplete-option:hover, & .MuiAutocomplete-option.Mui-focused": {
    backgroundColor: "#f6faf7 !important",
  },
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
    serviceableAreas: Array.isArray(initialValues?.serviceableAreas)
      ? initialValues.serviceableAreas.map((area) => ({
          country: area.country,
          countryCode: area.countryCode,
          states: Array.isArray(area.states)
            ? area.states.map((st) => ({
                state: st.state,
                stateCode: st.stateCode,
                cities: Array.isArray(st.cities)
                  ? st.cities.map((c) => ({ city: c.city, zipCodes: [...(c.zipCodes ?? [])] }))
                  : [],
              }))
            : [],
        }))
      : [],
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
  locationData = [],
  onLoadCountries,
  onLoadStates,
  onLoadCities,
  onLoadZipCodes,
  onLoadStateZipCodes,
  locationQuotaLabel,
  addressTypeOptions = [
    { value: "OFFICE", label: "Office / HQ" },
    { value: "WAREHOUSE", label: "Warehouse" },
    { value: "BILLING", label: "Billing" },
    { value: "FULFILLMENT", label: "Fulfillment Center" },
  ],
  visibleTabs,
  supportTabContent,
  supportBadge,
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

  const resolvedVisibleTabs: readonly CompanySettingsTab[] = useMemo(
    () =>
      visibleTabs ??
      (supportTabContent
        ? ["integrations", "profile", "addresses", "features", "support"]
        : ["integrations", "profile", "addresses", "features"]),
    [visibleTabs, supportTabContent],
  );
  const resolvedDefaultTab = defaultTab ?? resolvedVisibleTabs[0] ?? "integrations";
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
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const addressForm = useForm<{ address: Record<string, any> }>({
    defaultValues: { address: createEmptyAddress(addressTypeOptions[0]?.value ?? "OFFICE") },
  });
  const [dynamicCountries, setDynamicCountries] = useState<CompanyLocationCountryOption[] | null>(null);
  const [dynamicStatesByCountry, setDynamicStatesByCountry] = useState<Record<string, CompanyLocationStateOption[]>>({});
  const [dynamicCitiesByKey, setDynamicCitiesByKey] = useState<Record<string, string[]>>({});
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStatesFor, setLoadingStatesFor] = useState<Record<string, boolean>>({});
  const [loadingCitiesFor, setLoadingCitiesFor] = useState<Record<string, boolean>>({});
  const [loadingZipsFor, setLoadingZipsFor] = useState<Record<string, boolean>>({});
  const [zipDrafts, setZipDrafts] = useState<Record<string, string>>({});
  const [cityZipSearch, setCityZipSearch] = useState<Record<string, string>>({});
  const [cityFeedLimit, setCityFeedLimit] = useState<Record<string, number>>({});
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
    if (resolvedVisibleTabs.includes("profile") && !values.name.trim()) {
      setActiveTab("profile");
      toast.error(labels.toastNameRequired);
      return;
    }
    await onSave?.(values);
    toast.success(labels.toastSaved);
  };

  const openAddAddressModal = () => {
    setEditingAddressId(null);
    addressForm.reset({ address: createEmptyAddress(addressTypeOptions[0]?.value ?? "OFFICE") });
    setAddressModalOpen(true);
  };

  const openEditAddressModal = (address: StorefrontAddressBookCardData) => {
    setEditingAddressId(address.addressId);
    addressForm.reset({ address: { ...address } });
    setAddressModalOpen(true);
  };

  const handleSaveAddressModal = () => {
    const raw = (addressForm.getValues("address") ?? {}) as Record<string, any>;
    const streetAddress = String(raw.streetAddress ?? raw.addressLine1 ?? "").trim();
    const city = String(raw.city ?? "").trim();
    if (!streetAddress || !city) {
      toast.error(labels.toastAddressRequired);
      return;
    }
    const normalized: StorefrontAddressBookCardData = {
      addressId: editingAddressId ?? Date.now(),
      addressType: raw.addressType ?? addressTypeOptions[0]?.value ?? "OFFICE",
      nameOnAddress: raw.nameOnAddress ?? "",
      emailOnAddress: raw.emailOnAddress ?? "",
      phoneOnAddress: raw.phoneOnAddress ?? "",
      streetAddress,
      streetAddress2: raw.streetAddress2 ?? raw.addressLine2 ?? "",
      streetAddress3: raw.streetAddress3 ?? raw.addressLine3 ?? "",
      city,
      state: raw.state ?? "",
      postalCode: raw.postalCode ?? "",
      country: raw.country ?? "United States",
      countryCode: raw.countryCode ?? "US",
      isPrimary: editingAddressId != null ? Boolean(raw.isPrimary) : values.addresses.length === 0,
    };
    if (editingAddressId != null) {
      updateField(
        "addresses",
        values.addresses.map((item) => (item.addressId === editingAddressId ? normalized : item)),
      );
      toast.success("Address updated.");
    } else {
      updateField("addresses", [...values.addresses, normalized]);
      toast.success(labels.toastAddressAdded);
    }
    setAddressModalOpen(false);
    setEditingAddressId(null);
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
    support: {
      label: labels.tabSupport,
      icon: <SupportAgentOutlinedIcon sx={{ fontSize: 18 }} />,
      badge: supportBadge,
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

  const renderIntegrationsTab = (): JSX.Element => (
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
                            footer={selectedIntegration.footer}
                            showHeader={false}
                            bare
                          />
                        )}
                      </Collapse>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
                      {selectedIntegration.fields.map((field) => {
                        const pwKey = `${selectedIntegration.id}-${field.key}`;
                        const isVisible = Boolean(visiblePasswords[pwKey]);
                        const isMasked = !field.disabled && field.type !== "number";
                        const fieldValue = field.readOnlyValue ?? values.credentials[field.key] ?? "";
                        return (
                          <FieldWithLabel key={field.key} label={field.label}>
                            <TextField
                              fullWidth
                              size="small"
                              type={isMasked && !isVisible ? "password" : field.type === "password" ? "text" : field.type}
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
                                isMasked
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
                      {(() => {
                        const expiryKey = `${selectedIntegration.id}ExpiresAt`;
                        const expiryValue = String(values.credentials[expiryKey] ?? "");
                        const daysLeft = expiryValue
                          ? Math.ceil((new Date(`${expiryValue}T23:59:59`).getTime() - Date.now()) / 86_400_000)
                          : null;
                        const statusStyle =
                          daysLeft == null
                            ? null
                            : daysLeft < 0
                              ? { color: "#b42318", bg: "#fef3f2", border: "#fecdca", text: `Expired ${Math.abs(daysLeft)}d ago` }
                              : daysLeft <= 30
                                ? { color: "#b54708", bg: "#fffaeb", border: "#fedf89", text: `Expires in ${daysLeft}d` }
                                : { color: "#087d70", bg: "#eef7f3", border: "#c6e2d5", text: `Valid · ${daysLeft}d left` };
                        return (
                          <FieldWithLabel key={expiryKey} label="Expiration Date">
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <TextField
                                fullWidth
                                size="small"
                                type="date"
                                value={expiryValue}
                                onChange={(e) => updateCredential(expiryKey, e.target.value)}
                                disabled={loading}
                                sx={opsFieldSx}
                              />
                              {statusStyle && (
                                <span
                                  style={{
                                    flexShrink: 0,
                                    whiteSpace: "nowrap",
                                    fontSize: 11.5,
                                    fontWeight: 700,
                                    padding: "4px 10px",
                                    borderRadius: 999,
                                    color: statusStyle.color,
                                    background: statusStyle.bg,
                                    border: `1px solid ${statusStyle.border}`,
                                  }}
                                >
                                  {statusStyle.text}
                                </span>
                              )}
                            </div>
                          </FieldWithLabel>
                        );
                      })()}
                    </div>
                  </div>
                </OpsFormCard>
              )}
            </>
          )}
        </div>
  );

  const renderProfileTab = (): JSX.Element => (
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
                    label=""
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

          {(availableCountries.length > 0 || locationData.length > 0 || Boolean(onLoadCountries)) && (() => {
            const countryList: CompanyLocationCountryOption[] =
              dynamicCountries && dynamicCountries.length > 0
                ? dynamicCountries
                : locationData.length > 0
                  ? [...locationData]
                  : availableCountries.map((name) => ({ name, states: [] }));

            const getArea = (countryName: string, countryCode?: string): CompanyServiceableArea =>
              values.serviceableAreas.find((a) => a.country === countryName) ?? {
                country: countryName,
                countryCode,
                states: [],
              };

            const upsertArea = (nextArea: CompanyServiceableArea) => {
              const exists = values.serviceableAreas.some((a) => a.country === nextArea.country);
              updateField(
                "serviceableAreas",
                exists
                  ? values.serviceableAreas.map((a) => (a.country === nextArea.country ? nextArea : a))
                  : [...values.serviceableAreas, nextArea],
              );
            };

            const handleLoadCountries = async () => {
              if (!onLoadCountries || dynamicCountries || loadingCountries) return;
              setLoadingCountries(true);
              try {
                const loaded = await onLoadCountries();
                setDynamicCountries([...loaded]);
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed to load countries.");
              } finally {
                setLoadingCountries(false);
              }
            };

            const handleLoadStates = async (countryObj: CompanyLocationCountryOption) => {
              if (!onLoadStates || !countryObj.code || dynamicStatesByCountry[countryObj.name] || loadingStatesFor[countryObj.code]) return;
              setLoadingStatesFor((prev) => ({ ...prev, [countryObj.code!]: true }));
              try {
                const loaded = await onLoadStates(countryObj.code, countryObj.name);
                setDynamicStatesByCountry((prev) => ({ ...prev, [countryObj.name]: [...loaded] }));
              } catch (err) {
                toast.error(err instanceof Error ? err.message : `Failed to load states for ${countryObj.name}.`);
              } finally {
                setLoadingStatesFor((prev) => ({ ...prev, [countryObj.code!]: false }));
              }
            };

            const handleLoadCities = async (
              countryCode: string | undefined,
              stateCode: string | undefined,
              stateName: string,
            ): Promise<string[] | null> => {
              if (!onLoadCities || !countryCode || !stateCode) return null;
              const key = `${countryCode}:${stateCode}`;
              if (dynamicCitiesByKey[key]) return dynamicCitiesByKey[key];
              if (loadingCitiesFor[key]) return null;
              setLoadingCitiesFor((prev) => ({ ...prev, [key]: true }));
              try {
                const loaded = [...(await onLoadCities(countryCode, stateCode, stateName))];
                setDynamicCitiesByKey((prev) => ({ ...prev, [key]: loaded }));
                return loaded;
              } catch (err) {
                toast.error(err instanceof Error ? err.message : `Failed to load cities for ${stateName}.`);
                return null;
              } finally {
                setLoadingCitiesFor((prev) => ({ ...prev, [key]: false }));
              }
            };

            const handleLoadZipCodesForCity = async (
              area: CompanyServiceableArea,
              stateIdx: number,
              cityIdx: number,
              countryCode: string | undefined,
              stateCode: string | undefined,
              cityName: string,
            ) => {
              const zipKey = `${countryCode ?? area.country}:${stateCode ?? stateIdx}:${cityName}`;
              if (!onLoadZipCodes || !countryCode || !stateCode) {
                const nextStates = area.states.map((st, sI) =>
                  sI !== stateIdx
                    ? st
                    : {
                        ...st,
                        cities: st.cities.map((c, cI) =>
                          cI !== cityIdx ? c : { ...c, zipCodes: ["ALL"] },
                        ),
                      },
                );
                upsertArea({ ...area, states: nextStates });
                return;
              }
              if (loadingZipsFor[zipKey]) return;
              setLoadingZipsFor((prev) => ({ ...prev, [zipKey]: true }));
              try {
                const zips = await onLoadZipCodes(countryCode, stateCode, cityName);
                if (zips.length === 0) {
                  toast.info(`No postal codes returned for ${cityName}. You can add them manually.`);
                  return;
                }
                const nextStates = area.states.map((st, sI) =>
                  sI !== stateIdx
                    ? st
                    : {
                        ...st,
                        cities: st.cities.map((c, cI) =>
                          cI !== cityIdx
                            ? c
                            : {
                                ...c,
                                zipCodes: Array.from(
                                  new Set([...c.zipCodes.filter((z) => z !== "ALL"), ...zips]),
                                ),
                              },
                        ),
                      },
                );
                upsertArea({ ...area, states: nextStates });
                toast.success(`Added ${zips.length} zip codes for ${cityName}.`);
              } catch (err) {
                toast.error(err instanceof Error ? err.message : `Failed to load zip codes for ${cityName}.`);
              } finally {
                setLoadingZipsFor((prev) => ({ ...prev, [zipKey]: false }));
              }
            };

            const addZipCodesToCity = (
              area: CompanyServiceableArea,
              stateIdx: number,
              cityIdx: number,
              rawInput: string,
              draftKey: string,
            ) => {
              const parsed = rawInput
                .split(/[\s,;]+/)
                .map((z) => z.trim())
                .filter(Boolean);
              if (parsed.length === 0) return;
              const nextStates = area.states.map((st, sI) => {
                if (sI !== stateIdx) return st;
                return {
                  ...st,
                  cities: st.cities.map((c, cI) => {
                    if (cI !== cityIdx) return c;
                    return { ...c, zipCodes: Array.from(new Set([...c.zipCodes, ...parsed])) };
                  }),
                };
              });
              upsertArea({ ...area, states: nextStates });
              setZipDrafts((prev) => ({ ...prev, [draftKey]: "" }));
            };

            return (
              <OpsFormCard
                title={labels.operatingCountriesTitle}
                subtitle={labels.operatingCountriesSubtitle}
                icon={<LocationOnOutlinedIcon />}
                headerAction={
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {locationQuotaLabel && (
                      <GridChip label={locationQuotaLabel} color="#4e6b5d" variant="soft" size="small" />
                    )}
                    <GridChip
                      label={`${values.operatingCountries.length} ${values.operatingCountries.length === 1 ? "country" : "countries"}`}
                      color="#0f766e"
                      variant="soft"
                      size="small"
                    />
                  </div>
                }
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Multi-select Country Dropdown */}
                  <FieldWithLabel label="Select operational countries">
                    <Autocomplete
                      multiple
                      size="small"
                      disableCloseOnSelect
                      options={countryList}
                      loading={loadingCountries}
                      value={values.operatingCountries.map(
                        (name) => countryList.find((c) => c.name === name) ?? { name, states: [] },
                      )}
                      isOptionEqualToValue={(option, value) => option.name === value.name}
                      getOptionLabel={(option) =>
                        `${option.flag ? `${option.flag} ` : ""}${option.name}${option.code ? ` (${option.code})` : ""}`
                      }
                      onOpen={() => {
                        void handleLoadCountries();
                      }}
                      ListboxProps={{ sx: cleanListboxSx }}
                      onChange={(_, nextSelected) => {
                        const nextNames = nextSelected.map((c) => c.name);
                        updateField("operatingCountries", nextNames);
                        // Ensure area entries stay synced for newly selected countries
                        const kept = values.serviceableAreas.filter((a) => nextNames.includes(a.country));
                        for (const sel of nextSelected) {
                          if (!kept.some((a) => a.country === sel.name)) {
                            kept.push({ country: sel.name, countryCode: sel.code, states: [] });
                          }
                        }
                        updateField("serviceableAreas", kept);
                      }}
                      renderOption={(props, option, { selected }) => (
                        <li {...props} key={option.name}>
                          <Checkbox
                            size="small"
                            checked={selected}
                            sx={{ p: 0.25, mr: 1, color: "#8ec1a2", "&.Mui-checked": { color: "#087d70" } }}
                          />
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            {option.flag ? <span>{option.flag}</span> : null}
                            <span>{option.name}</span>
                            {option.code ? (
                              <span style={{ fontSize: 12, color: "#5f746b" }}>({option.code})</span>
                            ) : null}
                          </span>
                        </li>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder={
                            loadingCountries
                              ? "Loading countries..."
                              : `Search & select countries (${countryList.length} available)...`
                          }
                          sx={opsFieldSx}
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <>
                                {loadingCountries ? <CircularProgress color="inherit" size={16} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            ),
                          }}
                        />
                      )}
                    />
                  </FieldWithLabel>

                  {/* Selected Country Cards */}
                  {values.operatingCountries.length === 0 ? (
                    <p style={{ margin: 0, color: "#5f746b", fontSize: 13 }}>
                      Select one or more countries above to configure states, cities, and serviceable zip codes.
                    </p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      {values.operatingCountries.map((countryName) => {
                        const countryObj =
                          countryList.find((c) => c.name === countryName) ??
                          locationData.find((c) => c.name === countryName) ?? {
                            name: countryName,
                            states: [],
                          };
                        const area = getArea(countryName, countryObj.code);
                        const mergedStates: CompanyLocationStateOption[] =
                          dynamicStatesByCountry[countryName] ?? [...(countryObj.states ?? [])];
                        const isLoadingStates = Boolean(countryObj.code && loadingStatesFor[countryObj.code]);
                        const totalCities = area.states.reduce((sum, st) => sum + st.cities.length, 0);
                        const totalZips = area.states.reduce(
                          (sum, st) => sum + st.cities.reduce((zSum, c) => zSum + c.zipCodes.length, 0),
                          0,
                        );

                        return (
                          <div
                            key={countryName}
                            style={{
                              borderTop: "1px solid #e4ece6",
                              paddingTop: 16,
                              display: "flex",
                              flexDirection: "column",
                              gap: 14,
                            }}
                          >
                            {/* Country card header */}
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                <strong style={{ fontSize: 15, color: "#173e2c", display: "inline-flex", alignItems: "center", gap: 6 }}>
                                  {countryObj.flag ? <span>{countryObj.flag}</span> : null}
                                  {countryName}
                                </strong>
                                {countryObj.code && (
                                  <GridChip label={countryObj.code} color="#4e6b5d" variant="soft" size="small" />
                                )}
                                <span style={{ fontSize: 12, color: "#5f746b" }}>
                                  {area.states.length} {area.states.length === 1 ? "state" : "states"} · {totalCities}{" "}
                                  {totalCities === 1 ? "city" : "cities"} · {totalZips} zip codes
                                </span>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <PolyFormActionButton
                                  type="button"
                                  appearance="secondary"
                                  size="small"
                                  startIcon={<AddIcon fontSize="small" />}
                                  onClick={() => {
                                    void handleLoadStates(countryObj);
                                    upsertArea({
                                      ...area,
                                      countryCode: countryObj.code,
                                      states: [...area.states, { state: "", cities: [] }],
                                    });
                                  }}
                                >
                                  Add state
                                </PolyFormActionButton>
                                <PolyFormActionButton
                                  type="button"
                                  appearance="secondary"
                                  variant="outlined"
                                  size="small"
                                  startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                                  onClick={() => {
                                    updateField(
                                      "operatingCountries",
                                      values.operatingCountries.filter((c) => c !== countryName),
                                    );
                                    updateField(
                                      "serviceableAreas",
                                      values.serviceableAreas.filter((a) => a.country !== countryName),
                                    );
                                  }}
                                  sx={{
                                    color: "#dc2626 !important",
                                    borderColor: "#fca5a5 !important",
                                    backgroundColor: "#fff !important",
                                    "&:hover": { backgroundColor: "#fef2f2 !important", borderColor: "#ef4444 !important" },
                                  }}
                                >
                                  Remove
                                </PolyFormActionButton>
                              </div>
                            </div>

                            {/* State entries */}
                            {area.states.length === 0 ? (
                              <p style={{ margin: 0, color: "#5f746b", fontSize: 13 }}>
                                No states configured yet. Click <strong>Add state</strong> to pick a state, select cities, and add serviceable zip codes.
                              </p>
                            ) : (
                              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                {area.states.map((stateEntry, stateIdx) => {
                                  const matchedStateObj = mergedStates.find((s) => s.name === stateEntry.state);
                                  const effectiveStateCode = stateEntry.stateCode ?? matchedStateObj?.code;
                                  const cityKey =
                                    countryObj.code && effectiveStateCode
                                      ? `${countryObj.code}:${effectiveStateCode}`
                                      : "";
                                  const isLoadingCities = Boolean(cityKey && loadingCitiesFor[cityKey]);
                                  const cityOptions = Array.from(
                                    new Set([
                                      ...(cityKey ? (dynamicCitiesByKey[cityKey] ?? []) : []),
                                      ...(matchedStateObj?.cities ?? []),
                                    ]),
                                  ).sort((a, b) => a.localeCompare(b));
                                  const selectedCityNames = stateEntry.cities.map((c) => c.city);
                                  const usedStateNames = new Set(
                                    area.states.filter((_, i) => i !== stateIdx).map((s) => s.state),
                                  );
                                  const availableStateOptions = mergedStates
                                    .map((s) => s.name)
                                    .filter((n) => !usedStateNames.has(n));

                                  return (
                                    <div
                                      key={`${countryName}-state-${stateIdx}`}
                                      style={{
                                        borderLeft: "2px solid #cce3d6",
                                        paddingLeft: 14,
                                        paddingTop: 2,
                                        paddingBottom: 2,
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: 12,
                                      }}
                                    >
                                      <div style={{ display: "grid", gridTemplateColumns: "minmax(200px, 1fr) minmax(240px, 1.5fr) auto", gap: 12, alignItems: "start" }}>
                                        <FieldWithLabel label={`State / Province ${stateIdx + 1}`}>
                                          <Autocomplete
                                            size="small"
                                            options={availableStateOptions}
                                            value={stateEntry.state || null}
                                            loading={isLoadingStates}
                                            onOpen={() => {
                                              void handleLoadStates(countryObj);
                                            }}
                                            onChange={(_, nextStateName) => {
                                              const stObj = mergedStates.find((s) => s.name === nextStateName);
                                              const nextStates = area.states.map((st, i) =>
                                                i === stateIdx
                                                  ? {
                                                      state: nextStateName ?? "",
                                                      stateCode: stObj?.code,
                                                      cities: [],
                                                    }
                                                  : st,
                                              );
                                              upsertArea({ ...area, states: nextStates });
                                              if (nextStateName && stObj?.code && countryObj.code) {
                                                void handleLoadCities(countryObj.code, stObj.code, nextStateName);
                                              }
                                            }}
                                            renderInput={(params) => (
                                              <TextField
                                                {...params}
                                                placeholder={isLoadingStates ? "Loading states..." : "Select a state..."}
                                                sx={opsFieldSx}
                                                InputProps={{
                                                  ...params.InputProps,
                                                  endAdornment: (
                                                    <>
                                                      {isLoadingStates ? <CircularProgress color="inherit" size={16} /> : null}
                                                      {params.InputProps.endAdornment}
                                                    </>
                                                  ),
                                                }}
                                              />
                                            )}
                                          />
                                        </FieldWithLabel>

                                        <div style={{ display: "flex", flexDirection: "column", gap: 5, minWidth: 0 }}>
                                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                                            <label style={{ fontSize: 12.5, fontWeight: 700, color: "#173e2c" }}>
                                              Cities (select multiple)
                                            </label>
                                            {stateEntry.state && (cityOptions.length > 0 || stateEntry.cities.length > 0) && (
                                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                {((Boolean(onLoadCities && countryObj.code && effectiveStateCode && !dynamicCitiesByKey[cityKey])) ||
                                                  (cityOptions.length > 0 && selectedCityNames.length < cityOptions.length)) && (
                                                  <button
                                                    type="button"
                                                    disabled={isLoadingCities}
                                                    onClick={async () => {
                                                      let fullCityList = cityOptions;
                                                      if (onLoadCities && countryObj.code && effectiveStateCode && !dynamicCitiesByKey[cityKey]) {
                                                        const fetched = await handleLoadCities(countryObj.code, effectiveStateCode, stateEntry.state);
                                                        if (fetched && fetched.length > 0) {
                                                          fullCityList = Array.from(new Set(fetched)).sort((a, b) => a.localeCompare(b));
                                                        }
                                                      }
                                                      const existingByName = new Map(
                                                        stateEntry.cities.map((c) => [c.city, c]),
                                                      );
                                                      const allCities: CompanyServiceableCityEntry[] = fullCityList.map(
                                                        (cityName) => existingByName.get(cityName) ?? { city: cityName, zipCodes: [] },
                                                      );
                                                      const nextStates = area.states.map((st, i) =>
                                                        i === stateIdx ? { ...st, cities: allCities } : st,
                                                      );
                                                      upsertArea({ ...area, states: nextStates });
                                                    }}
                                                    style={{
                                                      border: "none",
                                                      background: "transparent",
                                                      color: "#087d70",
                                                      fontSize: 11.5,
                                                      fontWeight: 700,
                                                      cursor: isLoadingCities ? "wait" : "pointer",
                                                      padding: 0,
                                                    }}
                                                  >
                                                    {isLoadingCities
                                                      ? "Loading cities..."
                                                      : onLoadCities && countryObj.code && effectiveStateCode && !dynamicCitiesByKey[cityKey]
                                                        ? "Select all cities"
                                                        : `Select all (${cityOptions.length})`}
                                                  </button>
                                                )}
                                                {stateEntry.cities.length > 0 && (
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      const nextStates = area.states.map((st, i) =>
                                                        i === stateIdx ? { ...st, cities: [] } : st,
                                                      );
                                                      upsertArea({ ...area, states: nextStates });
                                                    }}
                                                    style={{
                                                      border: "none",
                                                      background: "transparent",
                                                      color: "#64748b",
                                                      fontSize: 11.5,
                                                      fontWeight: 650,
                                                      cursor: "pointer",
                                                      padding: 0,
                                                    }}
                                                  >
                                                    Clear
                                                  </button>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                          <Autocomplete
                                            multiple
                                            limitTags={4}
                                            size="small"
                                            disableCloseOnSelect
                                            freeSolo
                                            disabled={!stateEntry.state}
                                            options={cityOptions}
                                            filterOptions={(opts, state) => {
                                              const q = state.inputValue.trim().toLocaleLowerCase();
                                              const matched = q
                                                ? opts.filter((o) => o.toLocaleLowerCase().includes(q))
                                                : opts;
                                              return matched.slice(0, 100);
                                            }}
                                            value={selectedCityNames}
                                            ListboxProps={{ sx: cleanListboxSx }}
                                            renderOption={(props, option, { selected }) => (
                                              <li {...props} key={option}>
                                                <Checkbox
                                                  size="small"
                                                  checked={selected}
                                                  sx={{ p: 0.25, mr: 1, color: "#8ec1a2", "&.Mui-checked": { color: "#087d70" } }}
                                                />
                                                <span style={{ fontSize: 13 }}>{option}</span>
                                              </li>
                                            )}
                                            renderTags={(tagValue, getTagProps) => {
                                              const maxVisible = 4;
                                              const visible = tagValue.slice(0, maxVisible);
                                              const extra = tagValue.length - visible.length;
                                              return (
                                                <>
                                                  {visible.map((option, index) => {
                                                    const { key, onDelete, ...rest } = getTagProps({ index });
                                                    return (
                                                      <span
                                                        key={key}
                                                        {...rest}
                                                        style={{
                                                          display: "inline-flex",
                                                          alignItems: "center",
                                                          gap: 4,
                                                          height: 24,
                                                          padding: "0 7px",
                                                          margin: "2px 3px 2px 0",
                                                          borderRadius: 999,
                                                          background: "#eaf5ef",
                                                          color: "#173e2c",
                                                          border: "1px solid #cce3d6",
                                                          fontSize: 12,
                                                          fontWeight: 600,
                                                          maxWidth: 140,
                                                          overflow: "hidden",
                                                          textOverflow: "ellipsis",
                                                          whiteSpace: "nowrap",
                                                        }}
                                                      >
                                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{option}</span>
                                                        <button
                                                          type="button"
                                                          onClick={(e) => {
                                                            e.stopPropagation();
                                                            onDelete(e);
                                                          }}
                                                          aria-label={`Remove ${option}`}
                                                          style={{
                                                            border: "none",
                                                            background: "transparent",
                                                            color: "#5f746b",
                                                            cursor: "pointer",
                                                            padding: 0,
                                                            fontSize: 13,
                                                            lineHeight: 1,
                                                          }}
                                                        >
                                                          ×
                                                        </button>
                                                      </span>
                                                    );
                                                  })}
                                                  {extra > 0 && (
                                                    <span
                                                      style={{
                                                        display: "inline-flex",
                                                        alignItems: "center",
                                                        height: 24,
                                                        padding: "0 8px",
                                                        margin: "2px 3px 2px 0",
                                                        borderRadius: 999,
                                                        background: "#087d70",
                                                        color: "#fff",
                                                        fontSize: 11.5,
                                                        fontWeight: 700,
                                                        whiteSpace: "nowrap",
                                                      }}
                                                    >
                                                      +{extra.toLocaleString()} more
                                                    </span>
                                                  )}
                                                </>
                                              );
                                            }}
                                            loading={isLoadingCities}
                                            onOpen={() => {
                                              if (countryObj.code && effectiveStateCode) {
                                                void handleLoadCities(countryObj.code, effectiveStateCode, stateEntry.state);
                                              }
                                            }}
                                            onChange={(_, nextCityNames) => {
                                              const nextCities: CompanyServiceableCityEntry[] = nextCityNames.map((cityName) => {
                                                const existing = stateEntry.cities.find((c) => c.city === cityName);
                                                return existing ?? { city: cityName, zipCodes: [] };
                                              });
                                              const nextStates = area.states.map((st, i) =>
                                                i === stateIdx ? { ...st, cities: nextCities } : st,
                                              );
                                              upsertArea({ ...area, states: nextStates });
                                            }}
                                            renderInput={(params) => (
                                              <TextField
                                                {...params}
                                                placeholder={
                                                  !stateEntry.state
                                                    ? "Select a state first"
                                                    : isLoadingCities
                                                      ? "Loading cities..."
                                                      : "Search or type cities..."
                                                }
                                                sx={opsFieldSx}
                                                InputProps={{
                                                  ...params.InputProps,
                                                  endAdornment: (
                                                    <>
                                                      {isLoadingCities ? <CircularProgress color="inherit" size={16} /> : null}
                                                      {params.InputProps.endAdornment}
                                                    </>
                                                  ),
                                                }}
                                              />
                                            )}
                                          />
                                        </div>

                                        <Tooltip title="Remove state">
                                          <IconButton
                                            size="small"
                                            aria-label={`Remove ${stateEntry.state || `state ${stateIdx + 1}`}`}
                                            onClick={() => {
                                              upsertArea({
                                                ...area,
                                                states: area.states.filter((_, i) => i !== stateIdx),
                                              });
                                            }}
                                            sx={{
                                              color: "#dc2626",
                                              border: "1px solid #fca5a5",
                                              borderRadius: "8px",
                                              width: 38,
                                              height: 38,
                                              marginTop: "22px",
                                              "&:hover": { backgroundColor: "#fef2f2", borderColor: "#ef4444" },
                                            }}
                                          >
                                            <DeleteOutlineOutlinedIcon fontSize="small" />
                                          </IconButton>
                                        </Tooltip>
                                      </div>

                                      {/* Per-city Serviceable Zip Codes (all cities rendered, lightweight rows, scrollable) */}
                                      {stateEntry.cities.length > 0 && (() => {
                                        const stateListKey = `${countryName}|${stateIdx}`;
                                        const filterText = (cityZipSearch[stateListKey] ?? "").trim().toLocaleLowerCase();
                                        const matchedCityEntries = filterText
                                          ? stateEntry.cities
                                              .map((entry, idx) => ({ entry, idx }))
                                              .filter(({ entry }) => entry.city.toLocaleLowerCase().includes(filterText))
                                          : stateEntry.cities.map((entry, idx) => ({ entry, idx }));
                                        const feedLimit = cityFeedLimit[stateListKey] ?? 25;
                                        const visibleCityEntries = matchedCityEntries.slice(0, feedLimit);
                                        const hasMoreToScroll = visibleCityEntries.length < matchedCityEntries.length;

                                        return (
                                        <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 6 }}>
                                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                                            <span style={{ fontSize: 12, fontWeight: 700, color: "#4e6b5d" }}>
                                              Serviceable zip / postal codes by city ({stateEntry.cities.length})
                                            </span>
                                            <button
                                              type="button"
                                              onClick={async () => {
                                                if (!countryObj.code || !effectiveStateCode) {
                                                  toast.error("Country and state code are required to load zip codes.");
                                                  return;
                                                }
                                                const normalizeCity = (val: string) =>
                                                  val
                                                    .trim()
                                                    .toLocaleLowerCase()
                                                    .replace(/[^a-z0-9]+/g, " ")
                                                    .replace(/\s+/g, " ");

                                                if (onLoadStateZipCodes) {
                                                  try {
                                                    toast.info(`Loading all zip codes for ${stateEntry.state}...`);
                                                    const bulk = await onLoadStateZipCodes(
                                                      countryObj.code,
                                                      effectiveStateCode,
                                                      stateEntry.state,
                                                    );
                                                    const bulkKeys = Object.keys(bulk);
                                                    if (bulkKeys.length > 0) {
                                                      let matchedCitiesCount = 0;
                                                      let totalZipCount = 0;
                                                      const nextStates = area.states.map((st, i) => {
                                                        if (i !== stateIdx) return st;
                                                        return {
                                                          ...st,
                                                          cities: st.cities.map((c) => {
                                                            const norm = normalizeCity(c.city);
                                                            const fetched =
                                                              bulk[norm] ??
                                                              bulk[norm.replace(/\bsaint\b/g, "st")] ??
                                                              bulk[norm.replace(/\bfort\b/g, "ft")] ??
                                                              bulk[norm.replace(/\bmount\b/g, "mt")];
                                                            if (!fetched || fetched.length === 0) return c;
                                                            matchedCitiesCount += 1;
                                                            const merged = Array.from(
                                                              new Set([...c.zipCodes.filter((z) => z !== "ALL"), ...fetched]),
                                                            );
                                                            totalZipCount += merged.length;
                                                            return { ...c, zipCodes: merged };
                                                          }),
                                                        };
                                                      });
                                                      upsertArea({ ...area, states: nextStates });
                                                      toast.success(
                                                        `Loaded ${totalZipCount.toLocaleString()} USPS zip codes across ${matchedCitiesCount.toLocaleString()} of ${stateEntry.cities.length.toLocaleString()} cities in ${stateEntry.state}.`,
                                                      );
                                                      return;
                                                    }
                                                  } catch (err) {
                                                    toast.error(err instanceof Error ? err.message : "Failed to load bulk zip codes.");
                                                    return;
                                                  }
                                                }

                                                if (!onLoadZipCodes) {
                                                  toast.info("No zip code loader configured.");
                                                  return;
                                                }
                                                toast.info(`Loading zip codes for ${matchedCityEntries.length} cities...`);
                                                const updates = new Map<string, string[]>();
                                                for (const { entry } of matchedCityEntries) {
                                                  try {
                                                    const zips = await onLoadZipCodes(countryObj.code, effectiveStateCode, entry.city);
                                                    if (zips.length > 0) updates.set(entry.city, [...zips]);
                                                  } catch {
                                                    // Skip cities not covered.
                                                  }
                                                }
                                                const nextStates = area.states.map((st, i) =>
                                                  i !== stateIdx
                                                    ? st
                                                    : {
                                                        ...st,
                                                        cities: st.cities.map((c) => {
                                                          const fetched = updates.get(c.city);
                                                          if (!fetched) return c;
                                                          return {
                                                            ...c,
                                                            zipCodes: Array.from(
                                                              new Set([...c.zipCodes.filter((z) => z !== "ALL"), ...fetched]),
                                                            ),
                                                          };
                                                        }),
                                                      },
                                                );
                                                upsertArea({ ...area, states: nextStates });
                                                toast.success(`Added zip codes for ${updates.size} cities.`);
                                              }}
                                              style={{
                                                border: "none",
                                                background: "transparent",
                                                color: "#087d70",
                                                fontSize: 11.5,
                                                fontWeight: 700,
                                                cursor: "pointer",
                                                padding: 0,
                                              }}
                                            >
                                              Load all zip codes
                                            </button>
                                          </div>
                                          {stateEntry.cities.length > 8 && (
                                            <TextField
                                              size="small"
                                              placeholder={`Filter ${stateEntry.cities.length} selected cities...`}
                                              value={cityZipSearch[stateListKey] ?? ""}
                                              onChange={(e) => {
                                                setCityZipSearch((prev) => ({ ...prev, [stateListKey]: e.target.value }));
                                                setCityFeedLimit((prev) => ({ ...prev, [stateListKey]: 25 }));
                                              }}
                                              sx={{ ...opsFieldSx, maxWidth: 320 }}
                                            />
                                          )}
                                          <div
                                            onScroll={(e) => {
                                              if (!hasMoreToScroll) return;
                                              const el = e.currentTarget;
                                              if (el.scrollHeight - el.scrollTop - el.clientHeight < 140) {
                                                setCityFeedLimit((prev) => ({
                                                  ...prev,
                                                  [stateListKey]: Math.min(
                                                    (prev[stateListKey] ?? 25) + 25,
                                                    matchedCityEntries.length,
                                                  ),
                                                }));
                                              }
                                            }}
                                            style={{
                                              display: "flex",
                                              flexDirection: "column",
                                              maxHeight: 280,
                                              overflowY: "auto",
                                              paddingRight: 6,
                                              borderTop: "1px solid #eef3ef",
                                            }}
                                          >
                                          {visibleCityEntries.map(({ entry: cityEntry, idx: cityIdx }) => {
                                            const draftKey = `${countryName}|${stateIdx}|${cityEntry.city}`;
                                            const zipDraft = zipDrafts[draftKey] ?? "";
                                            const zipKey = `${countryObj.code ?? area.country}:${effectiveStateCode ?? stateIdx}:${cityEntry.city}`;
                                            const isLoadingZips = Boolean(loadingZipsFor[zipKey]);
                                            return (
                                              <div
                                                key={cityEntry.city}
                                                style={{
                                                  display: "flex",
                                                  flexDirection: "column",
                                                  gap: 6,
                                                  padding: "8px 0",
                                                  borderBottom: "1px solid #eef3ef",
                                                }}
                                              >
                                                <div
                                                  style={{
                                                    display: "grid",
                                                    gridTemplateColumns: "minmax(130px, 190px) minmax(0, 1fr) auto auto",
                                                    alignItems: "center",
                                                    gap: 8,
                                                    width: "100%",
                                                  }}
                                                >
                                                  <strong
                                                    style={{
                                                      fontSize: 13,
                                                      color: "#173e2c",
                                                      whiteSpace: "nowrap",
                                                      overflow: "hidden",
                                                      textOverflow: "ellipsis",
                                                    }}
                                                    title={cityEntry.city}
                                                  >
                                                    {cityEntry.city}
                                                  </strong>
                                                  <input
                                                    type="text"
                                                    placeholder="Add zip codes (e.g. 78701, 78702)"
                                                    value={zipDraft}
                                                    onChange={(e) =>
                                                      setZipDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))
                                                    }
                                                    onKeyDown={(e) => {
                                                      if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        addZipCodesToCity(area, stateIdx, cityIdx, zipDraft, draftKey);
                                                      }
                                                    }}
                                                    style={{
                                                      width: "100%",
                                                      minWidth: 0,
                                                      height: 32,
                                                      padding: "0 10px",
                                                      borderRadius: 8,
                                                      border: "1px solid #d5e5d9",
                                                      background: "#fff",
                                                      fontSize: 12.5,
                                                      color: "#173e2c",
                                                      outline: "none",
                                                      boxSizing: "border-box",
                                                    }}
                                                  />
                                                  <button
                                                    type="button"
                                                    disabled={!zipDraft.trim()}
                                                    onClick={() =>
                                                      addZipCodesToCity(area, stateIdx, cityIdx, zipDraft, draftKey)
                                                    }
                                                    style={{
                                                      height: 32,
                                                      padding: "0 14px",
                                                      borderRadius: 8,
                                                      border: "1px solid #c8dfd1",
                                                      background: zipDraft.trim() ? "#fff" : "#f8faf9",
                                                      color: zipDraft.trim() ? "#173e2c" : "#94a3b8",
                                                      fontSize: 12,
                                                      fontWeight: 700,
                                                      cursor: zipDraft.trim() ? "pointer" : "not-allowed",
                                                      boxSizing: "border-box",
                                                      flexShrink: 0,
                                                    }}
                                                  >
                                                    Add
                                                  </button>
                                                  <button
                                                    type="button"
                                                    disabled={isLoadingZips}
                                                    onClick={() =>
                                                      void handleLoadZipCodesForCity(
                                                        area,
                                                        stateIdx,
                                                        cityIdx,
                                                        countryObj.code,
                                                        effectiveStateCode,
                                                        cityEntry.city,
                                                      )
                                                    }
                                                    style={{
                                                      height: 32,
                                                      border: "1px solid #cce3d6",
                                                      background: "#fff",
                                                      color: "#087d70",
                                                      borderRadius: 8,
                                                      padding: "0 12px",
                                                      fontSize: 11.5,
                                                      fontWeight: 700,
                                                      cursor: isLoadingZips ? "wait" : "pointer",
                                                      whiteSpace: "nowrap",
                                                      boxSizing: "border-box",
                                                    }}
                                                  >
                                                    {isLoadingZips ? "Loading zip codes..." : "Select all zip codes"}
                                                  </button>
                                                </div>

                                                {cityEntry.zipCodes.length > 0 && (
                                                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                                                    {cityEntry.zipCodes.map((zip) => (
                                                      <span
                                                        key={zip}
                                                        style={{
                                                          display: "inline-flex",
                                                          alignItems: "center",
                                                          gap: 5,
                                                          padding: "2px 8px",
                                                          borderRadius: 999,
                                                          background: "#eaf5ef",
                                                          color: "#173e2c",
                                                          border: "1px solid #c8dfd1",
                                                          fontSize: 11.5,
                                                          fontWeight: 650,
                                                        }}
                                                      >
                                                        {zip}
                                                        <button
                                                          type="button"
                                                          aria-label={`Remove zip ${zip} from ${cityEntry.city}`}
                                                          onClick={() => {
                                                            const nextStates = area.states.map((st, sI) =>
                                                              sI !== stateIdx
                                                                ? st
                                                                : {
                                                                    ...st,
                                                                    cities: st.cities.map((c, cI) =>
                                                                      cI !== cityIdx
                                                                        ? c
                                                                        : {
                                                                            ...c,
                                                                            zipCodes: c.zipCodes.filter((z) => z !== zip),
                                                                          },
                                                                    ),
                                                                  },
                                                            );
                                                            upsertArea({ ...area, states: nextStates });
                                                          }}
                                                          style={{
                                                            border: "none",
                                                            background: "transparent",
                                                            color: "#dc2626",
                                                            cursor: "pointer",
                                                            padding: 0,
                                                            fontSize: 13,
                                                            lineHeight: 1,
                                                            fontWeight: 700,
                                                          }}
                                                        >
                                                          ×
                                                        </button>
                                                      </span>
                                                    ))}
                                                  </div>
                                                )}
                                              </div>
                                            );
                                          })}
                                          {hasMoreToScroll && (
                                            <div
                                              style={{
                                                padding: "8px 0",
                                                textAlign: "center",
                                                fontSize: 12,
                                                color: "#5f746b",
                                              }}
                                            >
                                              Showing {visibleCityEntries.length.toLocaleString()} of {matchedCityEntries.length.toLocaleString()} cities — scroll to load more
                                            </div>
                                          )}
                                          </div>
                                        </div>
                                        );
                                      })()}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </OpsFormCard>
            );
          })()}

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
  );

  const renderAddressesTab = (): JSX.Element => (
        <>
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
              onClick={openAddAddressModal}
            >
              {labels.addAddressLabel}
            </PolyFormActionButton>
          }
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {values.addresses.length > 0 ? (
              <StorefrontAddressBookCard
                addresses={values.addresses}
                labels={addressBookLabels ?? DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS}
                onEdit={openEditAddressModal}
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

      {/* Reused PolyForm FieldType.Address Modal (same component used across AddEditUser / AddEditLead / Storefront) */}
      <OpsModal
        open={addressModalOpen}
        onClose={() => {
          setAddressModalOpen(false);
          setEditingAddressId(null);
        }}
        title={editingAddressId != null ? "Edit address" : labels.addAddressLabel}
        closeButtonLabel="Close"
        maxWidth="md"
        fullWidth
        dataTestId={`${testId}-address-modal`}
        actions={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10 }}>
            <PolyFormActionButton
              type="button"
              appearance="secondary"
              onClick={() => {
                setAddressModalOpen(false);
                setEditingAddressId(null);
              }}
            >
              {labels.cancelAddAddressLabel}
            </PolyFormActionButton>
            <PolyFormActionButton
              type="button"
              appearance="green"
              onClick={handleSaveAddressModal}
              sx={{
                color: "#fff !important",
                backgroundColor: "#087d70 !important",
                "&:hover": { backgroundColor: "#06695f !important", color: "#fff !important" },
              }}
            >
              {labels.saveAddressLabel}
            </PolyFormActionButton>
          </div>
        }
      >
        <div className="ops-disabled-bg-card" style={{ padding: "8px 4px" }}>
          <IsolatedPolyFormCard
            cardId="company-settings-address-modal-form"
            title=""
            sections={[
              {
                fields: [
                  {
                    name: "address" as any,
                    label: "Address",
                    type: FieldType.Address,
                    gridSize: { xs: 12, sm: 12 },
                    setValue: addressForm.setValue as unknown as PolyFormProps<{ address: Record<string, any> }>["setValue"],
                    trigger: addressForm.trigger as unknown as PolyFormProps<{ address: Record<string, any> }>["trigger"],
                    allowedCountries: ["US", "CA", "GB", "IN", "AU"],
                  },
                ],
              },
            ]}
            control={addressForm.control}
            setValue={addressForm.setValue}
            trigger={addressForm.trigger}
            testId={`${testId}-address-modal-form`}
          />
        </div>
      </OpsModal>
        </>
  );

  const renderFeaturesTab = (): JSX.Element => (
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
  );

  const tabRenderers: CompanySettingsTabRenderers = {
    integrations: renderIntegrationsTab,
    profile: renderProfileTab,
    addresses: renderAddressesTab,
    features: renderFeaturesTab,
  };

  return (
    <CompanySettingsTabContext.Provider value={tabRenderers}>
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
        {resolvedVisibleTabs.length > 1 && (
          <div
            role="tablist"
            aria-label={labels.tabsAriaLabel}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 8,
              background: "#fff",
              border: "1px solid #dce9df",
              borderRadius: 12,
              padding: 6,
            }}
          >
            {resolvedVisibleTabs.map((tabId) => {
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

        {activeTab === "integrations" && <CompanyIntegrationsCard />}
        {activeTab === "profile" && <CompanyProfileCard />}
        {activeTab === "addresses" && <CompanyAddressesCard />}
        {activeTab === "features" && <CompanyFeaturesCard />}
        {activeTab === "support" && (
          <div style={{ width: "100%", minWidth: 0 }}>
            {supportTabContent ?? (
              <div
                style={{
                  border: "1px solid #dce9df",
                  borderRadius: 14,
                  background: "#fff",
                  padding: 32,
                  textAlign: "center",
                  color: "#5f746b",
                }}
              >
                No support content configured. Pass <code>supportTabContent</code> to render a support grid here.
              </div>
            )}
          </div>
        )}
      </div>
    </CompanySettingsTabContext.Provider>
  );
}

interface CompanySettingsTabRenderers {
  integrations: () => JSX.Element;
  profile: () => JSX.Element;
  addresses: () => JSX.Element;
  features: () => JSX.Element;
}

const CompanySettingsTabContext = createContext<CompanySettingsTabRenderers | null>(null);

export type CompanySettingsTabCardProps = Omit<CompanySettingsFormProps, "visibleTabs" | "defaultTab">;

/** Standalone Third-Party Integrations tab card — reused directly inside CompanySettingsForm. */
export function CompanyIntegrationsCard(props: Readonly<CompanySettingsTabCardProps>): JSX.Element {
  const ctx = useContext(CompanySettingsTabContext);
  if (ctx) return ctx.integrations();
  return <CompanySettingsForm {...props} visibleTabs={["integrations"]} defaultTab="integrations" />;
}

/** Standalone Company Profile & Operational Countries tab card — reused directly inside CompanySettingsForm. */
export function CompanyProfileCard(props: Readonly<CompanySettingsTabCardProps>): JSX.Element {
  const ctx = useContext(CompanySettingsTabContext);
  if (ctx) return ctx.profile();
  return <CompanySettingsForm {...props} visibleTabs={["profile"]} defaultTab="profile" />;
}

/** Standalone Addresses & Locations tab card — reused directly inside CompanySettingsForm. */
export function CompanyAddressesCard(props: Readonly<CompanySettingsTabCardProps>): JSX.Element {
  const ctx = useContext(CompanySettingsTabContext);
  if (ctx) return ctx.addresses();
  return <CompanySettingsForm {...props} visibleTabs={["addresses"]} defaultTab="addresses" />;
}

/** Standalone Admin & Storefront Features tab card — reused directly inside CompanySettingsForm. */
export function CompanyFeaturesCard(props: Readonly<CompanySettingsTabCardProps>): JSX.Element {
  const ctx = useContext(CompanySettingsTabContext);
  if (ctx) return ctx.features();
  return <CompanySettingsForm {...props} visibleTabs={["features"]} defaultTab="features" />;
}
