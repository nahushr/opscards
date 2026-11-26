import { useCallback, useMemo, useState } from "react";
import { type Path } from "react-hook-form";
import type { UseFormReturn, UseFormSetError } from "react-hook-form";
import { FieldType, type PolyFormProps } from "@simplishelf/polyform";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import type { ViewPurchaseOrderData, ViewPurchaseOrderDeliveryAddress, ViewPurchaseOrderFinancials, ViewPurchaseOrderProduct } from "./ViewPurchaseOrderDetails";
import { OpsEntityEditor, validateRequiredFields, type OpsEntityEditorCard } from "../Content/OpsEntityEditor";
import type { EditableLineItem } from "../Content/LineItemsField";
import type { PurchaseOrderProductItemForm } from "../Products/ProductItemsSection";
import type { ProductPickerProduct } from "../Products/ProductPickerCard";
import { PurchaseOrderItemsEditor, type PurchaseOrderItemsIntegration } from "./PurchaseOrderItemsEditor";
import type { FormCardConfig } from "@simplishelf/polyform";
import { getPurchaseOrderLineAmounts, roundPurchaseOrderAmount } from "../Products/ProductItemCard";
import { AddEditProductFieldType, type AddEditProductCardConfig } from "../Products/AddEditProduct";
import { purchaseOrderFormTestData } from "./utils/purchaseOrderFormTestData";

export type AddEditPurchaseOrderProduct = ViewPurchaseOrderProduct & EditableLineItem & { itemDetails?: PurchaseOrderProductItemForm; images?: Array<{ url: string; label?: string }> };
export type AddEditPurchaseOrderValues = Omit<ViewPurchaseOrderData, "products" | "deliveryAddress" | "orderSummary" | "expectedDeliveryDate" | "paymentTerms"> & {
  purchaseOrderNumber?: string;
  vendorNumber: string;
  vendorName?: string;
  purchaseOrderStatus: string;
  priority: string;
  currency: string;
  expectedDeliveryDate: string;
  paymentTerms?: string;
  deliveryAddress: ViewPurchaseOrderDeliveryAddress;
  orderSummary: Required<Pick<ViewPurchaseOrderFinancials, "productsSubtotal" | "totalDiscount" | "packagingFee" | "totalShipping" | "serviceFee" | "gstAmount" | "gstPercentage" | "grandTotal" | "pendingAmount" | "currency">>;
  products: AddEditPurchaseOrderProduct[];
  shippingAllocations?: unknown[];
  termsConditionsHtml: string;
  notes: string;
};

