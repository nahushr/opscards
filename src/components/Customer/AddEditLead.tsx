import { memo, useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import type { UseFormReturn, UseFormSetError } from "react-hook-form";
import Autocomplete from "@mui/material/Autocomplete";
import Avatar from "@mui/material/Avatar";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import AddIcon from "@mui/icons-material/Add";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhotoCameraOutlinedIcon from "@mui/icons-material/PhotoCameraOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import { FieldType, PhoneInput, type PolyFormProps } from "@simplishelf/polyform";
import type { ViewLeadAgent, ViewLeadContact, ViewLeadData } from "./ViewLeadDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { IsolatedPolyFormCard } from "../Content/OpsFormCard";
import { PolyFormActionButton } from "../Content/PolyFormCards";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";

export interface LeadColoredLabel {
  label: string;
  color: string;
}

export interface LeadUserOption {
  id?: string | number;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
}

export type AddEditLeadAddress = NonNullable<ViewLeadData["address"]> & {
  addressType?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
};

export interface AddEditLeadContactItem {
  leadId?: string | number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  source: string;
  stage: string;
  avatarUrl?: string;
  seniority?: string;
  department?: string;
  linkedin?: string;
  labels: LeadColoredLabel[];
  assignedTo?: LeadUserOption | null;
  addresses: AddEditLeadAddress[];
}

export interface AddEditLeadValues extends Omit<ViewLeadData, "labels" | "assignedAgent" | "address" | "addresses" | "additionalLeads"> {
  leadId: number | string;
  // Primary lead fields kept synced for backwards compatibility
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  stage: string;
  source: string;
  title: string;
  labels: LeadColoredLabel[];
  // Company profile (Prospect Finder fields)
  company: string;
  logoUrl?: string;
  subTitle?: string;
  categoryName?: string;
  industry?: string;
  companySize: number | string;
  annualRevenue: number | string;
  priceLevel?: string;
  website: string;
  companyPhone?: string;
  companyEmail?: string;
  fax: string;
  description?: string;
  ownerDescription?: string;
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  twitter?: string;
  youtube?: string;
  // Addresses & leads
  address: AddEditLeadAddress;
  addresses: AddEditLeadAddress[];
  leads: AddEditLeadContactItem[];
  additionalLeads: ViewLeadContact[];
  assignedAgent: ViewLeadAgent;
  notes: string;
}

export interface AddEditLeadProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditLeadValues>;
  /** Users for the per-lead "Assigned to" autocomplete (filtered by name/email). */
  userOptions?: readonly LeadUserOption[];
  /** Preset job title suggestions (users can also type custom values). */
  jobTitleOptions?: readonly string[];
  /** Preset lead source suggestions (users can also type custom values). */
  leadSourceOptions?: readonly string[];
  onSubmit?: (values: AddEditLeadValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditLeadValues>;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const LEAD_STAGES = ["New", "Contacted", "Discovery", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
const PRICE_LEVELS = ["$", "$$", "$$$", "$$$$"];
const DEFAULT_JOB_TITLES = [
  "VP of Retail Operations",
  "Director of Procurement",
  "Supply Chain Manager",
  "Head of Merchandising",
  "Warehouse Operations Manager",
  "E-Commerce Director",
  "Founder / CEO",
  "Buyer",
];
const DEFAULT_LEAD_SOURCES = [
  "Website",
  "Referral",
  "Trade show",
  "Outbound",
  "Google Maps / Apify",
  "Partner",
  "Social media",
  "LinkedIn",
];
const LABEL_COLOR_PRESETS = ["#087d70", "#2563eb", "#7c3aed", "#d97706", "#dc2626", "#0f766e", "#475569"];

const createEmptyAddress = (): AddEditLeadAddress => ({
  nickname: "",
  addressType: "Office",
  streetAddress: "",
  streetAddress2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "US",
  nameOnAddress: "",
  emailOnAddress: "",
  phoneOnAddress: "",
});

const FieldWithTopLabel = ({
  label,
  required,
  children,
}: Readonly<{
  label: string;
  required?: boolean;
  children: JSX.Element;
}>): JSX.Element => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
    <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#1f2937", lineHeight: 1.25 }}>
      {label}
      {required && <span style={{ color: "#ef4444", marginLeft: 3 }}>*</span>}
    </label>
    {children}
  </div>
);

const removeButtonSx = {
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

const createEmptyLead = (): AddEditLeadContactItem => ({
  leadId: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  title: "",
  source: "Website",
  stage: "New",
  avatarUrl: "",
  seniority: "",
  department: "",
  linkedin: "",
  labels: [],
  assignedTo: null,
  addresses: [createEmptyAddress()],
});

const masterCardStyle: CSSProperties = {
  minWidth: 0,
  padding: 24,
  border: "1px solid #dce9df",
  borderRadius: 14,
  background: "#fff",
  boxShadow: "0 1px 3px rgb(28 56 38 / 5%)",
  display: "flex",
  flexDirection: "column",
  gap: 18,
};

const cardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 14,
  paddingBottom: 16,
  borderBottom: "1px solid #e4ece6",
  flexWrap: "wrap",
};

const cardIconWrapStyle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  width: 40,
  height: 40,
  borderRadius: 10,
  background: "#e7f5ef",
  color: "#087d70",
  flexShrink: 0,
};

const opsFieldSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 40,
    borderRadius: "10px",
    backgroundColor: "#fcfdfa",
    color: "#243b32",
    fontSize: "0.875rem",
    fontWeight: 500,
    transition: "background-color 140ms ease, box-shadow 140ms ease",
    "& fieldset": {
      borderColor: "#cfdfd4",
    },
    "&:hover": {
      backgroundColor: "#fff",
    },
    "&:hover fieldset": {
      borderColor: "#94a3b8",
    },
    "&.Mui-focused": {
      backgroundColor: "#fff",
      boxShadow: "0 0 0 3px rgb(8 125 112 / 14%)",
    },
    "&.Mui-focused fieldset": {
      borderWidth: "1px",
      borderColor: "#087d70",
    },
  },
  "& .MuiInputLabel-root": {
    color: "#4a6357",
    fontSize: "0.875rem",
    "&.Mui-focused": {
      color: "#087d70",
    },
  },
  "& .MuiAutocomplete-endAdornment": {
    color: "#61766a",
  },
} as const;

