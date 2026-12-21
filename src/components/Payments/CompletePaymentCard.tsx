import {
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import AttachMoneyOutlinedIcon from "@mui/icons-material/AttachMoneyOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import { ExpressCheckout, type ExpressCheckoutProps } from "./ExpressCheckout";
import { PaymentGatewayButtons, type PayPalCaptureDetails } from "./PaymentGatewayButtons";
import { usePaymentGatewayConfiguration, type ExpressCheckoutConfiguration, type ExpressPaymentProvider } from "./utils/paymentGatewayConfiguration";
import { usePromoCode, type PromoApplyHandler, type PromoCodeOption } from "./utils/usePromoCode";
import { type BillingAddressInfo } from "./StorefrontPaymentAndBilling";
import { OrderSummaryCard, type AppliedPromoSummary, type OrderSummaryLine } from "../OrderAndShipments/OrderSummaryCard";
import type { InsuranceQuote, InsuranceService } from "../../thirdPartyIntegrations/insuranceService";
import styles from "../../styles/dialogs.module.scss";

export type CompletePaymentType = "full" | "partial";
export type CompletePaymentMode = "online" | "cash";
export type CompletePaymentPartialAmountType = "percentage" | "fixed";

export interface CompletePaymentSubmitData {
  purchaseOrderId: number;
  purchaseOrderNumber: string;
  vendorNumber?: string;
  paymentType: CompletePaymentType;
  paymentMode: CompletePaymentMode;
  amount: number;
  remainingAmount: number;
  grandTotal: number;
  insuranceFee: number;
  promo?: AppliedPromoSummary | null;
  percentage?: number;
  paymentDate?: string;
  referenceId?: string;
  notes?: string;
  customerName?: string;
  customerEmail?: string;
}

export interface CompletePaymentReceipt {
  paymentId: string | number;
  transactionId: string;
  gatewayOrderId?: string;
  provider: string;
  methodLabel?: string;
  amount: number;
  currency: string;
  status: string;
  processedAt: string;
}

export interface CompletePaymentCardProps {
  /** Target Purchase Order / Entity ID */
  purchaseOrderId: number;
  /** Display purchase order number (e.g. PO-1002) */
  purchaseOrderNumber?: string;
  /** Vendor display string or number */
  vendorNumber?: string;
  /** Total order value */
  grandTotal: number;
  /** Remaining balance due */
  pendingAmount: number;
  /** Existing insurance fee already included in the order totals. */
  insuranceFee?: number;
  /** Order cost lines supplied by the host, excluding the insurance line. */
  orderSummaryLines?: OrderSummaryLine[];
  insuranceService?: InsuranceService;
  onInsuranceChange?: (quote: InsuranceQuote) => void;
  /** Order currency (default USD) */
  currency?: string;
  /** Customer identity */
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  /** Locale for currency formatting (default en-US) */
  locale?: string;
  /** Optional custom card heading (defaults to "Complete Payment · PO-...") */
  title?: ReactNode;
  /** Optional custom card subtitle */
  subtitle?: ReactNode;
  /** Whether to render the card header (default true; false inside modals) */
  showHeader?: boolean;
  /** Disables the outer card border/background when embedded in a modal */
  disabledBgCard?: boolean;
  /** Loading/processing flag */
  loading?: boolean;
  /** Callback invoked on payment confirmation */
  onApproveAndPay: (data: CompletePaymentSubmitData) => void | Promise<void>;
  /** Optional express checkout configuration (saved cards + gateways) */
  expressCheckout?: ExpressCheckoutProps;
  /** Optional handler for express wallet buttons (Google Pay / PayPal) */
  onExpressPayment?: (
    provider: ExpressPaymentProvider,
    payment: { purchaseOrderId: number; amount: number; remainingAmount: number; grandTotal: number; insuranceFee: number; currency: string; configuration: ExpressCheckoutConfiguration; paypalCapture?: PayPalCaptureDetails },
  ) => void | CompletePaymentReceipt | Promise<void | CompletePaymentReceipt>;
  /** Optional callback notifying parent of pending/submitting state changes */
  onPendingChange?: (pending: boolean) => void;
  /** Promo code support */
  showPromoInput?: boolean;
  onApplyPromo?: PromoApplyHandler;
  availablePromos?: readonly PromoCodeOption[];
  suggestedPromoCodes?: Array<{ code: string; label?: string }>;
  appliedPromo?: AppliedPromoSummary | null;
  onPromoChange?: (promo: AppliedPromoSummary | null) => void;
  /** Optional aria-describedby id */
  ariaDescribedBy?: string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

const formatCurrency = (amount: number, currency = "USD", locale = "en-US"): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
};

const getTodayDateString = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

/**
 * Standalone Complete Payment card supporting Full vs. Partial payments,
 * Online Gateway (ExpressCheckout + Google Pay / PayPal) vs. Cash/Bank modes,
 * and dynamic balance calculations.
 */
export function CompletePaymentCard({
  purchaseOrderId,
  purchaseOrderNumber,
  vendorNumber,
  grandTotal,
  pendingAmount,
  insuranceFee = 0,
  orderSummaryLines,
  insuranceService,
  onInsuranceChange,
  currency = "USD",
  customerName,
  customerEmail,
  customerPhone: _customerPhone,
  locale = "en-US",
  title,
  subtitle,
  showHeader = true,
  disabledBgCard = false,
  loading = false,
  onApproveAndPay,
  expressCheckout,
  onExpressPayment,
  onPendingChange,
  showPromoInput = true,
  onApplyPromo,
  availablePromos,
  suggestedPromoCodes,
  appliedPromo: controlledPromo,
  onPromoChange,
  ariaDescribedBy,
  className = "",
  style,
  testId = "complete-payment-card",
}: Readonly<CompletePaymentCardProps>): JSX.Element {
  const generatedId = useId();
  const percentageInputId = `approval-percentage-${generatedId}`;
  const fixedInputId = `approval-fixed-${generatedId}`;
  const paymentDateInputId = `approval-payment-date-${generatedId}`;
  const referenceInputId = `approval-reference-id-${generatedId}`;
  const notesInputId = `approval-internal-notes-${generatedId}`;

  const [gatewayConfiguration] = usePaymentGatewayConfiguration(expressCheckout);
  const poNumber = purchaseOrderNumber || `PO-${purchaseOrderId}`;

  const [paymentType, setPaymentType] = useState<CompletePaymentType>("full");
  const [partialType, setPartialType] = useState<CompletePaymentPartialAmountType>("percentage");
  const [partialPercentage, setPartialPercentage] = useState<string>("50");
  const [partialFixedAmount, setPartialFixedAmount] = useState<string>(
    pendingAmount > 0 ? (pendingAmount / 2).toFixed(2) : "0",
  );

  const [paymentMode, setPaymentMode] = useState<CompletePaymentMode>("online");
  const [cardholderName, setCardholderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [saveCard, setSaveCard] = useState(false);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState<BillingAddressInfo>({
    firstName: "",
    lastName: "",
    streetAddress: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  });

  const [paymentDate, setPaymentDate] = useState<string>(getTodayDateString());
  const [referenceId, setReferenceId] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [expressSubmitting, setExpressSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState("");

  const [insuranceQuote, setInsuranceQuote] = useState<InsuranceQuote | null>(null);
  const [insuranceBusy, setInsuranceBusy] = useState(false);
  const [insuranceError, setInsuranceError] = useState("");
  const currentInsuranceFee = insuranceQuote?.insuranceFee ?? insuranceFee;
  const prePromoGrandTotal = insuranceQuote?.grandTotal ?? grandTotal;
  const prePromoPending = Math.max(0, insuranceQuote?.pendingAmount ?? pendingAmount);
  const {
    appliedPromo,
    promoDiscount,
    promoInputProps,
  } = usePromoCode({
    orderSubtotal: prePromoPending,
    currency,
    appliedPromo: controlledPromo,
    onPromoChange,
    onApplyPromo,
    availablePromos,
    suggestedPromoCodes,
    disabled: loading || submitting || expressSubmitting || insuranceBusy,
    testId: `${testId}-promo`,
  });
  const effectiveGrandTotal = Math.max(0, Math.round((prePromoGrandTotal - promoDiscount) * 100) / 100);
  const effectivePending = Math.max(0, Math.round((prePromoPending - promoDiscount) * 100) / 100);
  const isPending = loading || submitting || expressSubmitting || insuranceBusy;

  const changeInsurance = async (selected: boolean) => {
    if (!insuranceService || isPending) return;
    setInsuranceBusy(true);
    onPendingChange?.(true);
    setInsuranceError("");
    try {
      const context = { grandTotal: prePromoGrandTotal, pendingAmount: prePromoPending, insuranceFee: currentInsuranceFee, currency };
      const quote = selected
        ? await insuranceService.quoteInsurance(purchaseOrderId, context)
        : await insuranceService.clearInsurance(purchaseOrderId, context);
      if (selected && (!quote.supported || !quote.selected || !Number.isFinite(quote.insuranceFee) || quote.insuranceFee <= 0)) {
        throw new Error(quote.message || "Insurance is not available for this order.");
      }
      if (![quote.grandTotal, quote.pendingAmount, quote.insuranceFee].every(Number.isFinite)) {
        throw new Error("The insurance service returned invalid totals.");
      }
      setInsuranceQuote(quote);
      onInsuranceChange?.(quote);
    } catch (error) {
      setInsuranceError(error instanceof Error ? error.message : "Unable to update insurance.");
    } finally {
      setInsuranceBusy(false);
      onPendingChange?.(loading || submitting || expressSubmitting);
    }
  };

  const setSubmittingState = (next: boolean) => {
    setSubmitting(next);
    onPendingChange?.(next || loading || expressSubmitting);
  };

  const setExpressSubmittingState = (next: boolean) => {
    setExpressSubmitting(next);
    onPendingChange?.(next || loading || submitting);
  };

  const { paymentAmount, remainingBalance, validationError } = useMemo(() => {
    if (paymentType === "full") {
      return {
        paymentAmount: effectivePending,
        remainingBalance: 0,
        validationError: null,
      };
    }

    if (partialType === "percentage") {
      const pct = parseFloat(partialPercentage) || 0;
      if (pct <= 0) {
        return {
          paymentAmount: 0,
          remainingBalance: effectivePending,
          validationError: "Percentage must be greater than 0%",
        };
      }
      if (pct > 100) {
        return {
          paymentAmount: 0,
          remainingBalance: 0,
          validationError: "Percentage cannot exceed 100%",
        };
      }
      const calcAmount = Math.round(((effectivePending * pct) / 100) * 100) / 100;
      return {
        paymentAmount: calcAmount,
        remainingBalance: Math.max(0, Math.round((effectivePending - calcAmount) * 100) / 100),
        validationError: null,
      };
    }

    const fixed = parseFloat(partialFixedAmount) || 0;
    if (fixed <= 0) {
      return {
        paymentAmount: 0,
        remainingBalance: effectivePending,
        validationError: "Amount must be greater than 0",
      };
    }
    if (fixed > effectivePending) {
      return {
        paymentAmount: fixed,
        remainingBalance: 0,
        validationError: `Amount cannot exceed pending balance (${formatCurrency(effectivePending, currency, locale)})`,
      };
    }

    return {
      paymentAmount: fixed,
      remainingBalance: Math.max(0, Math.round((effectivePending - fixed) * 100) / 100),
      validationError: null,
    };
  }, [paymentType, partialType, partialPercentage, partialFixedAmount, effectivePending, currency, locale]);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (isPending || validationError) return;

    setSubmittingState(true);
    setSubmitError("");
    try {
      await onApproveAndPay({
        purchaseOrderId,
        purchaseOrderNumber: poNumber,
        vendorNumber,
        paymentType,
        paymentMode,
        amount: paymentAmount,
        remainingAmount: remainingBalance,
        grandTotal: effectiveGrandTotal,
        insuranceFee: currentInsuranceFee,
        promo: appliedPromo,
        percentage: paymentType === "partial" && partialType === "percentage" ? parseFloat(partialPercentage) : undefined,
        paymentDate: paymentMode === "cash" ? paymentDate : undefined,
        referenceId: paymentMode === "cash" ? referenceId.trim() : undefined,
        notes: notes.trim() || undefined,
        customerName,
        customerEmail,
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Payment could not be completed.");
    } finally {
      setSubmittingState(false);
    }
  };

  const resolvedTitle = title ?? `Complete Payment · ${poNumber}`;
  const resolvedSubtitle =
    subtitle ??
    (customerName
      ? `Vendor: ${vendorNumber || "—"} · Client: ${customerName}`
      : vendorNumber
      ? `Vendor: ${vendorNumber}`
      : undefined);

  return (
    <section
      className={className}
      data-testid={testId}
      data-test-id={testId}
      aria-describedby={ariaDescribedBy}
      style={{
        width: "100%",
        minWidth: 0,
        borderRadius: disabledBgCard ? 0 : 14,
        border: disabledBgCard ? "none" : "1px solid #dce9df",
        backgroundColor: disabledBgCard ? "transparent" : "#ffffff",
        boxShadow: disabledBgCard ? "none" : "0 1px 3px rgb(28 56 38 / 5%)",
        overflow: "hidden",
        ...style,
      }}
    >
      {showHeader && (
        <header
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid #e4ece6",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#111827" }}>
            {resolvedTitle}
          </h3>
          {resolvedSubtitle && (
            <p style={{ margin: "4px 0 0", fontSize: "0.82rem", color: "#6b7280" }}>
              {resolvedSubtitle}
            </p>
          )}
        </header>
      )}

      <div
        className={styles.approvalModalContent}
        style={disabledBgCard ? { padding: 0 } : { padding: 24 }}
      >
        <div className={styles.approvalContentSections}>
          <OrderSummaryCard
            testId={`${testId}-order-summary`}
            title="Order summary"
            style={{ boxShadow: "none" }}
            lines={[
              ...(orderSummaryLines?.length ? orderSummaryLines : [{ id: "order-amount", label: "Order amount", icon: "items", value: formatCurrency(Math.max(0, prePromoGrandTotal - currentInsuranceFee), currency, locale) }]),
              ...(appliedPromo && promoDiscount > 0
                ? [{
                    id: "promo-discount",
                    label: `Promo (${appliedPromo.code})`,
                    detail: appliedPromo.discountLabel,
                    icon: <LocalOfferOutlinedIcon fontSize="small" aria-hidden="true" />,
                    value: `−${formatCurrency(promoDiscount, currency, locale)}`,
                    tone: "discount" as const,
                  }]
                : []),
              { id: "insurance", label: "Insurance", icon: "warranty", value: formatCurrency(currentInsuranceFee, currency, locale) },
            ]}
            totalIcon="financials"
            totalLabel="Grand total"
            total={formatCurrency(effectiveGrandTotal, currency, locale)}
            totalDetail={`Pending balance: ${formatCurrency(effectivePending, currency, locale)}`}
            savings={promoDiscount > 0 ? formatCurrency(promoDiscount, currency, locale) : undefined}
            promoInput={showPromoInput ? promoInputProps : undefined}
          />

          {insuranceService && (
            <div>
              <label className={styles.insuranceChoice}>
                <input type="checkbox" checked={currentInsuranceFee > 0} disabled={isPending} onChange={(event) => void changeInsurance(event.target.checked)} />
                <span><strong>Insure this shipment</strong><small>{insuranceBusy ? "Updating insurance…" : currentInsuranceFee > 0 ? `Insurance quote added · ${formatCurrency(currentInsuranceFee, currency, locale)}` : "Add optional shipment insurance. The quote will be added to your order total."}</small></span>
              </label>
              {insuranceError && <p role="alert" className={styles.insuranceError}>{insuranceError}</p>}
            </div>
          )}

          {/* Payment Type Selection (Full vs Partial) */}
          <div>
            <h4 className={styles.approvalSectionTitle}>
              <PaymentsOutlinedIcon fontSize="small" />
              <span>1. Choose Payment Option</span>
            </h4>

            <div className={styles.approvalPaymentTypeTabs} role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={paymentType === "full"}
                className={styles.approvalPaymentTypeTab}
                data-active={paymentType === "full" ? "true" : "false"}
                onClick={() => setPaymentType("full")}
                disabled={isPending}
                data-test-id={`${testId}-type-full`}
              >
                <strong>Full Payment (100%)</strong>
                <span>Pay total pending balance {formatCurrency(effectivePending, currency, locale)}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={paymentType === "partial"}
                className={styles.approvalPaymentTypeTab}
                data-active={paymentType === "partial" ? "true" : "false"}
                onClick={() => setPaymentType("partial")}
                disabled={isPending || effectivePending <= 0}
                data-test-id={`${testId}-type-partial`}
              >
                <strong>Partial Payment</strong>
                <span>Specify percentage or installment amount</span>
              </button>
            </div>
          </div>

          {/* Partial payment controls */}
          {paymentType === "partial" && (
            <div className={styles.approvalPartialCard} data-test-id={`${testId}-partial-controls`}>
              <div className={styles.approvalPartialTypeToggle}>
                <label className={styles.approvalRadioLabel}>
                  <input
                    type="radio"
                    name={`partialType-${generatedId}`}
                    value="percentage"
                    checked={partialType === "percentage"}
                    onChange={() => setPartialType("percentage")}
                    disabled={isPending}
                  />
                  <PercentOutlinedIcon fontSize="small" />
                  <span>Percentage</span>
                </label>

                <label className={styles.approvalRadioLabel}>
                  <input
                    type="radio"
                    name={`partialType-${generatedId}`}
                    value="fixed"
                    checked={partialType === "fixed"}
                    onChange={() => setPartialType("fixed")}
                    disabled={isPending}
                  />
                  <AttachMoneyOutlinedIcon fontSize="small" />
                  <span>Fixed Amount</span>
                </label>
              </div>

              {partialType === "percentage" ? (
                <div className={styles.approvalFieldGroup}>
                  <label className={styles.approvalFieldLabel} htmlFor={percentageInputId}>
                    Percentage of pending balance (%)
                  </label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      id={percentageInputId}
                      type="number"
                      min="1"
                      max="100"
                      step="1"
                      className={styles.approvalInput}
                      value={partialPercentage}
                      onChange={(e) => setPartialPercentage(e.target.value)}
                      disabled={isPending}
                      data-test-id={`${testId}-percentage-input`}
                    />
                  </div>
                </div>
              ) : (
                <div className={styles.approvalFieldGroup}>
                  <label className={styles.approvalFieldLabel} htmlFor={fixedInputId}>
                    Fixed payment amount ({currency})
                  </label>
                  <input
                    id={fixedInputId}
                    type="number"
                    min="0.01"
                    max={effectivePending}
                    step="0.01"
                    className={styles.approvalInput}
                    value={partialFixedAmount}
                    onChange={(e) => setPartialFixedAmount(e.target.value)}
                    disabled={isPending}
                    data-test-id={`${testId}-fixed-input`}
                  />
                </div>
              )}

              {validationError && (
                <div style={{ color: "#dc2626", fontSize: "0.82rem", fontWeight: 600 }}>
                  {validationError}
                </div>
              )}

              <div className={styles.approvalCalculationSummary}>
                <div className={styles.approvalCalcItem}>
                  <span className={styles.approvalCalcLabel}>Paying Now</span>
                  <span className={styles.approvalCalcValue}>
                    {formatCurrency(paymentAmount, currency, locale)}
                  </span>
                </div>
                <div className={styles.approvalCalcItem}>
                  <span className={styles.approvalCalcLabel}>Remaining Balance</span>
                  <span className={styles.approvalCalcValue} style={{ color: remainingBalance > 0 ? "#b45309" : "#047857" }}>
                    {formatCurrency(remainingBalance, currency, locale)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Mode of Payment */}
          <div>
            <h4 className={styles.approvalSectionTitle}>
              <AccountBalanceOutlinedIcon fontSize="small" />
              <span>2. Select Payment Mode</span>
            </h4>

            <div className={styles.approvalModeGrid}>
              <button
                type="button"
                className={styles.approvalModeCard}
                data-active={paymentMode === "online" ? "true" : "false"}
                onClick={() => setPaymentMode("online")}
                disabled={isPending}
                data-test-id={`${testId}-mode-online`}
              >
                <div className={styles.approvalModeIcon}>
                  <CreditCardOutlinedIcon />
                </div>
                <div className={styles.approvalModeInfo}>
                  <strong>Online Gateway</strong>
                  <span>Google Pay, PayPal, or credit/debit card</span>
                </div>
              </button>

              <button
                type="button"
                className={styles.approvalModeCard}
                data-active={paymentMode === "cash" ? "true" : "false"}
                onClick={() => setPaymentMode("cash")}
                disabled={isPending}
                data-test-id={`${testId}-mode-cash`}
              >
                <div className={styles.approvalModeIcon}>
                  <PaymentsOutlinedIcon />
                </div>
                <div className={styles.approvalModeInfo}>
                  <strong>Cash / Wire / Cheque</strong>
                  <span>Record direct offline payment or bank transfer</span>
                </div>
              </button>
            </div>
          </div>

          {paymentMode === "online" && (
            <div className={styles.approvalOnlineForm}>
              <ExpressCheckout
                {...expressCheckout}
                paymentAndBilling={{
                  cardholderName,
                  onCardholderNameChange: setCardholderName,
                  cardNumber,
                  onCardNumberChange: setCardNumber,
                  expiry,
                  onExpiryChange: setExpiry,
                  cvv,
                  onCvvChange: setCvv,
                  saveCard,
                  onSaveCardChange: setSaveCard,
                  sameAsShipping,
                  onSameAsShippingChange: setSameAsShipping,
                  billingAddress,
                  onBillingAddressChange: setBillingAddress,
                  ...expressCheckout?.paymentAndBilling,
                }}
              />
            </div>
          )}

          {paymentMode === "cash" && (
            <div className={styles.approvalCashForm} data-test-id={`${testId}-cash-form`}>
              <div className={styles.approvalFieldGroup}>
                <label className={styles.approvalFieldLabel} htmlFor={paymentDateInputId}>
                  Payment Date Received *
                </label>
                <input
                  id={paymentDateInputId}
                  type="date"
                  className={styles.approvalInput}
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>

              <div className={styles.approvalFieldGroup}>
                <label className={styles.approvalFieldLabel} htmlFor={referenceInputId}>
                  Transaction / Reference ID (Optional)
                </label>
                <input
                  id={referenceInputId}
                  type="text"
                  placeholder="e.g. UPI ID, Bank Wire Ref, Cheque #"
                  className={styles.approvalInput}
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  disabled={isPending}
                />
              </div>

              <div className={styles.approvalFieldGroup}>
                <label className={styles.approvalFieldLabel} htmlFor={notesInputId}>
                  Internal Audit Notes (Optional)
                </label>
                <textarea
                  id={notesInputId}
                  rows={2}
                  placeholder="Add audit notes regarding approval or payment..."
                  className={styles.approvalInput}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={isPending}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {submitError && <p role="alert" className={styles.insuranceError} style={{ padding: "0 24px" }}>{submitError}</p>}
      <div className={styles.approvalFooter}>
        {paymentMode === "online" && (
          <div className={styles.approvalFooterExpressButtons}>
            <PaymentGatewayButtons
              configuration={gatewayConfiguration}
              amount={paymentAmount}
              currency={currency}
              showGooglePay={expressCheckout?.showGooglePay}
              showPaypal={expressCheckout?.showPaypal}
              showRazorpay={expressCheckout?.showRazorpay}
              requireSecrets={false}
              onPayPalSuccess={
                onExpressPayment && !isPending && !validationError && paymentAmount > 0
                  ? async (paypalCapture) => {
                      setExpressSubmittingState(true);
                      try {
                        await onExpressPayment("paypal", {
                          purchaseOrderId,
                          amount: paymentAmount,
                          remainingAmount: remainingBalance,
                          grandTotal: effectiveGrandTotal,
                          insuranceFee: currentInsuranceFee,
                          currency,
                          configuration: gatewayConfiguration,
                          paypalCapture,
                        });
                      } finally {
                        setExpressSubmittingState(false);
                      }
                    }
                  : undefined
              }
              onPay={
                onExpressPayment && !isPending && !validationError && paymentAmount > 0
                  ? async (provider, configuration) => {
                      setExpressSubmittingState(true);
                      try {
                        await onExpressPayment(provider, {
                          purchaseOrderId,
                          amount: paymentAmount,
                          remainingAmount: remainingBalance,
                          grandTotal: effectiveGrandTotal,
                          insuranceFee: currentInsuranceFee,
                          currency,
                          configuration,
                        });
                      } finally {
                        setExpressSubmittingState(false);
                      }
                    }
                  : undefined
              }
            />
          </div>
        )}

        <button
          type="button"
          className={styles.approvalSubmitBtn}
          onClick={() => void handleSubmit()}
          disabled={isPending || Boolean(validationError) || paymentAmount <= 0}
          data-test-id={`${testId}-submit-btn`}
        >
          <CheckCircleOutlineOutlinedIcon />
          <span>
            {isPending
              ? "Completing Payment..."
              : `Complete Payment ${formatCurrency(paymentAmount, currency, locale)}`}
          </span>
        </button>
      </div>
    </section>
  );
}

export default CompletePaymentCard;
