import React, { useMemo, useState } from "react";
import ArrowForwardOutlinedIcon from "@mui/icons-material/ArrowForwardOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import {
  TextFieldInput,
  SelectInput,
} from "@simplishelf/polyform";
import { StorefrontOrderSummary, type StorefrontOrderSummaryLabels } from "../OrderAndShipments/StorefrontOrderSummary";
import { StorefrontPaymentAndBilling, type BillingAddressInfo, type StorefrontPaymentAndBillingProps } from "./StorefrontPaymentAndBilling";
import { ExpressCheckout, type ExpressCheckoutProps } from "./ExpressCheckout";
import { PaymentGatewaySetup, usePaymentGatewayConfiguration } from "./PaymentGatewaySetup";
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
  taxRate?: number;
  initialShippingAddress?: Partial<CheckoutAddress>;
  initialCustomer?: Partial<CheckoutCustomerInfo>;
  onPlaceOrder?: (payload: {
    customer: CheckoutCustomerInfo;
    shippingAddress: CheckoutAddress;
    billingAddress: BillingAddressInfo;
    shippingMethod: CheckoutShippingMethod;
    payment: CheckoutPaymentDetails;
    grandTotal: number;
  }) => void | Promise<void>;
  onBackToCart?: () => void;
  onExpressPay?: (provider: "applepay" | "googlepay" | "paypal" | "klarna" | "razorpay") => void;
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

const SUMMARY_LABELS: StorefrontOrderSummaryLabels = {
  eyebrow: "Your order",
  title: "Order summary",
  products: "Products",
  discounts: "Discounts",
  packaging: "Packaging",
  shipping: "Shipping",
  insurance: "Insurance",
  salesTax: "Sales tax",
  total: "Order total",
};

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
  taxRate = 0.0825,
  initialShippingAddress,
  initialCustomer,
  onPlaceOrder,
  onExpressPay,
  expressCheckout,
  className,
  style,
  testId = "storefront-checkout-page",
}: Readonly<StorefrontCheckoutPageProps>): JSX.Element {
  const [gatewayConfiguration, setGatewayConfiguration] = usePaymentGatewayConfiguration(expressCheckout);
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
  const [orderComplete, setOrderComplete] = useState(false);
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

  const shippingCost = selectedShipping?.price ?? 0;
  const estimatedTax = useMemo(() => (productsSubtotal + shippingCost) * taxRate, [productsSubtotal, shippingCost, taxRate]);
  const grandTotal = useMemo(() => productsSubtotal + shippingCost + estimatedTax, [productsSubtotal, shippingCost, estimatedTax]);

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
          payment: activeSavedCard ? {
            method: "card",
            savedPaymentMethodId: activeSavedCard.savedPaymentMethodId ?? activeSavedCard.id,
          } : { method: "card", cardNumber, cardholderName, expiry, cvv, saveCard },
          grandTotal,
        });
      }
      setOrderComplete(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderComplete) {
    return (
      <div className={`${styles.checkoutRoot} ${className ?? ""}`.trim()}>
        <div className={styles.checkoutContainer} style={{ textAlign: "center", padding: "60px 20px" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              backgroundColor: "#e8f5ec",
              color: "#087d70",
              margin: "0 auto 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckOutlinedIcon style={{ fontSize: 36 }} />
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", margin: "0 0 10px 0" }}>
            Order Placed Successfully!
          </h2>
          <p style={{ fontSize: 15, color: "#64748b", maxWidth: 480, margin: "0 auto 24px" }}>
            Thank you, {shippingAddress.firstName}. We have sent an email confirmation with your order tracking link to{" "}
            <strong>{email}</strong>.
          </p>
          <button
            type="button"
            className={styles.backLink}
            onClick={() => setOrderComplete(false)}
            style={{ fontSize: 15 }}
          >
            ← Return to checkout preview
          </button>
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
            {expressCheckout?.showConfiguration &&
              <PaymentGatewaySetup configuration={gatewayConfiguration} onChange={setGatewayConfiguration} showGooglePay={expressCheckout.showGooglePay} showPaypal={expressCheckout.showPaypal} showRazorpay={expressCheckout.showRazorpay} />
            }
            {expressCheckout?.visible === false ? <div className={styles.card}><StorefrontPaymentAndBilling {...paymentAndBilling} showCard={false} /></div> : <ExpressCheckout
              {...expressCheckout}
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
            </div>

          </div>

          {/* Right Column: StorefrontOrderSummary Card with Place Order button */}
          <div className={styles.summaryColumn}>
            <StorefrontOrderSummary
              labels={SUMMARY_LABELS}
              products={formatMoney(productsSubtotal + totalSavings)}
              discounts={totalSavings > 0 ? `−${formatMoney(totalSavings)}` : formatMoney(0)}
              packaging="Included"
              shipping={formatMoney(shippingCost)}
              insurance={formatMoney(0)}
              salesTax={formatMoney(estimatedTax)}
              total={formatMoney(grandTotal)}
              gatewayButtons={{ configuration: gatewayConfiguration, onPay: expressCheckout?.onPay ?? onExpressPay, showGooglePay: expressCheckout?.showGooglePay, showPaypal: expressCheckout?.showPaypal, showRazorpay: expressCheckout?.showRazorpay, requireSecrets: expressCheckout?.showConfiguration }}
              footerContent={
                <button type="submit" disabled={isSubmitting || Boolean(activeSavedCard && activeSavedCard.savedPaymentMethodId == null && activeSavedCard.id == null)} className={`ops-storefront-order-summary__checkout-button ${styles.placeOrderBtn}`}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span>{isSubmitting ? "Processing payment..." : "Place order"}</span>
                    <ArrowForwardOutlinedIcon fontSize="small" aria-hidden="true" />
                  </span>
                </button>
              }
            />
          </div>
        </form>
      </div>
    </div>
  );
}

export { StorefrontCheckoutPage as CheckoutPage };