const normalizeLabels = (labels?: readonly (string | LeadColoredLabel)[]): LeadColoredLabel[] =>
  (labels ?? []).map((item, idx) =>
    typeof item === "string"
      ? { label: item, color: LABEL_COLOR_PRESETS[idx % LABEL_COLOR_PRESETS.length] }
      : { label: item.label, color: item.color || LABEL_COLOR_PRESETS[0] },
  );

const defaults = (): AddEditLeadValues => ({
  leadId: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  title: "",
  stage: "New",
  source: "Website",
  labels: [],
  company: "",
  logoUrl: "",
  subTitle: "",
  categoryName: "",
  industry: "",
  companySize: "",
  annualRevenue: "",
  priceLevel: "",
  website: "",
  companyPhone: "",
  companyEmail: "",
  fax: "",
  description: "",
  ownerDescription: "",
  linkedin: "",
  instagram: "",
  facebook: "",
  twitter: "",
  youtube: "",
  address: createEmptyAddress(),
  addresses: [createEmptyAddress()],
  leads: [createEmptyLead()],
  additionalLeads: [],
  assignedAgent: { name: "", email: "", phone: "", avatarUrl: "" },
  notes: "",
});

const normalize = (values?: Partial<AddEditLeadValues>): AddEditLeadValues => {
  const base = defaults();
  const normalizedAddresses =
    values?.addresses && values.addresses.length > 0
      ? values.addresses.map((addr) => ({ ...createEmptyAddress(), ...addr }))
      : values?.address
        ? [{ ...createEmptyAddress(), ...values.address }]
        : [createEmptyAddress()];

  let normalizedLeads: AddEditLeadContactItem[] = [];
  if (values?.leads && values.leads.length > 0) {
    normalizedLeads = values.leads.map((lead) => ({
      ...createEmptyLead(),
      ...lead,
      labels: normalizeLabels(lead.labels),
      addresses: lead.addresses && lead.addresses.length > 0
        ? lead.addresses.map((addr) => ({ ...createEmptyAddress(), ...addr }))
        : [createEmptyAddress()],
    }));
  } else if (values?.firstName || values?.lastName || values?.email) {
    normalizedLeads = [
      {
        ...createEmptyLead(),
        leadId: values.leadId ?? "",
        firstName: values.firstName ?? "",
        lastName: values.lastName ?? "",
        email: values.email ?? "",
        phone: values.phone ?? "",
        title: values.title ?? "",
        source: values.source ?? "Website",
        stage: values.stage ?? "New",
        labels: normalizeLabels(values.labels),
        assignedTo: values.assignedAgent?.name
          ? { name: values.assignedAgent.name, email: values.assignedAgent.email ?? "", phone: values.assignedAgent.phone, avatarUrl: values.assignedAgent.avatarUrl }
          : null,
        addresses: [createEmptyAddress()],
      },
      ...(values.additionalLeads ?? []).map((lead) => ({
        ...createEmptyLead(),
        leadId: lead.leadId ?? "",
        firstName: lead.firstName ?? "",
        lastName: lead.lastName ?? "",
        email: lead.email ?? "",
        phone: lead.phone ?? "",
        title: lead.title ?? "",
        stage: lead.stage ?? "New",
      })),
    ];
  } else {
    normalizedLeads = [createEmptyLead()];
  }

  return {
    ...base,
    ...values,
    address: { ...normalizedAddresses[0] },
    addresses: normalizedAddresses,
    leads: normalizedLeads,
    labels: normalizeLabels(values?.labels),
    assignedAgent: { ...base.assignedAgent, ...values?.assignedAgent },
  };
};

const validate = (values: AddEditLeadValues, setError: UseFormSetError<AddEditLeadValues>): boolean => {
  let valid = validateRequiredFields(values, [{ name: "company", label: "Company name" }], setError);
  if (values.website && !/^https?:\/\//i.test(values.website)) {
    setError("website", { type: "validate", message: "Enter a URL beginning with http:// or https://." });
    valid = false;
  }
  return valid;
};

