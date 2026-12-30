import { useEffect, useMemo, useState, type ChangeEvent, type SyntheticEvent } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import { FieldType, PolyForm, type FormCardConfig, type PolyFormProps } from "@simplishelf/polyform";
import {
  AppCheckbox as Checkbox,
  AppFormControlLabel as FormControlLabel,
  AppRadio as Radio,
  AppRadioGroup as RadioGroup,
  AppTextField as TextField,
  AppButton,
  SelectInput,
} from "../Primitives/inputs";
import { CardFrame } from "../Content/shared";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import type {
  ProductGalleryImageSource,
  ProductImageGalleryLabels,
} from "../Products/ProductImageGallery";
import { OpsModal, OpsModalActions, OpsModalContent } from "./OpsModal";
import dialogStyles from "../../styles/dialogs.module.scss";

export interface ReturnableOrderItem {
  key: string;
  productId: number;
  productVariantId?: number;
  title: string;
  brand?: string;
  variantLabel?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  packagingLabel?: string;
  upc?: string;
  sku?: string;
  imageUrl?: string;
  images?: ProductGalleryImageSource;
  orderedQuantity: number;
  alreadyReturnedQuantity?: number;
  unitPrice: number;
}

export type ReturnRefundMode = "original" | "card" | "cash";

export interface StartReturnSubmitPayload {
  orderNumber: string;
  items: Array<{
    productId: number;
    productVariantId?: number;
    title: string;
    variantLabel?: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
  }>;
  reason: string;
  notes?: string;
  refundAt: ReturnRefundMode;
  refundCardId?: string;
  refundMethodLabel: string;
  refundAmount: number;
  trackingNumber: string;
  returnShipmentId: string;
}

export interface StartReturnModalProps {
  open: boolean;
  onClose: () => void;
  orderNumber: string;
  currency?: string;
  items: ReturnableOrderItem[];
  originalPaymentLabel?: string;
  savedCards?: Array<{ id: string; label: string }>;
  onSubmit: (payload: StartReturnSubmitPayload) => void | Promise<void>;
  testId?: string;
}

const DEFAULT_RETURN_REASONS = [
  "Damaged or defective item",
  "Wrong item or variant received",
  "Size or fit issue",
  "Quality not as expected",
  "No longer needed",
  "Other",
];

const DEFAULT_SAVED_CARDS = [
  { id: "card-visa-4242", label: "Visa •••• 4242 (Default)" },
  { id: "card-mc-5555", label: "Mastercard •••• 5555" },
  { id: "card-amex-0005", label: "Amex •••• 0005" },
];

export interface StartReturnCardProps extends Omit<StartReturnModalProps, "open" | "onClose"> {
  onSuccess?: () => void;
  showSubmitButton?: boolean;
  disabledBgCard?: boolean;
  imageGalleryLabels?: ProductImageGalleryLabels;
}

interface StartReturnFormValues {
  reason: string;
  notes: string;
  refundAt: ReturnRefundMode;
  refundCardId: string;
}

