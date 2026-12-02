import { useMemo, type CSSProperties } from "react";
import type { UseFormSetError, UseFormReturn } from "react-hook-form";
import { FieldType } from "@simplishelf/polyform";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { PromotionAudienceScope, ViewPromotionData } from "./ViewPromotionDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import { promotionFormTestData } from "./data/promotionFormTestData";

export interface AddEditPromotionScope extends Omit<PromotionAudienceScope, "channels" | "customerGroups" | "applicableCategories" | "excludedCategories"> {
  channels: string[];
  customerGroups: string[];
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
  startDate: string;
  expiryDate: string;
  status: string;
  isActive: boolean;
  scope: AddEditPromotionScope;
  notes: string;
}

export interface AddEditPromotionProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditPromotionValues>;
  onSubmit?: (values: AddEditPromotionValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditPromotionValues>;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}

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
  startDate: "",
  expiryDate: "",
  status: "Draft",
  isActive: false,
  scope: { channels: ["Online Storefront"], customerGroups: ["All customers"], applicableCategories: [], excludedCategories: [], minimumPurchaseAmount: 0, maximumDiscountCap: 0, perCustomerLimit: 1 },
  notes: "",
});

const normalize = (values?: Partial<AddEditPromotionValues>): AddEditPromotionValues => {
  const base = defaults();
  return { ...base, ...values, scope: { ...base.scope, ...values?.scope } };
};

const validate = (values: AddEditPromotionValues, setError: UseFormSetError<AddEditPromotionValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "name", label: "Promotion name" },
    { name: "promoCode", label: "Promotion code" },
    { name: "startDate", label: "Start date" },
    { name: "status", label: "Status" },
  ], setError);
  if (values.discountValue <= 0) { setError("discountValue", { type: "validate", message: "Discount must be greater than zero." }); valid = false; }
  if (values.expiryDate && values.startDate && values.expiryDate < values.startDate) { setError("expiryDate", { type: "validate", message: "Expiry must be on or after the start date." }); valid = false; }
  return valid;
};

const channelOptions = ["Online Storefront", "Mobile Application", "B2B Wholesale Portal", "In-store POS"].map((value) => ({ value, label: value }));
const customerGroupOptions = ["All customers", "New customers", "Loyalty members", "Store managers", "Wholesale buyers"].map((value) => ({ value, label: value }));
const categoryOptions = ["Apparel", "Accessories", "Outerwear", "Packs", "Base layers", "Footwear"].map((value) => ({ value, label: value }));

function cards(_form: UseFormReturn<AddEditPromotionValues, any, AddEditPromotionValues>): OpsEntityEditorCard<AddEditPromotionValues>[] {
  return [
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
      { name: "startDate", label: "Start date", type: FieldType.Date, required: true },
      { name: "expiryDate", label: "Expiry date", type: FieldType.Date },
      { name: "status", label: "Status", type: FieldType.Select, required: true, options: ["Draft", "Scheduled", "Active", "Paused", "Expired", "Deactivated"].map((value) => ({ value, label: value })) },
      { name: "isActive", label: "Activation", type: FieldType.Switch, switchLabel: "Promotion is active" },
    ] }] },
    { id: "promotion-scope", title: "Eligibility & audience", subtitle: "Choose channels, customer groups, product categories, and spend thresholds.", icon: <GroupsOutlinedIcon />, sections: [
      { title: "Audience scope", fields: [
        { name: "scope.channels", label: "Sales channels", type: FieldType.MultiSelect, options: channelOptions, gridSize: { xs: 12, sm: 12 } },
        { name: "scope.customerGroups", label: "Customer groups", type: FieldType.MultiSelect, options: customerGroupOptions, gridSize: { xs: 12, sm: 12 } },
        { name: "scope.applicableCategories", label: "Applicable categories", type: FieldType.MultiSelect, options: categoryOptions, gridSize: { xs: 12, sm: 12 } },
        { name: "scope.excludedCategories", label: "Excluded categories", type: FieldType.MultiSelect, options: categoryOptions, gridSize: { xs: 12, sm: 12 } },
      ] },
      { title: "Purchase rules", fields: [
        { name: "scope.minimumPurchaseAmount", label: "Minimum purchase", type: FieldType.Number, currencyFieldName: "currency" },
        { name: "scope.maximumDiscountCap", label: "Maximum discount cap", type: FieldType.Number, currencyFieldName: "currency" },
        { name: "scope.perCustomerLimit", label: "Per-customer limit", type: FieldType.Number, unit: " uses" },
      ] },
    ] },
    { id: "promotion-notes", title: "Campaign notes", subtitle: "Internal campaign guidance for your team.", icon: <NotesOutlinedIcon />, sections: [{ fields: [{ name: "notes", label: "Internal notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 } }] }] },
  ];
}

export function AddEditPromotion({ mode = "add", initialValues, onSubmit, disabled, submitLabel = mode === "edit" ? "Save promotion" : "Create promotion", testData = promotionFormTestData, testId = "add-edit-promotion", className, style }: Readonly<AddEditPromotionProps>): JSX.Element {
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => normalize({ ...promotionFormTestData, ...testData }), [testData]);
  return (
    <div className={className} style={{ width: "100%", minWidth: 0, ...style }}>
      <OpsEntityEditor mode={mode} initialValues={normalized} cards={cards} validate={validate} onSubmit={onSubmit} disabled={disabled} submitLabel={submitLabel} testData={normalizedTestData} successMessage={mode === "edit" ? "Promotion changes saved." : "Promotion created successfully."} testId={testId} />
    </div>
  );
}

export default AddEditPromotion;