const LeadAvatarUploadBar = memo(function LeadAvatarUploadBar({
  avatarUrl,
  initials,
  disabled,
  testId,
  onChange,
}: Readonly<{
  avatarUrl?: string;
  initials: string;
  disabled?: boolean;
  testId: string;
  onChange: (nextUrl: string) => void;
}>): JSX.Element {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result) onChange(result);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        flexWrap: "wrap",
        padding: "12px 14px",
        borderRadius: 12,
        border: "1px dashed #c8d9ce",
        background: "#fff",
      }}
    >
      <Avatar
        src={avatarUrl || undefined}
        alt={initials}
        sx={{
          width: 56,
          height: 56,
          bgcolor: "#e7f5ef",
          color: "#087d70",
          fontSize: 18,
          fontWeight: 700,
          border: "2px solid #dce9df",
        }}
      >
        {initials}
      </Avatar>
      <div style={{ flex: 1, minWidth: 160 }}>
        <OpsText kind="inherit" component="div" sx={{ fontSize: 13.5, fontWeight: 700, color: "#173e2c" }}>
          Profile picture
        </OpsText>
        <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 12 }}>
          Upload a portrait shown on ViewLeadDetails and lead grids.
        </OpsText>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: "none" }}
          disabled={disabled}
          data-testid={`${testId}-input`}
        />
        <PolyFormActionButton
          type="button"
          appearance="secondary"
          size="small"
          startIcon={<PhotoCameraOutlinedIcon fontSize="small" />}
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          data-testid={`${testId}-upload-btn`}
        >
          {avatarUrl ? "Change photo" : "Upload photo"}
        </PolyFormActionButton>
        {avatarUrl && (
          <PolyFormActionButton
            type="button"
            appearance="secondary"
            variant="outlined"
            size="small"
            startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
            onClick={() => onChange("")}
            disabled={disabled}
            sx={removeButtonSx}
            data-testid={`${testId}-remove-btn`}
          >
            Remove
          </PolyFormActionButton>
        )}
      </div>
    </div>
  );
});