export interface AddEditPurchaseOrderProps {
  /** Caller-owned card and section schema for prop-driven mode. */
  cards?: readonly AddEditProductCardConfig[];
  catalog?: readonly ProductPickerProduct[];
  itemsIntegration?: PurchaseOrderItemsIntegration;
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditPurchaseOrderValues>;
  /** Single handler for form changes. Receives the exact dot path and changed value. */
  onFieldChange?: (name: string, value: unknown) => void;
  /** Optional JSON schema/data shown in the showcase { } Data tab. */
  dataPreview?: unknown;
  onSubmit?: (values: AddEditPurchaseOrderValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditPurchaseOrderValues>;
  onCustomConsoleLog?: (values: AddEditPurchaseOrderValues, action?: "fill-test-data" | "submit" | "field-change" | "click") => void;
  testId?: string;
}

const defaults = (): AddEditPurchaseOrderValues => ({
  purchaseOrderNumber: "",
  vendorNumber: "",
  vendorName: "",
  purchaseOrderStatus: "Draft",
  priority: "Normal",
  currency: "USD",
  expectedDeliveryDate: "",
  deliveryAddress: { nickname: "", nameOnAddress: "", streetAddress: "", streetAddress2: "", city: "", state: "", postalCode: "", country: "", emailOnAddress: "", phoneOnAddress: "" },
  orderSummary: { productsSubtotal: 0, totalDiscount: 0, packagingFee: 0, totalShipping: 0, serviceFee: 0, gstAmount: 0, gstPercentage: 0, grandTotal: 0, pendingAmount: 0, currency: "USD" },
  products: [],
  shippingAllocations: [],
  termsConditionsHtml: "",
  notes: "",
});

const normalize = (values?: Partial<AddEditPurchaseOrderValues>): AddEditPurchaseOrderValues => {
  const base = defaults();
  const products = values?.products ?? base.products;
  const summary = { ...base.orderSummary, ...values?.orderSummary };
  const amounts = products.map(item => getPurchaseOrderLineAmounts({ ...item.itemDetails, quantity: item.quantity, pricePerUnit: item.unitPrice }));
  const subtotal = roundPurchaseOrderAmount(amounts.reduce((sum, line) => sum + line.grossSubtotal, 0));
  const discount = roundPurchaseOrderAmount(amounts.reduce((sum, line) => sum + line.discountTotal, 0));
  const total = roundPurchaseOrderAmount(subtotal - discount + summary.packagingFee + summary.totalShipping + summary.serviceFee + summary.gstAmount);
  const alreadyPaid = Math.max(0, summary.grandTotal - summary.pendingAmount);
  return {
    ...base,
    ...values,
    deliveryAddress: { ...base.deliveryAddress, ...values?.deliveryAddress },
    orderSummary: { ...summary, productsSubtotal: subtotal, totalDiscount: discount, grandTotal: total, pendingAmount: Math.max(0, roundPurchaseOrderAmount(total - alreadyPaid)), currency: values?.currency ?? base.currency },
    products,
  };
};

const validate = (values: AddEditPurchaseOrderValues, setError: UseFormSetError<AddEditPurchaseOrderValues>): boolean => {
  let valid = validateRequiredFields(values, [
    { name: "vendorNumber", label: "Vendor number" },
    { name: "purchaseOrderStatus", label: "Status" },
    { name: "priority", label: "Priority" },
  ], setError);
  if (!values.products.length) {
    setError("products", { type: "required", message: "Add at least one product line." });
    valid = false;
  }
  values.products.forEach((item, index) => {
    if (!item.title.trim()) { setError(`products.${index}.title` as Path<AddEditPurchaseOrderValues>, { type: "required", message: "Product name is required." }); valid = false; }
    if (!item.sku.trim()) { setError(`products.${index}.sku` as Path<AddEditPurchaseOrderValues>, { type: "required", message: "SKU is required." }); valid = false; }
    if (item.quantity < 1 || !Number.isInteger(item.quantity)) { setError(`products.${index}.quantity` as Path<AddEditPurchaseOrderValues>, { type: "validate", message: "Quantity must be at least one." }); valid = false; }
  });
  return valid;
};

function cards(form: UseFormReturn<AddEditPurchaseOrderValues, any, AddEditPurchaseOrderValues>, formDisabled: boolean, catalog: readonly ProductPickerProduct[], integration: PurchaseOrderItemsIntegration | undefined, summaryContainer: HTMLElement | null, setSummaryContainer: (node: HTMLDivElement | null) => void): OpsEntityEditorCard<AddEditPurchaseOrderValues>[] {
  const customItems: FormCardConfig<AddEditPurchaseOrderValues>["sections"][number]["fields"] = [{
    type: FieldType.Custom,
    id: "purchase-order-products-editor",
    gridSize: { xs: 12, sm: 12 },
    component: <PurchaseOrderItemsEditor form={form} disabled={formDisabled} catalog={catalog} integration={integration} summaryContainer={summaryContainer} />, 
  }];
  return [
    { id: "purchase-order", title: "Purchase order", subtitle: "Set the vendor, delivery date, status, and terms for this order.", icon: <AssignmentOutlinedIcon />, sections: [{ title: "Order details", fields: [
      { name: "vendorNumber", label: "Vendor number", required: true, gridSize: { xs: 12, sm: 6 }, placeholder: "e.g. VEND-8811" },
      { name: "expectedDeliveryDate", label: "Expected delivery", type: FieldType.Date, gridSize: { xs: 12, sm: 6 } },
      { name: "purchaseOrderStatus", label: "Status", type: FieldType.Select, required: true, gridSize: { xs: 12, sm: 6 }, options: ["Draft", "Pending Approval", "Approved", "Rejected", "Partially Received", "Received", "Closed", "Cancelled"].map((value) => ({ value, label: value })) },
      { name: "priority", label: "Priority", type: FieldType.Select, required: true, gridSize: { xs: 12, sm: 6 }, options: ["Low", "Normal", "High", "Urgent"].map((value) => ({ value, label: value })) },
      { name: "termsConditionsHtml", label: "Terms & conditions", type: FieldType.RichText, gridSize: { xs: 12, sm: 12 }, placeholder: "Enter terms and conditions..." },
    ] }] },
    { id: "purchase-order-delivery", title: "Delivery destination", subtitle: "Set the receiving address and on-site contact for this order.", icon: <PlaceOutlinedIcon />, sections: [{ fields: [{ name: "deliveryAddress", label: "Delivery address", type: FieldType.Address, required: true, gridSize: { xs: 12, sm: 12 }, setValue: form.setValue as unknown as PolyFormProps<AddEditPurchaseOrderValues>["setValue"], trigger: form.trigger as unknown as PolyFormProps<AddEditPurchaseOrderValues>["trigger"], allowedCountries: ["US", "CA", "GB", "IN"] }] }] },
    { id: "purchase-order-items", title: "Products & items", subtitle: "Add SKUs, variants, quantities, and unit pricing.", icon: <ShoppingCartOutlinedIcon />, sections: [{ fields: customItems }] },
    { id: "purchase-order-financials", title: "Financials", subtitle: "Review the order total and fulfillment costs.", icon: <ReceiptLongOutlinedIcon />, sections: [{ fields: [
      { type: FieldType.Custom, id: "purchase-order-summary", gridSize: { xs: 12, sm: 12 }, component: <div ref={setSummaryContainer} /> },
    ] }] },
    { id: "purchase-order-notes", title: "Notes", subtitle: "Add optional internal context for your purchasing team.", icon: <ArticleOutlinedIcon />, sections: [
      { fields: [{ name: "notes", label: "Internal notes", type: FieldType.Textarea, rows: 4, gridSize: { xs: 12, sm: 12 }, placeholder: "Any additional notes about this purchase order (optional)" }] },
    ] },
  ];
}

const resolveCardIcon = (icon: AddEditProductCardConfig["icon"]): JSX.Element | undefined => {
  if (icon === "order") return <AssignmentOutlinedIcon />;
  if (icon === "delivery") return <PlaceOutlinedIcon />;
  if (icon === "items") return <ShoppingCartOutlinedIcon />;
  if (icon === "financials") return <ReceiptLongOutlinedIcon />;
  if (icon === "notes") return <ArticleOutlinedIcon />;
  return icon as JSX.Element | undefined;
};

function mapSchemaCards(
  schemaCards: readonly AddEditProductCardConfig[],
  form: UseFormReturn<AddEditPurchaseOrderValues, any, AddEditPurchaseOrderValues>,
  formDisabled: boolean,
  catalog: readonly ProductPickerProduct[],
  integration: PurchaseOrderItemsIntegration | undefined,
  summaryContainer: HTMLElement | null,
  setSummaryContainer: (node: HTMLDivElement | null) => void,
  onFieldChange?: (name: string, value: unknown) => void,
): OpsEntityEditorCard<AddEditPurchaseOrderValues>[] {
  return schemaCards.map((card) => ({
    id: card.id,
    title: String(card.title ?? ""),
    subtitle: card.subtitle ? String(card.subtitle) : undefined,
    icon: resolveCardIcon(card.icon),
    sections: card.sections.map((section) => ({
      title: section.title,
      fields: section.fields.map((field) => {
        if (field.type === AddEditProductFieldType.Custom || field.type === FieldType.Custom) {
          if (field.name === "products" && !field.render && !field.component) {
            return {
              type: FieldType.Custom,
              id: "purchase-order-products-editor",
              gridSize: { xs: 12, sm: 12 },
              component: <PurchaseOrderItemsEditor form={form} disabled={formDisabled} catalog={catalog} integration={integration} summaryContainer={summaryContainer} />,
            };
          }
          if (field.name === "orderSummary" && !field.render && !field.component) {
            return {
              type: FieldType.Custom,
              id: "purchase-order-summary",
              gridSize: { xs: 12, sm: 12 },
              component: <div ref={setSummaryContainer} />,
            };
          }
          return {
            type: FieldType.Custom,
            id: field.name,
            gridSize: field.fullRow ? { xs: 12, sm: 12 } : (field.gridSize ?? { xs: 12, sm: 6 }),
            component: field.render?.({
              name: field.name,
              value: form.getValues(field.name as Path<AddEditPurchaseOrderValues>),
              data: field.data,
              disabled: formDisabled,
              onChange: (val) => {
                form.setValue(field.name as Path<AddEditPurchaseOrderValues>, val as any);
                field.onChange?.(val, field.name);
                onFieldChange?.(field.name, val);
              },
              setValue: (path, val) => form.setValue(path as Path<AddEditPurchaseOrderValues>, val as any),
            }) ?? field.component,
          };
        }
        const options = (field.data ?? field.options) as Array<{ value: string | number; label: string }> | undefined;
        return {
          ...(field as any),
          name: field.name as Path<AddEditPurchaseOrderValues>,
          label: field.label,
          type: field.type as FieldType,
          required: field.required,
          gridSize: field.fullRow ? { xs: 12, sm: 12 } : (field.gridSize ?? { xs: 12, sm: 6 }),
          ...(options ? { options } : {}),
          ...(field.type === FieldType.Address ? {
            setValue: form.setValue as unknown as PolyFormProps<AddEditPurchaseOrderValues>["setValue"],
            trigger: form.trigger as unknown as PolyFormProps<AddEditPurchaseOrderValues>["trigger"],
          } : {}),
          modifyFieldProps: (original: any) => {
            const priorOnChange = original.onChange;
            return {
              ...original,
              onChange: (...args: any[]) => {
                priorOnChange?.(...args);
                const raw = args[0];
                const next = raw && typeof raw === "object" && "target" in raw
                  ? (raw.target?.type === "checkbox" ? raw.target.checked : raw.target?.value)
                  : raw;
                field.onChange?.(next, field.name);
                onFieldChange?.(field.name, next);
              },
            };
          },
        };
      }),
    })),
  }));
}

export function AddEditPurchaseOrder({ cards: schemaCards, catalog = [], itemsIntegration, mode = "add", initialValues, onFieldChange, onSubmit, disabled, submitLabel = mode === "edit" ? "Save purchase order" : "Create purchase order", testData = purchaseOrderFormTestData, onCustomConsoleLog, testId = "add-edit-purchase-order" }: Readonly<AddEditPurchaseOrderProps>): JSX.Element {
  const [summaryContainer, setSummaryContainer] = useState<HTMLDivElement | null>(null);
  const onSummaryContainerRef = useCallback((node: HTMLDivElement | null) => {
    setSummaryContainer((prev) => (prev === node ? prev : node));
  }, []);
  const normalized = useMemo(() => normalize(initialValues), [initialValues]);
  const normalizedTestData = useMemo(() => normalize({ ...purchaseOrderFormTestData, ...testData }), [testData]);
  return (
    <OpsEntityEditor
      mode={mode}
      initialValues={normalized}
      cards={(form, formDisabled) => schemaCards && schemaCards.length > 0
        ? mapSchemaCards(schemaCards, form, formDisabled, catalog, itemsIntegration, summaryContainer, onSummaryContainerRef, onFieldChange)
        : cards(form, formDisabled, catalog, itemsIntegration, summaryContainer, onSummaryContainerRef)}
      validate={validate}
      onSubmit={onSubmit}
      disabled={disabled}
      submitLabel={submitLabel}
      testData={normalizedTestData}
      onCustomConsoleLog={onCustomConsoleLog ? (vals, action) => onCustomConsoleLog(vals, action) : undefined}
      successMessage={mode === "edit" ? "Purchase order changes saved." : "Purchase order created successfully."}
      testId={testId}
    />
  );
}

export default AddEditPurchaseOrder;
