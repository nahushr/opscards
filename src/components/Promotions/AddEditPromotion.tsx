import { useMemo, type CSSProperties } from "react";
import type { UseFormSetError, UseFormReturn } from "react-hook-form";
import { FieldType, type DateTimeValue } from "@simplishelf/polyform";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { PromotionAudienceScope, ViewPromotionData } from "./ViewPromotionDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";

export interface AddEditPromotionScope extends Omit<PromotionAudienceScope, "channels" | "customerGroups" | "targetUserGroups" | "targetUsers" | "applicableCategories" | "excludedCategories"> {
  channels: string[];
  customerGroups: string[];
  targetUserGroups: string[];
  targetUsers: string[];
  applicableCategories: string[];
  excludedCategories: string[];
}

export interface AddEditPromotionValues extends Omit<ViewPromotionData, "scope" | "startDate" | "expiryDate" | "isPercent" | "isActive" | "status"> {
  promoCode: string;
  name: string;
  description: string;
  discountValue: number;
  isPercent: boolean;
  currency: string;
  usageLimit: number;
  redemptionCount: number;
  refundGeneratedVoucher: boolean;
  startDate: DateTimeValue;
  expiryDate: DateTimeValue;
  status: string;
  isActive: boolean;
  scope: AddEditPromotionScope;
  notes: string;
}

type PromotionDateTimeInput = DateTimeValue | string | Date | null;

export type AddEditPromotionInitialValues = Omit<Partial<AddEditPromotionValues>, "startDate" | "expiryDate"> & {
  startDate?: PromotionDateTimeInput;
  expiryDate?: PromotionDateTimeInput;
};

export interface PromotionTargetOption {
  value: string;
  label: string;
}

export interface AddEditPromotionProps {
  mode?: "add" | "edit";
  initialValues?: AddEditPromotionInitialValues;
  userOptions?: readonly PromotionTargetOption[];
  userGroupOptions?: readonly PromotionTargetOption[];
  onSubmit?: (values: AddEditPromotionValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: AddEditPromotionInitialValues;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

const getDefaultTimeZone = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

const emptyDateTime = (timezone = getDefaultTimeZone()): DateTimeValue => ({ dateTime: null, timezone });

const toLocalMidnight = (value: string): Date | null => {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!dateOnly) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const normalizeDateTime = (value: PromotionDateTimeInput | undefined, timezone: string): DateTimeValue => {
  if (value && typeof value === "object" && !(value instanceof Date) && "dateTime" in value) {
    return { dateTime: value.dateTime, timezone: value.timezone || timezone };
  }
  if (value instanceof Date) return { dateTime: value, timezone };
  if (typeof value === "string" && value.trim()) return { dateTime: toLocalMidnight(value), timezone };
  return emptyDateTime(timezone);
};

const defaults = (): AddEditPromotionValues => ({
  promoCode: "",
  name: "",
  description: "",
  discountValue: 10,
  isPercent: true,
  currency: "USD",
  usageLimit: 100,
  redemptionCount: 0,
  refundGeneratedVoucher: false,
  startDate: emptyDateTime(),
  expiryDate: emptyDateTime(),
  status: "Draft",
  isActive: false,
  scope: {
    channels: ["Online Storefront"],
    customerGroups: ["All customers"],
    targetUserGroups: [],
    targetUsers: [],
    applicableCategories: [],
    excludedCategories: [],
    minimumPurchaseAmount: 0,
    maximumDiscountCap: 0,
    perCustomerLimit: 1,
  },
  notes: "",
});

const normalize = (values?: AddEditPromotionInitialValues): AddEditPromotionValues => {
  const base = defaults();
  const startDate = normalizeDateTime(values?.startDate, base.startDate.timezone);
  return {
    ...base,
    ...values,
    startDate,
    expiryDate: normalizeDateTime(values?.expiryDate, startDate.timezone),
    scope: { ...base.scope, ...values?.scope },
  };
};

const validate = (values: AddEditPromotionValues, setError: UseFormSetError<AddEditPromotionValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "name", label: "Promotion name" },
    { name: "promoCode", label: "Promotion code" },
    { name: "status", label: "Status" },
  ], setError);
  if (!values.startDate.dateTime || Number.isNaN(values.startDate.dateTime.getTime())) {
    setError("startDate", { type: "required", message: "Start date, time, and timezone are required." });
    valid = false;
  }
  if (values.discountValue <= 0) { setError("discountValue", { type: "validate", message: "Discount must be greater than zero." }); valid = false; }
  const startDateTime = values.startDate.dateTime?.getTime();
  const expiryDateTime = values.expiryDate.dateTime?.getTime();
  if (startDateTime !== undefined && expiryDateTime !== undefined && expiryDateTime < startDateTime) {
    setError("expiryDate", { type: "validate", message: "Expiry must be on or after the start date and time." });
    valid = false;
  }
  return valid;
};

const DEFAULT_USER_GROUP_OPTIONS: readonly PromotionTargetOption[] = [
  { value: "Security Admins", label: "Security Admins" },
  { value: "Regional Ops", label: "Regional Ops" },
  { value: "VIP Loyalty Members", label: "VIP Loyalty Members" },
  { value: "Verified Trade Partners", label: "Verified Trade Partners" },
  { value: "Procurement Leads", label: "Procurement Leads" },
];

const DEFAULT_USER_OPTIONS: readonly PromotionTargetOption[] = [
  { value: "Sofia Bennett (sofia.bennett@simplishelf.com)", label: "Sofia Bennett (sofia.bennett@simplishelf.com)" },
  { value: "Marcus Vance (marcus.vance@simplishelf.com)", label: "Marcus Vance (marcus.vance@simplishelf.com)" },
  { value: "Elena Rostova (elena.rostova@simplishelf.com)", label: "Elena Rostova (elena.rostova@simplishelf.com)" },
  { value: "Samantha Reed (samantha.reed@example.com)", label: "Samantha Reed (samantha.reed@example.com)" },
];

