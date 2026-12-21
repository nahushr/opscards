import React, { useEffect, useMemo, useState } from "react";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import {
  TextFieldInput,
  SelectInput,
} from "@simplishelf/polyform";
import { OrderSummaryCard, type AppliedPromoSummary, type OrderSummaryLine } from "../OrderAndShipments/OrderSummaryCard";
import { FulfillmentShipmentCard } from "../OrderAndShipments/FulfillmentShipmentCard";
import type { ShippingCarrierConfiguration } from "../OrderAndShipments/ShippingCarrierSetup";
import type { FulfillmentCourier, FulfillmentShipment } from "../OrderAndShipments/utils/FulfillmentTypes";
import type { InsuranceService } from "../../thirdPartyIntegrations/insuranceService";
import { PaymentGatewayButtons, type PayPalCaptureDetails } from "./PaymentGatewayButtons";
import { PaymentCompletedCard, type PaymentCompletedReceipt } from "./PaymentCompletedCard";
import { StorefrontPaymentAndBilling, type BillingAddressInfo, type StorefrontPaymentAndBillingProps } from "./StorefrontPaymentAndBilling";
import { ExpressCheckout, type ExpressCheckoutProps } from "./ExpressCheckout";
import { usePaymentGatewayConfiguration, type ExpressCheckoutConfiguration, type ExpressPaymentProvider } from "./utils/paymentGatewayConfiguration";
import { usePromoCode, type PromoApplyHandler, type PromoCodeOption } from "./utils/usePromoCode";
import type { StorefrontSavedPaymentMethodCardData } from "../OrderAndShipments/StorefrontSavedPaymentMethodCard";
import styles from "../../styles/payments.module.scss";

export interface CheckoutCartItem {
  id: string | number;
  title: string;
  brand?: string;
  variant?: string;
  quantity: number;
  price: number;
  originalPrice?: number;
  imageUrl?: string;
}

export interface CheckoutShippingMethod {
  id: string;
  name: string;
  carrier: string;
  estimate: string;
  price: number;
  isDefault?: boolean;
}

export interface CheckoutPackageItem {
  id: string | number;
  name: string;
  variant?: string;
  quantity: number;
  imageUrl?: string;
}

export interface CheckoutPackage {
  id: string;
  code: string;
  name: string;
  dimensions: string;
  boxType: string;
  items: CheckoutPackageItem[];
}

export interface CheckoutShipmentGroup {
  id: string;
  title: string;
  origin: string;
  packages: CheckoutPackage[];
}