export function StartReturnCard({
  onSuccess,
  showSubmitButton = false,
  disabledBgCard = false,
  imageGalleryLabels,
  orderNumber,
  currency = "USD",
  items,
  originalPaymentLabel = "Visa •••• 4242 (Original Payment)",
  savedCards = DEFAULT_SAVED_CARDS,
  onSubmit,
  testId = "start-return-modal",
}: Readonly<StartReturnCardProps>): JSX.Element {
  const [selectedQty, setSelectedQty] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [reasonMenuWidth, setReasonMenuWidth] = useState<number | undefined>(undefined);
  const [cardMenuWidth, setCardMenuWidth] = useState<number | undefined>(undefined);

  const handleSelectOpen =
    (setWidth: (w: number | undefined) => void) => (event: SyntheticEvent) => {
      const target = event.currentTarget as HTMLElement | null;
      const width = target?.closest(".MuiInputBase-root")?.getBoundingClientRect().width;
      if (width && width > 0) {
        setWidth(Math.round(width));
      }
    };

  const form = useForm<StartReturnFormValues>({
    defaultValues: {
      reason: DEFAULT_RETURN_REASONS[0],
      notes: "",
      refundAt: "original",
      refundCardId: savedCards[0]?.id ?? "",
    },
  });

  const reason = useWatch({ control: form.control, name: "reason" }) ?? DEFAULT_RETURN_REASONS[0];
  const notes = useWatch({ control: form.control, name: "notes" }) ?? "";
  const refundAt = useWatch({ control: form.control, name: "refundAt" }) ?? "original";
  const refundCardId = useWatch({ control: form.control, name: "refundCardId" }) ?? (savedCards[0]?.id ?? "");

  const returnableItems = useMemo(
    () =>
      items
        .map((item) => ({
          ...item,
          remaining: Math.max(0, item.orderedQuantity - (item.alreadyReturnedQuantity ?? 0)),
        }))
        .filter((item) => item.remaining > 0),
    [items],
  );

  useEffect(() => {
    const initial: Record<string, number> = {};
    if (returnableItems[0]) {
      initial[returnableItems[0].key] = 1;
    }
    setSelectedQty(initial);
    form.reset({
      reason: DEFAULT_RETURN_REASONS[0],
      notes: "",
      refundAt: "original",
      refundCardId: savedCards[0]?.id ?? "",
    });
  }, [returnableItems, savedCards, form]);

  const formatMoney = (val: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(val);

  const selectedList = returnableItems.filter((item) => (selectedQty[item.key] ?? 0) > 0);
  const totalRefundAmount = Number(
    selectedList.reduce((sum, item) => sum + item.unitPrice * (selectedQty[item.key] ?? 0), 0).toFixed(2),
  );

  const resolvedRefundLabel =
    refundAt === "original"
      ? originalPaymentLabel
      : refundAt === "card"
        ? savedCards.find((c) => c.id === refundCardId)?.label ?? "Selected Card"
        : "Cash / Offline Refund";

  const handleConfirm = async () => {
    if (selectedList.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const code = Math.random().toString(36).slice(2, 8).toUpperCase();
      await onSubmit({
        orderNumber,
        items: selectedList.map((item) => ({
          productId: item.productId,
          productVariantId: item.productVariantId,
          title: item.title,
          variantLabel: item.variantLabel,
          sku: item.sku,
          quantity: selectedQty[item.key] ?? 1,
          unitPrice: item.unitPrice,
        })),
        reason,
        notes: notes.trim() || undefined,
        refundAt,
        refundCardId: refundAt === "card" ? refundCardId : undefined,
        refundMethodLabel: resolvedRefundLabel,
        refundAmount: totalRefundAmount,
        trackingNumber: `RET-TRK-${code}`,
        returnShipmentId: `RET-${orderNumber}-${code.slice(0, 4)}`,
      });
      onSuccess?.();
    } finally {
      setSubmitting(false);
    }
  };

  const polyFormCards = useMemo<FormCardConfig<StartReturnFormValues>[]>(
    () => [
      {
        id: "start-return-reason",
        title: "Return reason",
        sections: [
          {
            fields: [
              {
                name: "reason",
                label: "Reason",
                type: FieldType.Custom,
                stateBinding: "react-hook-form",
                gridSize: { xs: 12, sm: 12 },
                component: (
                  <Controller
                    name="reason"
                    control={form.control}
                    render={({ field }) => (
                      <SelectInput
                        fullWidth
                        label="Reason"
                        value={field.value ?? DEFAULT_RETURN_REASONS[0]}
                        onChange={(e: ChangeEvent<HTMLInputElement>) => field.onChange(e.target.value)}
                        options={DEFAULT_RETURN_REASONS.map((opt) => ({ value: opt, label: opt }))}
                        inputProps={{
                          "data-testid": `${testId}-reason`,
                          "data-test-id": `${testId}-reason`,
                        }}
                        SelectProps={{
                          onOpen: handleSelectOpen(setReasonMenuWidth),
                          MenuProps: {
                            anchorOrigin: { vertical: "bottom", horizontal: "left" },
                            transformOrigin: { vertical: "top", horizontal: "left" },
                            PaperProps: {
                              style: reasonMenuWidth
                                ? { width: reasonMenuWidth, maxWidth: reasonMenuWidth }
                                : undefined,
                            },
                          },
                        }}
                      />
                    )}
                  />
                ),
              },
              {
                name: "notes",
                label: "Additional notes (optional)",
                type: FieldType.Textarea,
                stateBinding: "react-hook-form",
                rows: 2,
                gridSize: { xs: 12, sm: 12 },
                placeholder: "Describe the condition or return instructions...",
              },
            ],
          },
        ],
      },
      {
        id: "start-return-refund",
        title: "Refund at",
        sections: [
          {
            fields: [
              {
                name: "refundAt",
                label: "Refund destination",
                type: FieldType.Custom,
                stateBinding: "react-hook-form",
                gridSize: { xs: 12, sm: 12 },
                component: (
                  <Controller
                    name="refundAt"
                    control={form.control}
                    render={({ field }) => (
                      <RadioGroup
                        value={field.value ?? "original"}
                        onChange={(e) => field.onChange(e.target.value as ReturnRefundMode)}
                        data-test-id={`${testId}-refund-at`}
                      >
                        <FormControlLabel
                          value="original"
                          control={
                            <Radio
                              size="small"
                              sx={{ color: "#087d70", "&.Mui-checked": { color: "#087d70" } }}
                            />
                          }
                          label={`Original payment method (${originalPaymentLabel})`}
                        />
                        <FormControlLabel
                          value="card"
                          control={
                            <Radio
                              size="small"
                              sx={{ color: "#087d70", "&.Mui-checked": { color: "#087d70" } }}
                            />
                          }
                          label="Select a card"
                        />
                        {(field.value ?? refundAt) === "card" && (
                          <div style={{ paddingLeft: 28, marginTop: 4, marginBottom: 8 }}>
                            <Controller
                              name="refundCardId"
                              control={form.control}
                              render={({ field: cardField }) => (
                                <SelectInput
                                  fullWidth
                                  label="Saved card"
                                  value={cardField.value ?? (savedCards[0]?.id ?? "")}
                                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                                    cardField.onChange(e.target.value)
                                  }
                                  options={savedCards.map((c) => ({ value: c.id, label: c.label }))}
                                  inputProps={{
                                    "data-testid": `${testId}-saved-card`,
                                    "data-test-id": `${testId}-saved-card`,
                                  }}
                                  SelectProps={{
                                    onOpen: handleSelectOpen(setCardMenuWidth),
                                    MenuProps: {
                                      anchorOrigin: { vertical: "bottom", horizontal: "left" },
                                      transformOrigin: { vertical: "top", horizontal: "left" },
                                      PaperProps: {
                                        style: cardMenuWidth
                                          ? { width: cardMenuWidth, maxWidth: cardMenuWidth }
                                          : undefined,
                                      },
                                    },
                                  }}
                                />
                              )}
                            />
                          </div>
                        )}
                        <FormControlLabel
                          value="cash"
                          control={
                            <Radio
                              size="small"
                              sx={{ color: "#087d70", "&.Mui-checked": { color: "#087d70" } }}
                            />
                          }
                          label="Cash / Offline refund"
                        />
                      </RadioGroup>
                    )}
                  />
                ),
              },
            ],
          },
        ],
      },
    ],
    [form.control, originalPaymentLabel, refundAt, savedCards, testId, reasonMenuWidth, cardMenuWidth],
  );

  const bodyContent = (
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <div style={{ fontSize: "0.86rem", fontWeight: 700, color: "#192b31", marginBottom: 10 }}>
          Select product variants &amp; quantities
        </div>
        <div style={{ display: "grid", gap: 10, maxHeight: 420, overflowY: "auto", paddingRight: 4 }}>
          {returnableItems.map((item) => {
            const qty = selectedQty[item.key] ?? 0;
            const checked = qty > 0;
            const itemImages =
              item.images ?? (item.imageUrl ? [{ src: item.imageUrl, alt: item.title }] : []);
            const lineRefund = Number((item.unitPrice * qty).toFixed(2));
            const packagingAndMax = [item.packagingLabel, `Max ${item.remaining}`]
              .filter(Boolean)
              .join(" · ");
            const upcAndSku = [
              item.upc ? `UPC: ${item.upc}` : undefined,
              item.sku ? `SKU: ${item.sku}` : undefined,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <div
                key={item.key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                  padding: "12px 14px",
                  borderRadius: 12,
                  border: checked ? "1.5px solid #087d70" : "1px solid #dce7e1",
                  backgroundColor: checked ? "#f4fbf8" : "#ffffff",
                }}
                data-test-id={`${testId}-item-${item.key}`}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: "1 1 320px" }}>
                  <Checkbox
                    size="small"
                    inputProps={{ "aria-label": `Return ${item.title}${item.variantLabel ? ` ${item.variantLabel}` : ""}` }}
                    checked={checked}
                    onChange={(e) => {
                      setSelectedQty((prev) => ({
                        ...prev,
                        [item.key]: e.target.checked ? 1 : 0,
                      }));
                    }}
                    sx={{ color: "#087d70", "&.Mui-checked": { color: "#087d70" }, p: 0.5 }}
                  />
                  <GridProductDetailsCell
                    framed={false}
                    showImage
                    imageSize={64}
                    imageGalleryLabels={imageGalleryLabels}
                    showBrand
                    brandColor="#137a58"
                    showTitle
                    multilineTitle
                    showVariant
                    showSku={Boolean(upcAndSku)}
                    data={{
                      productId: item.productId,
                      title: item.title,
                      brand: item.brand,
                      images: itemImages,
                      sizeLabel: item.sizeLabel ?? item.variantLabel,
                      colorLabel: item.colorLabel,
                      color: item.color,
                      packagingLabel: packagingAndMax,
                      sku: upcAndSku,
                    }}
                    testId={`${testId}-item-${item.key}-details`}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.96rem", fontWeight: 700, color: checked ? "#087d70" : "#192b31" }}>
                      {checked ? formatMoney(lineRefund) : formatMoney(item.unitPrice)}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "#5f746b" }}>
                      {formatMoney(item.unitPrice)} / unit
                    </div>
                  </div>
                  <TextField
                    type="number"
                    size="small"
                    label="Qty"
                    value={qty}
                    disabled={!checked}
                    onChange={(e) => {
                      const next = Math.max(0, Math.min(item.remaining, Number(e.target.value) || 0));
                      setSelectedQty((prev) => ({ ...prev, [item.key]: next }));
                    }}
                    inputProps={{ min: 0, max: item.remaining, style: { width: 56 } }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <PolyForm<StartReturnFormValues>
        cards={polyFormCards}
        control={form.control as unknown as PolyFormProps<StartReturnFormValues>["control"]}
        errors={form.formState.errors as unknown as PolyFormProps<StartReturnFormValues>["errors"]}
        setValue={form.setValue as unknown as PolyFormProps<StartReturnFormValues>["setValue"]}
        trigger={form.trigger as unknown as PolyFormProps<StartReturnFormValues>["trigger"]}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          borderRadius: 10,
          backgroundColor: "#f3faf6",
          border: "1px solid #cce3d6",
        }}
      >
        <span style={{ fontSize: "0.86rem", fontWeight: 600, color: "#1e3a2b" }}>
          Estimated refund ({selectedList.reduce((s, i) => s + (selectedQty[i.key] ?? 0), 0)} items)
        </span>
        <strong style={{ fontSize: "1.05rem", color: "#087d70" }}>{formatMoney(totalRefundAmount)}</strong>
      </div>
    </div>
  );

  if (showSubmitButton) {
    return (
      <>
        <OpsModalContent>{bodyContent}</OpsModalContent>
        <OpsModalActions>
          <AppButton
            type="button"
            className={dialogStyles.approvalSubmitBtn}
            disabled={selectedList.length === 0 || submitting}
            onClick={handleConfirm}
            data-test-id={`${testId}-submit`}
          >
            <AssignmentReturnOutlinedIcon fontSize="small" />
            <span>{submitting ? "Submitting..." : `Submit Return (${formatMoney(totalRefundAmount)})`}</span>
          </AppButton>
        </OpsModalActions>
      </>
    );
  }

  return (
    <CardFrame variant="default" disabledBgCard={disabledBgCard} data={null} testId={testId} style={{ padding: disabledBgCard ? 0 : 20 }}>
      {bodyContent}
    </CardFrame>
  );
}

export function StartReturnModal({ open, onClose, orderNumber, testId = "start-return-modal", ...props }: Readonly<StartReturnModalProps>): JSX.Element | null {
  if (!open) return null;
  return <OpsModal open onClose={onClose} title={`Start Return · ${orderNumber}`} subtitle="Select product variants, quantities, return reason, and refund destination." closeButtonLabel="Close return modal" maxWidth="md" fullWidth dataTestId={testId}>
    <StartReturnCard {...props} orderNumber={orderNumber} testId={testId} showSubmitButton disabledBgCard onSuccess={onClose} />
  </OpsModal>;
}

export default StartReturnModal;