const ColoredLabelEditor = memo(function ColoredLabelEditor({
  labels,
  onChange,
  disabled,
}: Readonly<{
  labels: LeadColoredLabel[];
  onChange: (next: LeadColoredLabel[]) => void;
  disabled?: boolean;
}>): JSX.Element {
  const [draftLabel, setDraftLabel] = useState("");
  const [draftColor, setDraftColor] = useState(LABEL_COLOR_PRESETS[0]);

  const handleAdd = () => {
    const trimmed = draftLabel.trim();
    if (!trimmed) return;
    if (labels.some((item) => item.label.toLowerCase() === trimmed.toLowerCase())) {
      setDraftLabel("");
      return;
    }
    onChange([...labels, { label: trimmed, color: draftColor }]);
    setDraftLabel("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <span style={{ fontSize: 12.5, fontWeight: 700, color: "#173e2c" }}>Lead labels</span>
      {labels.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {labels.map((item) => (
            <span
              key={item.label}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "3px 10px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 650,
                background: `${item.color}18`,
                color: item.color,
                border: `1px solid ${item.color}55`,
              }}
            >
              <label
                title={`Change color for ${item.label}`}
                style={{
                  position: "relative",
                  display: "inline-flex",
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: item.color,
                  cursor: disabled ? "default" : "pointer",
                  flexShrink: 0,
                }}
              >
                {!disabled && (
                  <input
                    type="color"
                    value={item.color}
                    aria-label={`Change color for ${item.label}`}
                    onChange={(e) =>
                      onChange(labels.map((l) => (l.label === item.label ? { ...l, color: e.target.value } : l)))
                    }
                    style={{ position: "absolute", inset: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer", padding: 0, border: 0 }}
                  />
                )}
              </label>
              {item.label}
              {!disabled && (
                <button
                  type="button"
                  aria-label={`Remove label ${item.label}`}
                  onClick={() => onChange(labels.filter((l) => l.label !== item.label))}
                  style={{
                    border: 0,
                    background: "transparent",
                    color: item.color,
                    cursor: "pointer",
                    fontSize: 14,
                    lineHeight: 1,
                    padding: 0,
                    fontWeight: 700,
                  }}
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <TextField
          size="small"
          placeholder="Add new label (e.g. Decision maker)"
          value={draftLabel}
          disabled={disabled}
          onChange={(e) => setDraftLabel(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          sx={{ minWidth: 200, flex: "1 1 200px", ...opsFieldSx }}
        />
        <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          {LABEL_COLOR_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={disabled}
              aria-label={`Choose color ${preset}`}
              onClick={() => setDraftColor(preset)}
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: preset,
                border: draftColor === preset ? "2px solid #173e2c" : "2px solid #fff",
                boxShadow: draftColor === preset ? "0 0 0 2px #087d7055" : "0 0 0 1px #cbd5e1",
                cursor: disabled ? "default" : "pointer",
                padding: 0,
              }}
            />
          ))}
          <label
            title="Pick any custom color"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "3px 9px",
              height: 30,
              borderRadius: 999,
              border: "1px solid #cbd5e1",
              background: "#fff",
              cursor: disabled ? "default" : "pointer",
              fontSize: 11.5,
              fontWeight: 600,
              color: "#173e2c",
              boxSizing: "border-box",
            }}
          >
            <input
              type="color"
              value={draftColor}
              disabled={disabled}
              onChange={(e) => setDraftColor(e.target.value)}
              aria-label="Custom label color"
              style={{ width: 18, height: 18, border: 0, padding: 0, background: "transparent", cursor: "pointer" }}
            />
            <span style={{ fontFamily: "var(--ops-font-mono, monospace)", fontSize: 11 }}>{draftColor.toUpperCase()}</span>
          </label>
        </div>
        <PolyFormActionButton
          type="button"
          appearance="secondary"
          size="small"
          startIcon={<AddIcon fontSize="small" />}
          disabled={disabled || !draftLabel.trim()}
          onClick={handleAdd}
          sx={{ height: 38 }}
        >
          Add label
        </PolyFormActionButton>
      </div>
    </div>
  );
});

export function AddEditLead({
  mode = "add",
  initialValues,
  userOptions = [],
  jobTitleOptions = DEFAULT_JOB_TITLES,
  leadSourceOptions = DEFAULT_LEAD_SOURCES,
  onSubmit,
  disabled = false,
  submitLabel = mode === "edit" ? "Save lead" : "Create lead",
  testData,
  testId = "add-edit-lead",
  className,
  style,
}: Readonly<AddEditLeadProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => (testData ? normalize(testData) : undefined), [testData]);

  const [companyLogoUrl, setCompanyLogoUrl] = useState<string>(normalized.logoUrl ?? "");
  const [companyAddressCount, setCompanyAddressCount] = useState<number>(Math.max(1, normalized.addresses.length));
  const [leads, setLeads] = useState<AddEditLeadContactItem[]>(normalized.leads);
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<UseFormReturn<AddEditLeadValues, any, AddEditLeadValues> | null>(null);

  useEffect(() => {
    setCompanyLogoUrl(normalized.logoUrl ?? "");
    setCompanyAddressCount(Math.max(1, normalized.addresses.length));
    setLeads(normalized.leads);
  }, [normalized]);

  const handleLogoFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (result) {
        setCompanyLogoUrl(result);
        formRef.current?.setValue("logoUrl", result, { shouldDirty: true });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  }, []);

  const handleRemoveLogo = useCallback(() => {
    setCompanyLogoUrl("");
    formRef.current?.setValue("logoUrl", "", { shouldDirty: true });
  }, []);

  const handleAddCompanyAddress = useCallback(() => {
    const current = formRef.current?.getValues("addresses") ?? [];
    const next = [...current, createEmptyAddress()];
    formRef.current?.setValue("addresses", next, { shouldDirty: true });
    setCompanyAddressCount(next.length);
  }, []);

  const handleRemoveCompanyAddress = useCallback((indexToRemove: number) => {
    const current = formRef.current?.getValues("addresses") ?? [];
    if (current.length <= 1) return;
    const next = current.filter((_, idx) => idx !== indexToRemove);
    formRef.current?.setValue("addresses", next, { shouldDirty: true });
    formRef.current?.setValue("address", next[0] ?? createEmptyAddress(), { shouldDirty: true });
    setCompanyAddressCount(next.length);
  }, []);

  const handleAddLead = useCallback(() => {
    setLeads((prev) => [...prev, createEmptyLead()]);
  }, []);

  const handleRemoveLead = useCallback((indexToRemove: number) => {
    setLeads((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== indexToRemove)));
  }, []);

  const updateLead = useCallback(<K extends keyof AddEditLeadContactItem>(
    index: number,
    key: K,
    value: AddEditLeadContactItem[K],
  ) => {
    setLeads((prev) => prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)));
  }, []);

  const handleAddLeadAddress = useCallback((leadIndex: number) => {
    setLeads((prev) =>
      prev.map((item, idx) => {
        if (idx !== leadIndex) return item;
        const nextAddresses = [...item.addresses, createEmptyAddress()];
        formRef.current?.setValue(`leads.${leadIndex}.addresses` as any, nextAddresses, { shouldDirty: true });
        return { ...item, addresses: nextAddresses };
      }),
    );
  }, []);

  const handleRemoveLeadAddress = useCallback((leadIndex: number, addrIndex: number) => {
    setLeads((prev) =>
      prev.map((item, idx) => {
        if (idx !== leadIndex || item.addresses.length <= 1) return item;
        const nextAddresses = item.addresses.filter((_, i) => i !== addrIndex);
        formRef.current?.setValue(`leads.${leadIndex}.addresses` as any, nextAddresses, { shouldDirty: true });
        return { ...item, addresses: nextAddresses };
      }),
    );
  }, []);

  const handleFillTestData = useCallback(() => {
    if (!normalizedTestData) return;
    const nextLogo = normalizedTestData.logoUrl ?? "";
    setCompanyLogoUrl(nextLogo);
    formRef.current?.setValue("logoUrl", nextLogo, { shouldDirty: true });
    const nextCompanyAddresses = normalizedTestData.addresses.length > 0
      ? normalizedTestData.addresses.map((addr) => ({ ...createEmptyAddress(), ...addr }))
      : [createEmptyAddress()];
    setCompanyAddressCount(Math.max(1, nextCompanyAddresses.length));
    formRef.current?.setValue("addresses", nextCompanyAddresses, { shouldDirty: true });
    formRef.current?.setValue("address", nextCompanyAddresses[0], { shouldDirty: true });
    const nextLeads = normalizedTestData.leads.map((lead) => ({
      ...lead,
      labels: normalizeLabels(lead.labels),
      addresses: lead.addresses.length > 0
        ? lead.addresses.map((addr) => ({ ...createEmptyAddress(), ...addr }))
        : [createEmptyAddress()],
    }));
    setLeads(nextLeads);
    formRef.current?.setValue("leads", nextLeads, { shouldDirty: true });
  }, [normalizedTestData]);

  const handleWrappedSubmit = useCallback(
    async (values: AddEditLeadValues) => {
      const primaryLead = leads[0] ?? createEmptyLead();
      const companyAddresses = values.addresses && values.addresses.length > 0 ? values.addresses : [createEmptyAddress()];
      await onSubmit?.({
        ...values,
        logoUrl: companyLogoUrl,
        firstName: primaryLead.firstName,
        lastName: primaryLead.lastName,
        email: primaryLead.email,
        phone: primaryLead.phone,
        title: primaryLead.title,
        source: primaryLead.source,
        stage: primaryLead.stage,
        labels: primaryLead.labels,
        assignedAgent: primaryLead.assignedTo
          ? {
              name: primaryLead.assignedTo.name,
              email: primaryLead.assignedTo.email,
              phone: primaryLead.assignedTo.phone,
              avatarUrl: primaryLead.assignedTo.avatarUrl,
            }
          : { name: "", email: "", phone: "", avatarUrl: "" },
        address: companyAddresses[0],
        addresses: companyAddresses,
        leads,
        additionalLeads: leads.slice(1).map((l) => ({
          leadId: l.leadId,
          firstName: l.firstName,
          lastName: l.lastName,
          email: l.email,
          phone: l.phone,
          title: l.title,
          stage: l.stage,
        })),
      });
    },
    [leads, onSubmit],
  );

  const buildCards = useCallback(
    (form: UseFormReturn<AddEditLeadValues, any, AddEditLeadValues>, formDisabled: boolean): OpsEntityEditorCard<AddEditLeadValues>[] => {
      formRef.current = form;

      return [
        // Card 1: Company profile (with Prospect Finder fields & multiple company addresses)
        {
          id: "lead-company",
          title: "Company profile",
          subtitle: "Organization identity, Prospect Finder details, social presence, and multiple company addresses.",
          icon: <BusinessOutlinedIcon />,
          sections: [],
          render: () => (
            <section style={masterCardStyle}>
              <header style={cardHeaderStyle}>
                <span style={cardIconWrapStyle}>
                  <BusinessOutlinedIcon />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#173e2c" }}>
                    Company profile
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 13 }}>
                    Organization identity, Prospect Finder details, social links, and company addresses.
                  </OpsText>
                </div>
              </header>

              {/* Company Logo / Icon Upload */}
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
                  src={companyLogoUrl || undefined}
                  variant="rounded"
                  alt="Company logo"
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
                    Company logo / icon
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 12.5 }}>
                    Upload a JPG, PNG, or WebP logo displayed on lead grids and company cards.
                  </OpsText>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFileChange}
                    style={{ display: "none" }}
                    disabled={formDisabled}
                    data-testid={`${testId}-logo-input`}
                  />
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    startIcon={<PhotoCameraOutlinedIcon fontSize="small" />}
                    onClick={() => logoInputRef.current?.click()}
                    disabled={formDisabled}
                    data-testid={`${testId}-logo-upload-btn`}
                  >
                    {companyLogoUrl ? "Change logo" : "Upload logo"}
                  </PolyFormActionButton>
                  {companyLogoUrl && (
                    <PolyFormActionButton
                      type="button"
                      appearance="secondary"
                      variant="outlined"
                      startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                      onClick={handleRemoveLogo}
                      disabled={formDisabled}
                      sx={removeButtonSx}
                      data-testid={`${testId}-logo-remove-btn`}
                    >
                      Remove
                    </PolyFormActionButton>
                  )}
                </div>
              </div>

              <div className="ops-disabled-bg-card" style={{ margin: "-24px" }}>
                <IsolatedPolyFormCard
                  cardId="lead-company-fields"
                  title=""
                  sections={[
                    {
                      fields: [
                        { name: "company", label: "Company name", required: true, gridSize: { xs: 12, sm: 6 } },
                        { name: "subTitle", label: "Subtitle", gridSize: { xs: 12, sm: 6 } },
                        { name: "categoryName", label: "Primary category", gridSize: { xs: 12, sm: 6 } },
                        { name: "industry", label: "Industry", gridSize: { xs: 12, sm: 6 } },
                        { name: "companySize", label: "Employees", type: FieldType.Number, gridSize: { xs: 12, sm: 6 } },
                        { name: "annualRevenue", label: "Annual revenue", type: FieldType.Number, gridSize: { xs: 12, sm: 6 } },
                        { name: "priceLevel", label: "Price level", type: FieldType.Select, options: PRICE_LEVELS.map((value) => ({ value, label: value })), gridSize: { xs: 12, sm: 6 } },
                        { name: "website", label: "Website", type: FieldType.Url, gridSize: { xs: 12, sm: 6 } },
                        { name: "companyPhone", label: "Company phone", type: FieldType.Phone, gridSize: { xs: 12, sm: 6 } },
                        { name: "companyEmail", label: "Company email", type: FieldType.Email, gridSize: { xs: 12, sm: 6 } },
                        { name: "fax", label: "Fax", type: FieldType.Phone, gridSize: { xs: 12, sm: 6 } },
                        { name: "linkedin", label: "LinkedIn URL", type: FieldType.Url, gridSize: { xs: 12, sm: 6 } },
                        { name: "instagram", label: "Instagram URL", type: FieldType.Url, gridSize: { xs: 12, sm: 6 } },
                        { name: "facebook", label: "Facebook URL", type: FieldType.Url, gridSize: { xs: 12, sm: 6 } },
                        { name: "twitter", label: "X / Twitter URL", type: FieldType.Url, gridSize: { xs: 12, sm: 6 } },
                        { name: "youtube", label: "YouTube URL", type: FieldType.Url, gridSize: { xs: 12, sm: 6 } },
                        { name: "description", label: "Google / company description", type: FieldType.Textarea, rows: 2, gridSize: { xs: 12, sm: 12 } },
                        { name: "ownerDescription", label: "Owner description", type: FieldType.Textarea, rows: 2, gridSize: { xs: 12, sm: 12 } },
                      ],
                    },
                  ]}
                  control={form.control}
                  setValue={form.setValue}
                  trigger={form.trigger}
                  disabled={formDisabled}
                  testId={`${testId}-company-fields`}
                />
              </div>

              {/* Company Addresses */}
              <div style={{ borderTop: "1px solid #e4ece6", paddingTop: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <PlaceOutlinedIcon sx={{ color: "#087d70", fontSize: 20 }} />
                    <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "#173e2c" }}>
                      Company addresses
                    </OpsText>
                  </div>
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    size="small"
                    startIcon={<AddIcon fontSize="small" />}
                    onClick={handleAddCompanyAddress}
                    disabled={formDisabled}
                    data-testid={`${testId}-add-company-address`}
                  >
                    Add address
                  </PolyFormActionButton>
                </div>

                {Array.from({ length: companyAddressCount }).map((_, index) => (
                  <div
                    key={`company-address-${index}`}
                    style={{
                      border: "1px solid #dce9df",
                      borderRadius: 12,
                      padding: 16,
                      background: "#fbfdfb",
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <OpsText kind="heading" component="h5" sx={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
                          Address {index + 1}
                        </OpsText>
                        {index === 0 && <GridChip label="Primary" color="#0f766e" variant="soft" size="small" />}
                      </div>
                      {companyAddressCount > 1 && (
                        <PolyFormActionButton
                          type="button"
                          appearance="secondary"
                          variant="outlined"
                          size="small"
                          startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                          onClick={() => handleRemoveCompanyAddress(index)}
                          disabled={formDisabled}
                          sx={removeButtonSx}
                        >
                          Remove
                        </PolyFormActionButton>
                      )}
                    </div>
                    <div className="ops-disabled-bg-card" style={{ margin: "-24px" }}>
                      <IsolatedPolyFormCard
                        cardId={`company-address-${index}`}
                        title=""
                        sections={[
                          {
                            fields: [
                              {
                                name: `addresses.${index}` as any,
                                label: `Company address ${index + 1}`,
                                type: FieldType.Address,
                                gridSize: { xs: 12, sm: 12 },
                                setValue: form.setValue as unknown as PolyFormProps<AddEditLeadValues>["setValue"],
                                trigger: form.trigger as unknown as PolyFormProps<AddEditLeadValues>["trigger"],
                                allowedCountries: ["US", "CA", "GB", "IN"],
                              },
                            ],
                          },
                        ]}
                        control={form.control}
                        setValue={form.setValue}
                        trigger={form.trigger}
                        disabled={formDisabled}
                        testId={`${testId}-company-address-${index}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ),
        },

        // Card 2: Lead details (multiple leads, freeSolo Job title & Lead source, colored labels, Assigned to user autocomplete, multiple lead addresses)
        {
          id: "lead-details",
          title: "Lead details",
          subtitle: "Add one or more leads with roles, sources, colored labels, assigned owners, and addresses.",
          icon: <PersonOutlineOutlinedIcon />,
          sections: [],
          render: () => (
            <section style={masterCardStyle}>
              <header style={cardHeaderStyle}>
                <span style={cardIconWrapStyle}>
                  <PersonOutlineOutlinedIcon />
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#173e2c" }}>
                    Lead details
                  </OpsText>
                  <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: 13 }}>
                    Add one or more lead contacts with custom job titles, sources, colored labels, assigned users, and addresses.
                  </OpsText>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <GridChip label={`${leads.length} ${leads.length === 1 ? "lead" : "leads"}`} color="#0f766e" variant="soft" size="small" />
                  <PolyFormActionButton
                    type="button"
                    appearance="secondary"
                    startIcon={<AddIcon fontSize="small" />}
                    onClick={handleAddLead}
                    disabled={formDisabled}
                    data-testid={`${testId}-add-lead`}
                  >
                    Add lead
                  </PolyFormActionButton>
                </div>
              </header>

              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {leads.map((lead, leadIndex) => (
                  <div
                    key={`lead-item-${leadIndex}`}
                    style={{
                      border: "1px solid #dce9df",
                      borderRadius: 12,
                      padding: 18,
                      background: "#fbfdfb",
                      display: "flex",
                      flexDirection: "column",
                      gap: 16,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#173e2c" }}>
                          Lead {leadIndex + 1}
                        </OpsText>
                        {leadIndex === 0 && <GridChip label="Primary" color="#0f766e" variant="soft" size="small" />}
                      </div>
                      {leads.length > 1 && (
                        <PolyFormActionButton
                          type="button"
                          appearance="secondary"
                          variant="outlined"
                          size="small"
                          startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                          onClick={() => handleRemoveLead(leadIndex)}
                          disabled={formDisabled}
                          sx={removeButtonSx}
                        >
                          Remove lead
                        </PolyFormActionButton>
                      )}
                    </div>

                    {/* Lead Profile Picture Upload */}
                    <LeadAvatarUploadBar
                      avatarUrl={lead.avatarUrl}
                      initials={`${lead.firstName?.[0] ?? ""}${lead.lastName?.[0] ?? ""}`.toUpperCase() || `L${leadIndex + 1}`}
                      disabled={formDisabled}
                      testId={`${testId}-lead-${leadIndex}-avatar`}
                      onChange={(nextUrl) => updateLead(leadIndex, "avatarUrl", nextUrl)}
                    />

                    {/* Lead Core Fields (consistent static top labels matching PolyForm) */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14, alignItems: "end" }}>
                      <FieldWithTopLabel label="First name" required>
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="Enter first name"
                          value={lead.firstName}
                          disabled={formDisabled}
                          onChange={(e) => updateLead(leadIndex, "firstName", e.target.value)}
                          sx={opsFieldSx}
                        />
                      </FieldWithTopLabel>
                      <FieldWithTopLabel label="Last name" required>
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="Enter last name"
                          value={lead.lastName}
                          disabled={formDisabled}
                          onChange={(e) => updateLead(leadIndex, "lastName", e.target.value)}
                          sx={opsFieldSx}
                        />
                      </FieldWithTopLabel>
                      <FieldWithTopLabel label="Email" required>
                        <TextField
                          size="small"
                          fullWidth
                          type="email"
                          placeholder="name@company.com"
                          value={lead.email}
                          disabled={formDisabled}
                          onChange={(e) => updateLead(leadIndex, "email", e.target.value)}
                          sx={opsFieldSx}
                        />
                      </FieldWithTopLabel>
                      <PhoneInput
                        size="small"
                        fullWidth
                        defaultCountry="US"
                        label="Phone"
                        value={lead.phone}
                        disabled={formDisabled}
                        sx={opsFieldSx}
                        onChange={(eventOrValue) => {
                          const next = typeof eventOrValue === "string"
                            ? eventOrValue
                            : eventOrValue?.target?.value ?? "";
                          updateLead(leadIndex, "phone", next);
                        }}
                      />

                      {/* Job Title: FreeSolo Autocomplete */}
                      <FieldWithTopLabel label="Job title">
                        <Autocomplete
                          freeSolo
                          size="small"
                          fullWidth
                          options={[...jobTitleOptions]}
                          value={lead.title}
                          disabled={formDisabled}
                          onChange={(_e, newValue) => updateLead(leadIndex, "title", String(newValue ?? ""))}
                          onInputChange={(_e, newValue) => updateLead(leadIndex, "title", newValue)}
                          renderInput={(params) => (
                            <TextField {...params} placeholder="Select or type job title" sx={opsFieldSx} />
                          )}
                        />
                      </FieldWithTopLabel>

                      {/* Lead Source: FreeSolo Autocomplete */}
                      <FieldWithTopLabel label="Lead source">
                        <Autocomplete
                          freeSolo
                          size="small"
                          fullWidth
                          options={[...leadSourceOptions]}
                          value={lead.source}
                          disabled={formDisabled}
                          onChange={(_e, newValue) => updateLead(leadIndex, "source", String(newValue ?? ""))}
                          onInputChange={(_e, newValue) => updateLead(leadIndex, "source", newValue)}
                          renderInput={(params) => (
                            <TextField {...params} placeholder="Select or type lead source" sx={opsFieldSx} />
                          )}
                        />
                      </FieldWithTopLabel>

                      <FieldWithTopLabel label="Lead stage" required>
                        <TextField
                          select
                          size="small"
                          fullWidth
                          value={lead.stage}
                          disabled={formDisabled}
                          onChange={(e) => updateLead(leadIndex, "stage", e.target.value)}
                          sx={opsFieldSx}
                        >
                          {LEAD_STAGES.map((stage) => (
                            <MenuItem key={stage} value={stage}>{stage}</MenuItem>
                          ))}
                        </TextField>
                      </FieldWithTopLabel>

                      <FieldWithTopLabel label="Seniority">
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="e.g. Executive, Director"
                          value={lead.seniority ?? ""}
                          disabled={formDisabled}
                          onChange={(e) => updateLead(leadIndex, "seniority", e.target.value)}
                          sx={opsFieldSx}
                        />
                      </FieldWithTopLabel>

                      <FieldWithTopLabel label="Department">
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="e.g. Operations, Procurement"
                          value={lead.department ?? ""}
                          disabled={formDisabled}
                          onChange={(e) => updateLead(leadIndex, "department", e.target.value)}
                          sx={opsFieldSx}
                        />
                      </FieldWithTopLabel>

                      <FieldWithTopLabel label="LinkedIn URL">
                        <TextField
                          size="small"
                          fullWidth
                          type="url"
                          placeholder="https://linkedin.com/in/..."
                          value={lead.linkedin ?? ""}
                          disabled={formDisabled}
                          onChange={(e) => updateLead(leadIndex, "linkedin", e.target.value)}
                          sx={opsFieldSx}
                        />
                      </FieldWithTopLabel>

                      {/* Assigned To User Autocomplete */}
                      <FieldWithTopLabel label="Assigned to">
                        <Autocomplete
                          size="small"
                          fullWidth
                          options={[...userOptions]}
                          value={lead.assignedTo ?? null}
                          disabled={formDisabled}
                          getOptionLabel={(opt) => `${opt.name} (${opt.email})`}
                          isOptionEqualToValue={(opt, val) => (opt.id != null && val.id != null ? opt.id === val.id : opt.email === val.email)}
                          filterOptions={(opts, state) => {
                            const q = state.inputValue.trim().toLowerCase();
                            if (!q) return opts.slice(0, 40);
                            return opts
                              .filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
                              .slice(0, 40);
                          }}
                          onChange={(_e, newValue) => updateLead(leadIndex, "assignedTo", newValue)}
                          renderOption={(optProps, option) => (
                            <li {...optProps} key={String(option.id ?? option.email)} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <Avatar src={option.avatarUrl || undefined} sx={{ width: 28, height: 28, fontSize: 11, bgcolor: "#e7f5ef", color: "#087d70" }}>
                                {option.name?.[0] ?? "U"}
                              </Avatar>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: 13, fontWeight: 650, color: "#173e2c" }}>{option.name}</div>
                                <div style={{ fontSize: 11.5, color: "#647b6c" }}>{option.email}</div>
                              </div>
                            </li>
                          )}
                          renderInput={(params) => (
                            <TextField {...params} placeholder="Search user by name or email..." sx={opsFieldSx} />
                          )}
                        />
                      </FieldWithTopLabel>
                    </div>

                    {/* Colored Labels Editor */}
                    <div style={{ borderTop: "1px solid #e4ece6", paddingTop: 12 }}>
                      <ColoredLabelEditor
                        labels={lead.labels}
                        disabled={formDisabled}
                        onChange={(next) => updateLead(leadIndex, "labels", next)}
                      />
                    </div>

                    {/* Lead Addresses */}
                    <div style={{ borderTop: "1px solid #e4ece6", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <PlaceOutlinedIcon sx={{ color: "#087d70", fontSize: 18 }} />
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>Lead addresses</span>
                        </div>
                        <PolyFormActionButton
                          type="button"
                          appearance="secondary"
                          size="small"
                          startIcon={<AddIcon fontSize="small" />}
                          onClick={() => handleAddLeadAddress(leadIndex)}
                          disabled={formDisabled}
                        >
                          Add address
                        </PolyFormActionButton>
                      </div>

                      {lead.addresses.map((_addr, addrIndex) => (
                        <div
                          key={`lead-${leadIndex}-addr-${addrIndex}`}
                          style={{
                            border: "1px solid #e2ece5",
                            borderRadius: 10,
                            padding: 12,
                            background: "#fff",
                            display: "flex",
                            flexDirection: "column",
                            gap: 10,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#173e2c" }}>
                                Address {addrIndex + 1}
                              </span>
                              {addrIndex === 0 && <GridChip label="Primary" color="#0f766e" variant="soft" size="small" />}
                            </div>
                            {lead.addresses.length > 1 && (
                              <PolyFormActionButton
                                type="button"
                                appearance="secondary"
                                variant="outlined"
                                size="small"
                                startIcon={<DeleteOutlineOutlinedIcon fontSize="small" />}
                                onClick={() => handleRemoveLeadAddress(leadIndex, addrIndex)}
                                disabled={formDisabled}
                                sx={removeButtonSx}
                              >
                                Remove
                              </PolyFormActionButton>
                            )}
                          </div>
                          <div className="ops-disabled-bg-card" style={{ margin: "-24px" }}>
                            <IsolatedPolyFormCard
                              cardId={`lead-${leadIndex}-address-${addrIndex}`}
                              title=""
                              sections={[
                                {
                                  fields: [
                                    {
                                      name: `leads.${leadIndex}.addresses.${addrIndex}` as any,
                                      label: `Lead ${leadIndex + 1} address ${addrIndex + 1}`,
                                      type: FieldType.Address,
                                      gridSize: { xs: 12, sm: 12 },
                                      setValue: form.setValue as unknown as PolyFormProps<AddEditLeadValues>["setValue"],
                                      trigger: form.trigger as unknown as PolyFormProps<AddEditLeadValues>["trigger"],
                                      allowedCountries: ["US", "CA", "GB", "IN"],
                                    },
                                  ],
                                },
                              ]}
                              control={form.control}
                              setValue={form.setValue}
                              trigger={form.trigger}
                              disabled={formDisabled}
                              testId={`${testId}-lead-${leadIndex}-address-${addrIndex}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ),
        },

        // Card 3: Internal notes
        {
          id: "lead-notes",
          title: "Internal notes",
          subtitle: "Capture context for the next customer conversation.",
          icon: <NotesOutlinedIcon />,
          sections: [{ fields: [{ name: "notes", label: "Notes", type: FieldType.Textarea, rows: 5, gridSize: { xs: 12, sm: 12 } }] }],
        },
      ];
    },
    [
      companyAddressCount,
      companyLogoUrl,
      handleAddCompanyAddress,
      handleAddLead,
      handleAddLeadAddress,
      handleLogoFileChange,
      handleRemoveCompanyAddress,
      handleRemoveLead,
      handleRemoveLeadAddress,
      handleRemoveLogo,
      jobTitleOptions,
      leadSourceOptions,
      leads,
      testId,
      updateLead,
      userOptions,
    ],
  );

  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor
        mode={mode}
        initialValues={normalized}
        cards={buildCards}
        validate={validate}
        onSubmit={handleWrappedSubmit}
        disabled={disabled}
        submitLabel={submitLabel}
        testData={normalizedTestData}
        onFillTestData={handleFillTestData}
        successMessage={mode === "edit" ? "Lead changes saved." : "Lead created successfully."}
        testId={testId}
      />
    </div>
  );
}

export default AddEditLead;