export interface CheckoutAddress {
  firstName: string;
  lastName: string;
  streetAddress: string;
  streetAddress2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface CheckoutCustomerInfo {
  email: string;
  phone: string;
}

export interface CheckoutPaymentDetails {
  method: "card" | "paypal" | "googlepay" | "applepay" | "klarna" | "razorpay";
  cardNumber?: string;
  cardholderName?: string;
  expiry?: string;
  cvv?: string;
  saveCard?: boolean;
  savedPaymentMethodId?: string | number;
}

export interface StorefrontCheckoutPageProps {
  items?: readonly CheckoutCartItem[];
  currency?: string;
  shippingMethods?: readonly CheckoutShippingMethod[];
  shipments?: readonly FulfillmentShipment[];
  onGetCarriers?: (
    shipment: FulfillmentShipment,
    configuration?: ShippingCarrierConfiguration,
  ) => Promise<readonly FulfillmentCourier[]>;
  autoFetchCarriers?: boolean;
  insuranceService?: InsuranceService;
  insuranceFee?: number;
  initialInsuranceOptIn?: boolean;
  taxRate?: number;
  initialShippingAddress?: Partial<CheckoutAddress>;
  initialCustomer?: Partial<CheckoutCustomerInfo>;
  onPlaceOrder?: (payload: {
    customer: CheckoutCustomerInfo;
    shippingAddress: CheckoutAddress;
    billingAddress: BillingAddressInfo;
    shippingMethod: CheckoutShippingMethod;
    payment: CheckoutPaymentDetails;
    promo?: AppliedPromoSummary | null;
    grandTotal: number;
  }) => void | Promise<void>;
  /** Promo code support */
  showPromoInput?: boolean;
  onApplyPromo?: PromoApplyHandler;
  availablePromos?: readonly PromoCodeOption[];
  suggestedPromoCodes?: Array<{ code: string; label?: string }>;
  appliedPromo?: AppliedPromoSummary | null;
  onPromoChange?: (promo: AppliedPromoSummary | null) => void;
  onBackToCart?: () => void;
  onExpressPay?: (provider: "applepay" | "googlepay" | "paypal" | "klarna" | "razorpay") => void;
  onExpressPayment?: (
    provider: ExpressPaymentProvider,
    payment: { purchaseOrderId: number; amount: number; remainingAmount: number; grandTotal: number; insuranceFee: number; currency: string; configuration: ExpressCheckoutConfiguration; paypalCapture?: PayPalCaptureDetails },
  ) => void | Promise<unknown>;
  expressCheckout?: ExpressCheckoutProps;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
}

const DEFAULT_SHIPPING_METHODS: readonly CheckoutShippingMethod[] = [
  {
    id: "standard",
    name: "Standard Ground Delivery",
    carrier: "FedEx Ground / USPS",
    estimate: "3–5 business days",
    price: 12.0,
    isDefault: true,
  },
  {
    id: "express",
    name: "Express 2-Day Air",
    carrier: "UPS 2nd Day Air",
    estimate: "2 business days",
    price: 24.0,
  },
  {
    id: "overnight",
    name: "Priority Overnight",
    carrier: "FedEx Priority Overnight",
    estimate: "Next business morning",
    price: 45.0,
  },
];

const DEFAULT_CART_ITEMS: readonly CheckoutCartItem[] = [
  {
    id: 1,
    title: "Merino Wool Thermal Base Layer",
    brand: "Smartwool",
    variant: "Large · Heather Grey",
    quantity: 2,
    price: 65.0,
    originalPrice: 85.0,
    imageUrl: "/products/quilted-jacket.jpg",
  },
  {
    id: 2,
    title: "Summit Series Hardshell Technical Jacket",
    brand: "The North Face",
    variant: "Medium · Black",
    quantity: 1,
    price: 175.0,
    originalPrice: 220.0,
    imageUrl: "/products/field-jacket.svg",
  },
];

const DEFAULT_SHIPMENT_GROUPS: readonly CheckoutShipmentGroup[] = [
  {
    id: "shipment-1",
    title: "Shipment 1 · Fulfillment Center Direct",
    origin: "Austin Distribution Center #01",
    packages: [
      {
        id: "pkg-1",
        code: "PKG-01",
        name: "Standard Shipping Carton 1",
        dimensions: "60 × 40 × 35 cm · Max 2 kg",
        boxType: "Double-walled Corrugated Box",
        items: [
          {
            id: 1,
            name: "Merino Wool Thermal Base Layer",
            variant: "Large · Heather Grey",
            quantity: 2,
            imageUrl: "/products/quilted-jacket.jpg",
          },
        ],
      },
      {
        id: "pkg-2",
        code: "PKG-02",
        name: "Apparel Garment Box 2",
        dimensions: "45 × 30 × 20 cm · Max 3 kg",
        boxType: "Reinforced Garment Carton",
        items: [
          {
            id: 2,
            name: "Summit Series Hardshell Technical Jacket",
            variant: "Medium · Black",
            quantity: 1,
            imageUrl: "/products/field-jacket.svg",
          },
        ],
      },
    ],
  },
];

const COUNTRY_OPTIONS = [
  { value: "United States", label: "United States" },
  { value: "Canada", label: "Canada" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Australia", label: "Australia" },
];

/**
 * Complete Storefront Checkout Page component providing:
 * - Official Express branded buttons (Apple Pay, Google Pay, PayPal, Klarna, Razorpay) powered by Polyform
 * - Polyform powered customer contact & delivery destination inputs
 * - Detailed Shipping Method hierarchy showing which Shipment contains which Package and which Package contains which Product & Quantity
 * - Dedicated StorefrontPaymentAndBilling component with interactive credit card visualizer & Polyform inputs
 * - StorefrontOrderSummary card with customizable "Place Order" CTA button
 */
export function StorefrontCheckoutPage({
  items = DEFAULT_CART_ITEMS,
  currency = "USD",
  shippingMethods = DEFAULT_SHIPPING_METHODS,
  shipments,
  onGetCarriers,
  autoFetchCarriers = false,
  insuranceService,
  insuranceFee = 14.5,
  initialInsuranceOptIn = true,
  taxRate = 0.0825,
  initialShippingAddress,
  initialCustomer,
  onPlaceOrder,
  showPromoInput = true,
  onApplyPromo,
  availablePromos,
  suggestedPromoCodes,
  appliedPromo: controlledPromo,
  onPromoChange,
  onExpressPay,
  onExpressPayment,
  expressCheckout,
  className,
  style,
  testId = "storefront-checkout-page",
}: Readonly<StorefrontCheckoutPageProps>): JSX.Element {
  const [gatewayConfiguration] = usePaymentGatewayConfiguration(expressCheckout);
  const initialSaved = expressCheckout?.selectedSavedPaymentMethodId === null ? undefined : expressCheckout?.savedPaymentMethods?.find(method => String(method.savedPaymentMethodId ?? method.id ?? `${method.cardBrand ?? "card"}-${method.last4}`) === String(expressCheckout?.selectedSavedPaymentMethodId ?? expressCheckout?.defaultSavedPaymentMethodId))
    ?? expressCheckout?.savedPaymentMethods?.find(method => method.isDefault)
    ?? expressCheckout?.savedPaymentMethods?.[0];
  const [selectedSavedCard, setSelectedSavedCard] = useState<StorefrontSavedPaymentMethodCardData | null>(() => initialSaved ? { ...initialSaved, cardNumber: undefined } : null);
  // Contact State
  const [email, setEmail] = useState(initialCustomer?.email ?? "alex.vance@example.com");
  const [phone, setPhone] = useState(initialCustomer?.phone ?? "+1 (512) 555-0194");

  // Shipping Address State
  const [shippingAddress, setShippingAddress] = useState<CheckoutAddress>({
    firstName: initialShippingAddress?.firstName ?? "Alex",
    lastName: initialShippingAddress?.lastName ?? "Vance",
    streetAddress: initialShippingAddress?.streetAddress ?? "400 Congress Avenue",
    streetAddress2: initialShippingAddress?.streetAddress2 ?? "Suite 1400",
    city: initialShippingAddress?.city ?? "Austin",
    state: initialShippingAddress?.state ?? "TX",
    postalCode: initialShippingAddress?.postalCode ?? "78701",
    country: initialShippingAddress?.country ?? "United States",
    phone: initialShippingAddress?.phone ?? "+1 (512) 555-0194",
  });

  // Selected Delivery Method
  const [selectedMethodId, setSelectedMethodId] = useState<string>(
    shippingMethods.find((m) => m.isDefault)?.id ?? shippingMethods[0]?.id ?? "standard"
  );
  const [selectedCouriers, setSelectedCouriers] = useState<Array<FulfillmentCourier | undefined>>(() =>
    (shipments ?? []).map((shipment) => shipment.availableCouriers[0])
  );
  const [insuranceOptIn, setInsuranceOptIn] = useState<boolean>(initialInsuranceOptIn);
  const [quotedInsuranceFee, setQuotedInsuranceFee] = useState<number>(insuranceFee);

  // Billing Address State
  const [sameAsShipping, setSameAsShipping] = useState<boolean>(true);
  const [billingAddress, setBillingAddress] = useState<BillingAddressInfo>({
    firstName: "Alex",
    lastName: "Vance",
    streetAddress: "400 Congress Avenue",
    streetAddress2: "Suite 1400",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  });

  // Card Payment State
  const [cardholderName, setCardholderName] = useState("Alex Vance");
  const [cardNumber, setCardNumber] = useState("4111 1111 1111 1111");
  const [expiry, setExpiry] = useState("10/28");
  const [cvv, setCvv] = useState("382");
  const [saveCard, setSaveCard] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState<PaymentCompletedReceipt | null>(null);
  const controlledId = expressCheckout?.selectedSavedPaymentMethodId;
  const requestedId = controlledId === undefined ? selectedSavedCard?.savedPaymentMethodId ?? selectedSavedCard?.id ?? (selectedSavedCard ? `${selectedSavedCard.cardBrand ?? "card"}-${selectedSavedCard.last4}` : null) : controlledId;
  const activeSavedCard = expressCheckout?.visible === false || requestedId == null ? null : expressCheckout?.savedPaymentMethods?.find(method => String(method.savedPaymentMethodId ?? method.id ?? `${method.cardBrand ?? "card"}-${method.last4}`) === String(requestedId)) ?? null;
  const paymentAndBilling: StorefrontPaymentAndBillingProps = { cardNumber, onCardNumberChange: setCardNumber, cardholderName, onCardholderNameChange: setCardholderName, expiry, onExpiryChange: setExpiry, cvv, onCvvChange: setCvv, saveCard, onSaveCardChange: setSaveCard, sameAsShipping, onSameAsShippingChange: setSameAsShipping, billingAddress, onBillingAddressChange: setBillingAddress };

  // Selected Shipping Method Object
  const selectedShipping = useMemo(
    () => shippingMethods.find((m) => m.id === selectedMethodId) ?? shippingMethods[0],
    [shippingMethods, selectedMethodId]
  );

  // Financial Calculations
  const productsSubtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [items]
  );

  const totalSavings = useMemo(
    () =>
      items.reduce((acc, item) => {
        if (item.originalPrice && item.originalPrice > item.price) {
          return acc + (item.originalPrice - item.price) * item.quantity;
        }
        return acc;
      }, 0),
    [items]
  );

  const shippingCost = useMemo(() => {
    if (shipments && shipments.length > 0) {
      return shipments.reduce((sum, shipment, index) => {
        const courier = selectedCouriers[index] ?? shipment.availableCouriers[0];
        return sum + (courier?.rate ?? 0);
      }, 0);
    }
    return selectedShipping?.price ?? 0;
  }, [shipments, selectedCouriers, selectedShipping]);

  const packagingCost = useMemo(() => {
    if (!shipments || shipments.length === 0) return 0;
    return shipments.reduce((sum, shipment) => {
      const boxesTotal = shipment.packagesUsed.reduce(
        (pkgSum, pkg) => pkgSum + (pkg.totalCost ?? (pkg.packageInfo.pricePerUnit ?? 0) * pkg.quantityUsed),
        0,
      );
      return sum + (boxesTotal > 0 ? boxesTotal : shipment.packagingCost ?? 0);
    }, 0);
  }, [shipments]);
  useEffect(() => {
    if (!insuranceService?.quoteInsurance) {
      setQuotedInsuranceFee(insuranceFee);
      return;
    }
    let active = true;
    const quotePromise =
      shipments && shipments.length > 0
        ? Promise.all(
            shipments.map((shipment, index) => {
              const itemsValue = shipment.products.reduce(
                (sum, line) => sum + (line.variant?.price ?? 0) * line.allocatedQuantity,
                0,
              );
              const boxesTotal = shipment.packagesUsed.reduce(
                (pkgSum, pkg) => pkgSum + (pkg.totalCost ?? (pkg.packageInfo.pricePerUnit ?? 0) * pkg.quantityUsed),
                0,
              );
              const pkgCost = boxesTotal > 0 ? boxesTotal : shipment.packagingCost ?? 0;
              const courierRate = selectedCouriers[index]?.rate ?? shipment.availableCouriers[0]?.rate ?? 0;
              const shipmentTotal = Math.max(1, itemsValue + pkgCost + courierRate);
              return insuranceService.quoteInsurance(10291 + index, {
                grandTotal: shipmentTotal,
                pendingAmount: shipmentTotal,
                insuranceFee: 0,
                currency,
              });
            }),
          ).then((quotes) => quotes.reduce((sum, q) => sum + (Number.isFinite(q.insuranceFee) ? q.insuranceFee : 0), 0))
        : (() => {
            const orderTotalBeforeInsurance = productsSubtotal + shippingCost;
            return insuranceService
              .quoteInsurance(10291, {
                grandTotal: orderTotalBeforeInsurance,
                pendingAmount: orderTotalBeforeInsurance,
                insuranceFee: 0,
                currency,
              })
              .then((q) => q.insuranceFee);
          })();

    void quotePromise
      .then((totalFee) => {
        if (active && Number.isFinite(totalFee)) {
          setQuotedInsuranceFee(Math.round(totalFee * 100) / 100);
        }
      })
      .catch(() => {
        if (active) setQuotedInsuranceFee(insuranceFee);
      });
    return () => {
      active = false;
    };
  }, [insuranceService, insuranceFee, currency, productsSubtotal, shippingCost, shipments, selectedCouriers]);

  const {
    appliedPromo,
    promoDiscount,
    promoInputProps,
  } = usePromoCode({
    orderSubtotal: productsSubtotal,
    currency,
    appliedPromo: controlledPromo,
    onPromoChange,
    onApplyPromo,
    availablePromos,
    suggestedPromoCodes,
    disabled: isSubmitting,
    testId: "checkout-promo",
  });

  const insuranceCost = insuranceOptIn ? quotedInsuranceFee : 0;
  const discountedProductsSubtotal = useMemo(() => Math.max(0, productsSubtotal - promoDiscount), [productsSubtotal, promoDiscount]);
  const estimatedTax = useMemo(() => (discountedProductsSubtotal + packagingCost + shippingCost) * taxRate, [discountedProductsSubtotal, packagingCost, shippingCost, taxRate]);
  const grandTotal = useMemo(() => discountedProductsSubtotal + packagingCost + shippingCost + insuranceCost + estimatedTax, [discountedProductsSubtotal, packagingCost, shippingCost, insuranceCost, estimatedTax]);
  const combinedSavings = totalSavings + promoDiscount;

  const formatMoney = (val: number): string =>
    new Intl.NumberFormat("en-US", { style: "currency", currency }).format(val);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (onPlaceOrder) {
        await onPlaceOrder({
          customer: { email, phone },
          shippingAddress,
          billingAddress: activeSavedCard?.billingAddress ? {
            firstName: activeSavedCard.billingAddress.name?.split(" ")[0] ?? "",
            lastName: activeSavedCard.billingAddress.name?.split(" ").slice(1).join(" ") ?? "",
            streetAddress: activeSavedCard.billingAddress.line1 ?? "",
            streetAddress2: activeSavedCard.billingAddress.line2 ?? "",
            city: activeSavedCard.billingAddress.city ?? "",
            state: activeSavedCard.billingAddress.region ?? "",
            postalCode: activeSavedCard.billingAddress.postalCode ?? "",
            country: activeSavedCard.billingAddress.country ?? "",
          } : sameAsShipping
            ? {
                firstName: shippingAddress.firstName,
                lastName: shippingAddress.lastName,
                streetAddress: shippingAddress.streetAddress,
                streetAddress2: shippingAddress.streetAddress2,
                city: shippingAddress.city,
                state: shippingAddress.state,
                postalCode: shippingAddress.postalCode,
                country: shippingAddress.country,
              }
            : billingAddress,
          shippingMethod: selectedShipping,
          promo: appliedPromo,
          payment: activeSavedCard ? {
            method: "card",
            savedPaymentMethodId: activeSavedCard.savedPaymentMethodId ?? activeSavedCard.id,
          } : { method: "card", cardNumber, cardholderName, expiry, cvv, saveCard },
          grandTotal,
        });
      }
      setCompletedReceipt({
        paymentId: `PAY-${Date.now()}`,
        transactionId: `TXN-${Date.now()}`,
        provider: activeSavedCard ? `${activeSavedCard.cardBrand ?? "Card"} •••• ${activeSavedCard.last4}` : "Credit / Debit Card",
        methodLabel: activeSavedCard ? `${activeSavedCard.cardBrand ?? "Card"} ending in ${activeSavedCard.last4}` : "Card",
        amount: grandTotal,
        currency,
        status: "CAPTURED",
        processedAt: new Date().toISOString(),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (completedReceipt) {
    return (
      <div className={`${styles.checkoutRoot} ${className ?? ""}`.trim()} style={style} data-testid={testId}>
        <div className={styles.checkoutContainer} style={{ maxWidth: 640, margin: "0 auto", padding: "24px 0" }}>
          <PaymentCompletedCard
            receipt={completedReceipt}
            referenceLabel="Order"
            referenceValue="ORD-2026-10291"
            title="Order Placed"
            subtitle={`Thank you, ${shippingAddress.firstName}. Confirmation sent to ${email}.`}
            showDoneButton={false}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.checkoutRoot} ${className ?? ""}`.trim()} style={style} data-testid={testId} data-test-id={testId}>
      <div className={styles.checkoutContainer}>
        <form onSubmit={(e) => void handleSubmit(e)} className={styles.checkoutLayout}>
          {/* Main Checkout Columns */}
          <div className={styles.formColumn}>
            {expressCheckout?.visible === false ? <div className={styles.card}><StorefrontPaymentAndBilling {...paymentAndBilling} showCard={false} /></div> : <ExpressCheckout
              {...expressCheckout}
              showRazorpay={false}
              selectedSavedPaymentMethodId={activeSavedCard ? activeSavedCard.savedPaymentMethodId ?? activeSavedCard.id ?? `${activeSavedCard.cardBrand ?? "card"}-${activeSavedCard.last4}` : null}
              onPaymentMethodChange={(method) => { if (controlledId === undefined) setSelectedSavedCard(method); expressCheckout?.onPaymentMethodChange?.(method); }}
              paymentAndBilling={paymentAndBilling}
            />}

            {/* Shipping Destination Address Card using Polyform Inputs */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>
                  <PlaceOutlinedIcon /> Shipping Address
                </h3>
                <p className={styles.cardSubtitle}>Where should we deliver your order?</p>
              </div>

              {/* Customer Contact Information using Polyform Inputs */}
              <div className={styles.inputGrid} style={{ marginBottom: 16 }}>
                <div className={styles.inputRow}>
                  <TextFieldInput
                    label="Email address"
                    required
                    fullWidth
                    variant="outlined"
                    size="small"
                    type="email"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                  <TextFieldInput
                    label="Phone number"
                    required
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={phone}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div className={styles.inputGrid}>
                <div className={styles.inputRow}>
                  <TextFieldInput
                    label="First name"
                    required
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={shippingAddress.firstName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setShippingAddress({ ...shippingAddress, firstName: e.target.value })
                    }
                  />
                  <TextFieldInput
                    label="Last name"
                    required
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={shippingAddress.lastName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setShippingAddress({ ...shippingAddress, lastName: e.target.value })
                    }
                  />
                </div>

                <TextFieldInput
                  label="Street address"
                  required
                  fullWidth
                  variant="outlined"
                  size="small"
                  value={shippingAddress.streetAddress}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setShippingAddress({ ...shippingAddress, streetAddress: e.target.value })
                  }
                  placeholder="1234 Main Street"
                />

                <TextFieldInput
                  label="Apartment, suite, unit (optional)"
                  fullWidth
                  variant="outlined"
                  size="small"
                  value={shippingAddress.streetAddress2 ?? ""}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setShippingAddress({ ...shippingAddress, streetAddress2: e.target.value })
                  }
                  placeholder="Apt 4B or Suite 200"
                />

                <div className={styles.inputRow}>
                  <TextFieldInput
                    label="City"
                    required
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={shippingAddress.city}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setShippingAddress({ ...shippingAddress, city: e.target.value })
                    }
                  />
                  <TextFieldInput
                    label="State / Province"
                    required
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={shippingAddress.state}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setShippingAddress({ ...shippingAddress, state: e.target.value })
                    }
                  />
                  <TextFieldInput
                    label="Postal Code / ZIP"
                    required
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={shippingAddress.postalCode}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setShippingAddress({ ...shippingAddress, postalCode: e.target.value })
                    }
                  />
                </div>

                <SelectInput
                  label="Country"
                  required
                  fullWidth
                  variant="outlined"
                  size="small"
                  options={COUNTRY_OPTIONS}
                  value={shippingAddress.country}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setShippingAddress({ ...shippingAddress, country: e.target.value })
                  }
                />
              </div>
            </div>

            {/* Shipment Carrier Delivery Method with Package & Product Hierarchy */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>
                  <LocalShippingOutlinedIcon /> Shipping Method
                </h3>
                <p className={styles.cardSubtitle}>
                  Select your carrier delivery speed and view shipment package contents
                </p>
              </div>

              {shipments && shipments.length > 0 ? (
                <FulfillmentShipmentCard
                  shipments={shipments}
                  selectedCouriers={selectedCouriers}
                  onSelectCourier={(courier, shipmentIndex) => {
                    setSelectedCouriers((prev) => {
                      const next = [...prev];
                      next[shipmentIndex] = courier;
                      return next;
                    });
                  }}
                  onGetCarriers={onGetCarriers}
                  autoFetchCarriers={autoFetchCarriers}
                  currency={currency}
                  defaultExpanded={false}
                />
              ) : (
                <div className={styles.shipmentSection}>
                {DEFAULT_SHIPMENT_GROUPS.map((shipment) => (
                  <div key={shipment.id} className={styles.shipmentCard}>
                    {/* Shipment Group Header */}
                    <div className={styles.shipmentHeader}>
                      <div className={styles.shipmentBadge}>
                        <LocalShippingOutlinedIcon fontSize="inherit" style={{ color: "#087d70" }} />
                        <span>{shipment.title}</span>
                      </div>
                      <span className={styles.shipmentOrigin}>{shipment.origin}</span>
                    </div>

                    <div className={styles.shipmentBody}>
                      {/* Carrier Speed Selector */}
                      <div className={styles.carrierList}>
                        {shippingMethods.map((method) => {
                          const isSelected = selectedMethodId === method.id;
                          return (
                            <div
                              key={method.id}
                              className={`${styles.carrierCard} ${isSelected ? styles.carrierCardSelected : ""}`}
                              onClick={() => setSelectedMethodId(method.id)}
                            >
                              <div className={styles.carrierLeft}>
                                <div className={`${styles.radio} ${isSelected ? styles.radioActive : ""}`} />
                                <div>
                                  <div className={styles.carrierTitle}>{method.name}</div>
                                  <div className={styles.carrierEstimate}>
                                    {method.carrier} · {method.estimate}
                                  </div>
                                </div>
                              </div>
                              <div className={styles.carrierPrice}>{formatMoney(method.price)}</div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Package Breakdown Hierarchy: Shipment -> Package -> Product & Quantity */}
                      <div className={styles.packagesContainer}>
                        <div className={styles.packagesHeaderTitle}>
                          <Inventory2OutlinedIcon fontSize="small" style={{ color: "#087d70" }} />
                          <span>Package Contents & Product Allocations</span>
                        </div>

                        {shipment.packages.map((pkg) => (
                          <div key={pkg.id} className={styles.packageCard}>
                            <div className={styles.packageTop}>
                              <div className={styles.packageMeta}>
                                <span className={styles.packageCodeBadge}>{pkg.code}</span>
                                <span style={{ fontWeight: 700, fontSize: 13, color: "#1e293b" }}>
                                  {pkg.name}
                                </span>
                              </div>
                              <span className={styles.packageSpecs}>{pkg.dimensions}</span>
                            </div>

                            <div className={styles.packageProductsList}>
                              {pkg.items.map((prod) => (
                                <div key={prod.id} className={styles.packageProductRow}>
                                  <div className={styles.productRowLeft}>
                                    <div className={styles.productMiniThumb}>
                                      <img src={prod.imageUrl ?? "/products/quilted-jacket.jpg"} alt={prod.name} />
                                    </div>
                                    <div className={styles.productMiniInfo}>
                                      <span className={styles.productMiniName}>{prod.name}</span>
                                      {prod.variant && (
                                        <span className={styles.productMiniVariant}>{prod.variant}</span>
                                      )}
                                    </div>
                                  </div>
                                  <div className={styles.productQtyBadge}>Qty: {prod.quantity}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                </div>
              )}
            </div>

            {/* Shipping Protection & Insurance Opt-In */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>
                  <VerifiedUserOutlinedIcon /> Shipping Protection &amp; Insurance
                </h3>
                <p className={styles.cardSubtitle}>
                  Protect your shipments against loss, theft, or transit damage
                </p>
              </div>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "12px 14px",
                  borderRadius: 10,
                  border: insuranceOptIn ? "1px solid #087d70" : "1px solid #dce7df",
                  background: insuranceOptIn ? "#f4fbf7" : "#fff",
                  cursor: "pointer",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <input
                    type="checkbox"
                    checked={insuranceOptIn}
                    onChange={(e) => setInsuranceOptIn(e.target.checked)}
                    style={{ width: 18, height: 18, accentColor: "#087d70", cursor: "pointer" }}
                  />
                  <span>
                    <strong style={{ display: "block", fontSize: 14, color: "#192b31" }}>
                      Add parcel insurance coverage
                    </strong>
                    <span style={{ fontSize: 12, color: "#5f746b" }}>
                      Full replacement or refund for damaged or lost shipments
                    </span>
                  </span>
                </span>
                <strong style={{ fontSize: 14, color: "#087d70", whiteSpace: "nowrap" }}>
                  +{formatMoney(quotedInsuranceFee)}
                </strong>
              </label>
            </div>

          </div>

          {/* Right Column: OrderSummaryCard with Place Order button */}
          <div className={styles.summaryColumn}>
            <OrderSummaryCard
              title="Order summary"
              description="Subtotals, shipping, taxes, and payment"
              itemCount={items.reduce((sum, item) => sum + item.quantity, 0)}
              lines={[
                {
                  id: "products-subtotal",
                  label: "Products",
                  value: formatMoney(productsSubtotal + totalSavings),
                  icon: <ShoppingCartOutlinedIcon fontSize="small" aria-hidden="true" />,
                },
                ...(totalSavings > 0
                  ? [{
                      id: "discount",
                      label: "Discounts",
                      value: `−${formatMoney(totalSavings)}`,
                      icon: <SellOutlinedIcon fontSize="small" aria-hidden="true" />,
                      tone: "discount" as const,
                    }]
                  : []),
                ...(appliedPromo && promoDiscount > 0
                  ? [{
                      id: "promo-discount",
                      label: `Promo (${appliedPromo.code})`,
                      detail: appliedPromo.discountLabel,
                      value: `−${formatMoney(promoDiscount)}`,
                      icon: <LocalOfferOutlinedIcon fontSize="small" aria-hidden="true" />,
                      tone: "discount" as const,
                    }]
                  : []),
                {
                  id: "packaging",
                  label: "Packaging",
                  value: shipments && shipments.length > 0 ? formatMoney(packagingCost) : "Included",
                  icon: <Inventory2OutlinedIcon fontSize="small" aria-hidden="true" />,
                },
                {
                  id: "shipping",
                  label: "Shipping",
                  value: formatMoney(shippingCost),
                  icon: <LocalShippingOutlinedIcon fontSize="small" aria-hidden="true" />,
                },
                {
                  id: "insurance",
                  label: "Insurance",
                  value: formatMoney(insuranceCost),
                  icon: <VerifiedUserOutlinedIcon fontSize="small" aria-hidden="true" />,
                },
                {
                  id: "sales-tax",
                  label: "Estimated tax",
                  value: formatMoney(estimatedTax),
                  icon: <ReceiptLongOutlinedIcon fontSize="small" aria-hidden="true" />,
                },
              ] satisfies OrderSummaryLine[]}
              totalLabel="Grand total"
              total={formatMoney(grandTotal)}
              savings={combinedSavings > 0 ? formatMoney(combinedSavings) : undefined}
              promoInput={showPromoInput ? promoInputProps : undefined}
              action={
                <div style={{ display: "grid", gap: 10, width: "100%" }}>
                  <PaymentGatewayButtons
                    configuration={gatewayConfiguration}
                    amount={grandTotal}
                    currency={currency}
                    requireSecrets={false}
                    onPayPalSuccess={
                      onExpressPayment && !isSubmitting && grandTotal > 0
                        ? async (paypalCapture) => {
                            setIsSubmitting(true);
                            try {
                              const res = await onExpressPayment("paypal", {
                                purchaseOrderId: 10291,
                                amount: grandTotal,
                                remainingAmount: grandTotal,
                                grandTotal,
                                insuranceFee: insuranceCost,
                                currency,
                                configuration: gatewayConfiguration,
                                paypalCapture,
                              }) as Partial<PaymentCompletedReceipt> | undefined;
                              setCompletedReceipt({
                                paymentId: res?.paymentId ?? paypalCapture.captureId ?? `PAY-${Date.now()}`,
                                transactionId: res?.transactionId ?? paypalCapture.captureId ?? `TXN-${Date.now()}`,
                                gatewayOrderId: res?.gatewayOrderId ?? paypalCapture.orderId,
                                provider: res?.provider ?? "PayPal",
                                methodLabel: res?.methodLabel ?? (paypalCapture.payerEmail ? `PayPal (${paypalCapture.payerEmail})` : "PayPal"),
                                amount: res?.amount ?? grandTotal,
                                currency: res?.currency ?? currency,
                                status: res?.status ?? paypalCapture.status ?? "CAPTURED",
                                processedAt: res?.processedAt ?? new Date().toISOString(),
                              });
                            } finally {
                              setIsSubmitting(false);
                            }
                          }
                        : undefined
                    }
                    onPay={
                      (onExpressPayment || expressCheckout?.onPay || onExpressPay) && !isSubmitting && grandTotal > 0
                        ? async (provider, configuration) => {
                            setIsSubmitting(true);
                            try {
                              let res: Partial<PaymentCompletedReceipt> | undefined;
                              if (onExpressPayment) {
                                res = (await onExpressPayment(provider, {
                                  purchaseOrderId: 10291,
                                  amount: grandTotal,
                                  remainingAmount: grandTotal,
                                  grandTotal,
                                  insuranceFee: insuranceCost,
                                  currency,
                                  configuration,
                                })) as Partial<PaymentCompletedReceipt> | undefined;
                              } else {
                                await (expressCheckout?.onPay ?? onExpressPay)?.(provider, configuration);
                              }
                              setCompletedReceipt({
                                paymentId: res?.paymentId ?? `PAY-${Date.now()}`,
                                transactionId: res?.transactionId ?? `TXN-${Date.now()}`,
                                gatewayOrderId: res?.gatewayOrderId,
                                provider: res?.provider ?? (provider === "googlepay" ? "Google Pay" : "PayPal"),
                                methodLabel: res?.methodLabel ?? (provider === "googlepay" ? "Google Pay" : "PayPal"),
                                amount: res?.amount ?? grandTotal,
                                currency: res?.currency ?? currency,
                                status: res?.status ?? "CAPTURED",
                                processedAt: res?.processedAt ?? new Date().toISOString(),
                              });
                            } finally {
                              setIsSubmitting(false);
                            }
                          }
                        : undefined
                    }
                    showGooglePay={expressCheckout?.showGooglePay}
                    showPaypal={expressCheckout?.showPaypal}
                    showRazorpay={false}
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`ops-storefront-order-summary__checkout-button ${styles.placeOrderBtn}`}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span>{isSubmitting ? "Processing payment..." : "Place order"}</span>
                      <ArrowForwardOutlinedIcon fontSize="small" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              }
              testId={`${testId}-summary`}
            />
          </div>
        </form>
      </div>
    </div>
  );
}

export { StorefrontCheckoutPage as CheckoutPage };
