import {
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import AttachMoneyOutlinedIcon from "@mui/icons-material/AttachMoneyOutlined";
import { OpsModal, OpsModalContent, OpsModalActions, type OpsModalCloseReason } from "./OpsModal";
import { ExpressCheckout, type ExpressCheckoutProps, type ExpressPaymentProvider, type ExpressCheckoutConfiguration } from "../Payments/ExpressCheckout";
import { PaymentGatewayButtons, usePaymentGatewayConfiguration, type PayPalCaptureDetails } from "../Payments/PaymentGatewaySetup";
import { type BillingAddressInfo } from "../Payments/StorefrontPaymentAndBilling";
import styles from "../../styles/dialogs.module.scss";

export type PurchaseOrderPaymentType = "full" | "partial";
export type PurchaseOrderPaymentMode = "online" | "cash";
export type PurchaseOrderPartialAmountType = "percentage" | "fixed";

export interface PurchaseOrderApprovalSubmitData {
  purchaseOrderId: number;
  purchaseOrderNumber: string;
  vendorNumber?: string;
  paymentType: PurchaseOrderPaymentType;
  paymentMode: PurchaseOrderPaymentMode;
  amount: number;
  remainingAmount: number;
  percentage?: number;
  paymentDate?: string;
  referenceId?: string;
  notes?: string;
  customerName?: string;
  customerEmail?: string;
}

export interface PurchaseOrderPaymentReceipt {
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

export interface PurchaseOrderApprovalModalProps {
  /** Visibility state */
  open: boolean;
  /** Cancel / dismiss callback */
  onClose: () => void;
  /** Target Purchase Order ID */
  purchaseOrderId: number;
  /** Display purchase order number (e.g. PO-1002) */
  purchaseOrderNumber?: string;
  /** Vendor display string or number */
  vendorNumber?: string;
  /** Total order value */
  grandTotal: number;
  /** Remaining balance due */
  pendingAmount: number;
  /** Order currency (default USD) */
  currency?: string;
  /** Customer identity */
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  /** Locale for currency formatting (default en-US) */
  locale?: string;
  /** Loading/processing flag */
  loading?: boolean;
  /** Callback invoked on approval and payment confirmation */
  onApproveAndPay: (data: PurchaseOrderApprovalSubmitData) => void | Promise<void>;
  expressCheckout?: ExpressCheckoutProps;
  onExpressPayment?: (
    provider: ExpressPaymentProvider,
    payment: { purchaseOrderId: number; amount: number; currency: string; configuration: ExpressCheckoutConfiguration; paypalCapture?: PayPalCaptureDetails },
  ) => void | PurchaseOrderPaymentReceipt | Promise<void | PurchaseOrderPaymentReceipt>;
  closeButtonLabel?: string;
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
 * Enterprise Purchase Order Approval & Payment Modal.
 * Reuses OpsCards components with options for Full vs. Partial payments,
 * Online Gateway vs. Cash/Bank modes, and dynamic balance calculations.
 */
export function PurchaseOrderApprovalModal({
  open,
  onClose,
  purchaseOrderId,
  purchaseOrderNumber,
  vendorNumber,
  grandTotal,
  pendingAmount,
  currency = "USD",
  customerName,
  customerEmail,
  customerPhone: _customerPhone,
  locale = "en-US",
  loading = false,
  onApproveAndPay,
  expressCheckout,
  onExpressPayment,
  closeButtonLabel = "Close approval dialog",
  className = "",
  style,
  testId = "purchase-order-approval-modal",
}: Readonly<PurchaseOrderApprovalModalProps>): JSX.Element {
  const descriptionId = useId();
  const [gatewayConfiguration] = usePaymentGatewayConfiguration(expressCheckout);
  const poNumber = purchaseOrderNumber || `PO-${purchaseOrderId}`;

  // Tabs: Full Payment vs. Partial Payment
  const [paymentType, setPaymentType] = useState<PurchaseOrderPaymentType>("full");

  // Partial mode: percentage vs fixed
  const [partialType, setPartialType] = useState<PurchaseOrderPartialAmountType>("percentage");
  const [partialPercentage, setPartialPercentage] = useState<string>("50");
  const [partialFixedAmount, setPartialFixedAmount] = useState<string>(
    pendingAmount > 0 ? (pendingAmount / 2).toFixed(2) : "0",
  );

  // Payment mode: online gateway vs cash/bank
  const [paymentMode, setPaymentMode] = useState<PurchaseOrderPaymentMode>("online");
  const [cardholderName, setCardholderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [saveCard, setSaveCard] = useState(false);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState<BillingAddressInfo>({ firstName: "", lastName: "", streetAddress: "", city: "", state: "", postalCode: "", country: "United States" });

  // Cash / Bank Transfer form fields
  const [paymentDate, setPaymentDate] = useState<string>(getTodayDateString());
  const [referenceId, setReferenceId] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [expressSubmitting, setExpressSubmitting] = useState<boolean>(false);

  const isPending = loading || submitting || expressSubmitting;
  const effectivePending = Math.max(0, pendingAmount);

  // Compute payment amount and remaining balance dynamically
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
      const calcAmount = Math.round((effectivePending * pct) / 100 * 100) / 100;
      return {
        paymentAmount: calcAmount,
        remainingBalance: Math.max(0, Math.round((effectivePending - calcAmount) * 100) / 100),
        validationError: null,
      };
    }

    // Fixed amount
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

    setSubmitting(true);
    try {
      await onApproveAndPay({
        purchaseOrderId,
        purchaseOrderNumber: poNumber,
        vendorNumber,
        paymentType,
        paymentMode,
        amount: paymentAmount,
        remainingAmount: remainingBalance,
        percentage: paymentType === "partial" && partialType === "percentage" ? parseFloat(partialPercentage) : undefined,
        paymentDate: paymentMode === "cash" ? paymentDate : undefined,
        referenceId: paymentMode === "cash" ? referenceId.trim() : undefined,
        notes: notes.trim() || undefined,
        customerName,
        customerEmail,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleModalClose = (_event: {}, _reason: OpsModalCloseReason) => {
    if (!isPending) {
      onClose();
    }
  };

  const modalSubtitle = customerName
    ? `Vendor: ${vendorNumber || "—"} · Client: ${customerName}`
    : vendorNumber
    ? `Vendor: ${vendorNumber}`
    : undefined;

  return (
    <OpsModal
      open={open}
      onClose={handleModalClose}
      role="dialog"
      title={`Complete Payment · ${poNumber}`}
      subtitle={modalSubtitle}
      closeButtonLabel={closeButtonLabel}
      aria-describedby={descriptionId}
      maxWidth="md"
      fullWidth
      dataTestId={testId}
      className={className}
      style={style}
    >
      <OpsModalContent className={styles.approvalModalContent}>
        <div className={styles.approvalContentSections}>
          {/* Amounts summary card */}
          <div className={styles.approvalOrderCard} data-test-id={`${testId}-order-summary`}>
            <div className={styles.approvalOrderAmounts} style={{ borderTop: "none", paddingTop: 0 }}>
              <div className={styles.approvalAmountItem}>
                <span className={styles.approvalAmountLabel}>Grand Total</span>
                <span className={styles.approvalAmountValue}>
                  {formatCurrency(grandTotal, currency, locale)}
                </span>
              </div>
              <div className={styles.approvalAmountItem}>
                <span className={styles.approvalAmountLabel}>Pending Balance</span>
                <span className={styles.approvalAmountValue} data-pending="true">
                  {formatCurrency(effectivePending, currency, locale)}
                </span>
              </div>
            </div>
          </div>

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
                    name="partialType"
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
                    name="partialType"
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
                  <label className={styles.approvalFieldLabel} htmlFor="approval-percentage-input">
                    Percentage of pending balance (%)
                  </label>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <input
                      id="approval-percentage-input"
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
                  <label className={styles.approvalFieldLabel} htmlFor="approval-fixed-input">
                    Fixed payment amount ({currency})
                  </label>
                  <input
                    id="approval-fixed-input"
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

              {/* Live calculation breakdown */}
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
                  <span>Google Pay, PayPal, Razorpay, or credit/debit card</span>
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
                  <AccountBalanceOutlinedIcon />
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

          {/* Offline details when cash / bank is chosen */}
          {paymentMode === "cash" && (
            <div className={styles.approvalCashForm} data-test-id={`${testId}-cash-form`}>
              <div className={styles.approvalFieldGroup}>
                <label className={styles.approvalFieldLabel} htmlFor="approval-payment-date">
                  Payment Date Received *
                </label>
                <input
                  id="approval-payment-date"
                  type="date"
                  className={styles.approvalInput}
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  disabled={isPending}
                  required
                />
              </div>

              <div className={styles.approvalFieldGroup}>
                <label className={styles.approvalFieldLabel} htmlFor="approval-reference-id">
                  Transaction / Reference ID (Optional)
                </label>
                <input
                  id="approval-reference-id"
                  type="text"
                  placeholder="e.g. UPI ID, Bank Wire Ref, Cheque #"
                  className={styles.approvalInput}
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  disabled={isPending}
                />
              </div>

              <div className={styles.approvalFieldGroup}>
                <label className={styles.approvalFieldLabel} htmlFor="approval-internal-notes">
                  Internal Audit Notes (Optional)
                </label>
                <textarea
                  id="approval-internal-notes"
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
      </OpsModalContent>

      <OpsModalActions className={styles.approvalFooter}>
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
                      setExpressSubmitting(true);
                      try {
                        await onExpressPayment("paypal", {
                          purchaseOrderId,
                          amount: paymentAmount,
                          currency,
                          configuration: gatewayConfiguration,
                          paypalCapture,
                        });
                      } finally {
                        setExpressSubmitting(false);
                      }
                    }
                  : undefined
              }
              onPay={
                onExpressPayment && !isPending && !validationError && paymentAmount > 0
                  ? async (provider, configuration) => {
                      setExpressSubmitting(true);
                      try {
                        await onExpressPayment(provider, {
                          purchaseOrderId,
                          amount: paymentAmount,
                          currency,
                          configuration,
                        });
                      } finally {
                        setExpressSubmitting(false);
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
      </OpsModalActions>
    </OpsModal>
  );
}

export default PurchaseOrderApprovalModal;