const CHANNEL_OPTIONS: readonly PromotionTargetOption[] = [
  { value: "Online Storefront", label: "Online Storefront" },
  { value: "Mobile Application", label: "Mobile Application" },
  { value: "B2B Wholesale Portal", label: "B2B Wholesale Portal" },
  { value: "Retail Showrooms", label: "Retail Showrooms" },
];

function buildCards(
  userOptions: readonly PromotionTargetOption[],
  userGroupOptions: readonly PromotionTargetOption[],
) {
  return (_form: UseFormReturn<AddEditPromotionValues, any, AddEditPromotionValues>): OpsEntityEditorCard<AddEditPromotionValues>[] => [
    { id: "promotion-offer", title: "Offer & discount", subtitle: "Define the campaign, code, value, and redemption limits.", icon: <LocalOfferOutlinedIcon />, sections: [{ title: "Promotion terms", fields: [
      { name: "name", label: "Promotion name", required: true, placeholder: "e.g. Winter launch offer" },
      { name: "promoCode", label: "Promotion code", required: true, placeholder: "e.g. WINTER15" },
      { name: "description", label: "Description", type: FieldType.Textarea, rows: 3, gridSize: { xs: 12, sm: 12 } },
      { name: "isPercent", label: "Discount type", type: FieldType.Switch, switchLabel: "Discount is a percentage" },
      { name: "discountValue", label: "Discount value", type: FieldType.Number, required: true, currencyFieldName: "currency" },
      { name: "currency", label: "Currency", type: FieldType.Select, options: ["USD", "CAD", "EUR", "GBP", "INR"].map((value) => ({ value, label: value })) },
      { name: "usageLimit", label: "Total redemption limit", type: FieldType.Number, unit: " uses" },
      { name: "redemptionCount", label: "Redemptions to date", type: FieldType.Number },
      { name: "refundGeneratedVoucher", label: "Refund voucher", type: FieldType.Switch, switchLabel: "Generate a voucher when refunded" },
    ] }] },
    { id: "promotion-schedule", title: "Schedule & status", subtitle: "Set campaign availability and lifecycle state.", icon: <CalendarTodayOutlinedIcon />, sections: [{ title: "Campaign lifecycle", fields: [
      { name: "startDate", label: "Start date & time", type: FieldType.DateTime, dateTimeLabel: "Start date & time", timezoneLabel: "Start timezone", dateTimeLayout: "horizontal", required: true, gridSize: { xs: 12, sm: 12 } },
      { name: "expiryDate", label: "Expiry date & time", type: FieldType.DateTime, dateTimeLabel: "Expiry date & time", timezoneLabel: "Expiry timezone", dateTimeLayout: "horizontal", gridSize: { xs: 12, sm: 12 } },
      { name: "status", label: "Status", type: FieldType.Select, required: true, options: ["Draft", "Scheduled", "Active", "Paused", "Expired", "Deactivated"].map((value) => ({ value, label: value })) },
      { name: "isActive", label: "Activation", type: FieldType.Switch, switchLabel: "Promotion is active" },
    ] }] },
    { id: "promotion-audience", title: "Target audience & eligibility", subtitle: "Restrict or target this promo to specific user groups, users, and sales channels.", icon: <GroupsOutlinedIcon />, sections: [{ title: "User & group targeting", fields: [
      { name: "scope.targetUserGroups", label: "Target user groups", type: FieldType.MultiSelect, options: [...userGroupOptions], gridSize: { xs: 12, sm: 12 } },
      { name: "scope.targetUsers", label: "Target specific users", type: FieldType.MultiSelect, options: [...userOptions], gridSize: { xs: 12, sm: 12 } },
      { name: "scope.channels", label: "Sales channels", type: FieldType.MultiSelect, options: [...CHANNEL_OPTIONS], gridSize: { xs: 12, sm: 12 } },
      { name: "scope.minimumPurchaseAmount", label: "Minimum purchase", type: FieldType.Number, currencyFieldName: "currency" },
      { name: "scope.maximumDiscountCap", label: "Maximum discount cap", type: FieldType.Number, currencyFieldName: "currency" },
      { name: "scope.perCustomerLimit", label: "Per-customer limit", type: FieldType.Number, unit: " uses" },
    ] }] },
    { id: "promotion-notes", title: "Campaign notes", subtitle: "Internal campaign guidance for your team.", icon: <NotesOutlinedIcon />, sections: [{ fields: [{ name: "notes", label: "Internal notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }] },
  ];
}

export function AddEditPromotion({ mode = "add", initialValues, userOptions, userGroupOptions, onSubmit, disabled, submitLabel = mode === "edit" ? "Save promotion" : "Create promotion", testData, testId = "add-edit-promotion", className, style }: Readonly<AddEditPromotionProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => (testData ? normalize(testData) : undefined), [testData]);
  const cards = useMemo(
    () => buildCards(userOptions ?? DEFAULT_USER_OPTIONS, userGroupOptions ?? DEFAULT_USER_GROUP_OPTIONS),
    [userOptions, userGroupOptions],
  );
  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor mode={mode} initialValues={normalized} cards={cards} validate={validate} onSubmit={onSubmit} disabled={disabled} submitLabel={submitLabel} testData={normalizedTestData} successMessage={mode === "edit" ? "Promotion changes saved." : "Promotion created successfully."} testId={testId} />
    </div>
  );
}

export default AddEditPromotion;
