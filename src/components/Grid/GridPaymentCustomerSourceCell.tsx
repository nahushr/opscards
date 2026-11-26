import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { AppAvatar } from "../Primitives";
import { GridDataCell } from "./GridCells";
import styles from "../../styles/grid.module.scss";

export interface GridBillingAddressData {
  streetAddress?: string | null;
  streetAddress2?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
}

export interface GridPaymentCustomerSourceData {
  // Payment source
  entityType?: string | null;
  entityId?: string | number | null;
  invoiceId?: string | null;
  description?: string | null;
  orderNumber?: string | null;

  // Customer identity
  customerName?: string | null;
  customerFirstName?: string | null;
  customerLastName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | number | null;
  customerPhoneCountryCode?: string | null;
  customerAvatarUrl?: string | null;

  // Billing address
  billingAddress?: GridBillingAddressData | string | null;
  billingStreet?: string | null;
  billingCity?: string | null;
  billingState?: string | null;
  billingPostalCode?: string | null;
  billingCountry?: string | null;
}

export interface GridPaymentCustomerSourceCellLabels {
  heading?: string;
  purchaseOrderFallback?: string;
  storefrontOrderFallback?: string;
  invoicePrefix?: string;
  emptyCustomer?: string;
  emptyAddress?: string;
}

export interface GridPaymentCustomerSourceCellProps {
  data?: GridPaymentCustomerSourceData | null;
  value?: unknown;
  row?: unknown;
  labels?: GridPaymentCustomerSourceCellLabels;
  showAvatar?: boolean;
  avatarSize?: number;
  className?: string;
  testId?: string;
  card?: boolean;
  withCard?: boolean;
  asCard?: boolean;
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;

const textOf = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  return "";
};

const AVATAR_PALETTES = [
  { bg: "#e8f5f1", color: "#087d70", border: "#a7f3d0" }, // OpsCards Emerald
  { bg: "#e0f2fe", color: "#0369a1", border: "#bae6fd" }, // Sky
  { bg: "#ede9fe", color: "#6d28d9", border: "#ddd6fe" }, // Violet
  { bg: "#ffedd5", color: "#c2410c", border: "#fed7aa" }, // Orange
  { bg: "#fce7f3", color: "#be185d", border: "#fbcfe8" }, // Pink
  { bg: "#dcfce7", color: "#15803d", border: "#bbf7d0" }, // Green
  { bg: "#e0e7ff", color: "#4338ca", border: "#c7d2fe" }, // Indigo
  { bg: "#fef3c7", color: "#b45309", border: "#fde68a" }, // Amber
  { bg: "#ccfbf1", color: "#0f766e", border: "#99f6e4" }, // Teal
  { bg: "#f1f5f9", color: "#334155", border: "#cbd5e1" }, // Slate
];

const getAvatarPalette = (text?: string) => {
  if (!text) return AVATAR_PALETTES[0];
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
};

const initials = (name?: string): string => {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

/**
 * GridPaymentCustomerSourceCell
 * Consolidates Payment Source / Inbound Entity, Customer Contact with Avatar,
 * and Billing Address into a single unified grid cell or standalone card component.
 */
export function GridPaymentCustomerSourceCell({
  data,
  value,
  row,
  labels: _labels = {},
  showAvatar = true,
  avatarSize = 24,
  className,
  testId = "grid-payment-customer-source-cell",
  card,
  withCard,
  asCard,
}: Readonly<GridPaymentCustomerSourceCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const record = (data ?? asRecord(value) ?? asRecord(row)) as
    | (GridPaymentCustomerSourceData & Record<string, unknown>)
    | undefined;

  // 1. Source Details
  const entityType = textOf(record?.entityType).toUpperCase();
  const entityId = textOf(record?.entityId);
  const orderNumber = textOf(record?.orderNumber);
  const invoiceId = textOf(record?.invoiceId);
  const description = textOf(record?.description);

  const isStorefront = entityType === "STOREFRONT_ORDER";
  const isPurchaseOrder = entityType === "PURCHASE_ORDER";

  const sourceTitle =
    orderNumber ||
    (isStorefront
      ? entityId
        ? `Storefront Order #${entityId}`
        : "Storefront Order"
      : isPurchaseOrder
      ? entityId
        ? `Purchase Order #PO-${entityId}`
        : "Purchase Order"
      : entityType
      ? entityId
        ? `${entityType.replaceAll("_", " ")} #${entityId}`
        : entityType.replaceAll("_", " ")
      : entityId
      ? `Order #${entityId}`
      : "Payment Source");

  // 2. Customer Details
  const customerName =
    textOf(record?.customerName) ||
    [textOf(record?.customerFirstName), textOf(record?.customerLastName)].filter(Boolean).join(" ") ||
    "Customer";
  const customerEmail = textOf(record?.customerEmail);
  const customerPhone = textOf(record?.customerPhone);
  const customerPhoneCountryCode =
    textOf(record?.customerPhoneCountryCode) ||
    textOf(record?.phoneCountryCode) ||
    textOf(record?.countryCode);
  const customerAvatarUrl = textOf(record?.customerAvatarUrl);

  // 3. Billing Address Details
  const rawAddr = record?.billingAddress ?? record?.address;
  const addrRecord = asRecord(rawAddr);

  const street =
    textOf(addrRecord?.streetAddress) ||
    textOf(addrRecord?.street) ||
    textOf(addrRecord?.addressLine1) ||
    textOf(record?.billingStreet) ||
    (typeof rawAddr === "string" ? rawAddr : "");

  const street2 = textOf(addrRecord?.streetAddress2) || textOf(addrRecord?.addressLine2);
  const fullStreet = [street, street2].filter(Boolean).join(", ");

  const city = textOf(addrRecord?.city) || textOf(record?.billingCity);
  const state = textOf(addrRecord?.state) || textOf(record?.billingState);
  const postalCode =
    textOf(addrRecord?.postalCode) ||
    textOf(addrRecord?.zipCode) ||
    textOf(addrRecord?.zip) ||
    textOf(record?.billingPostalCode);
  const country = textOf(addrRecord?.country) || textOf(record?.billingCountry) || "United States";

  const localityParts = [city, state].filter(Boolean).join(", ");
  const cityStateZip = [localityParts, postalCode].filter(Boolean).join(" ");
  const fullLocation = [cityStateZip, country].filter(Boolean).join(" · ");

  const palette = getAvatarPalette(customerName || customerEmail);

  return (
    <div
      className={`${styles.gridPaymentCustomerSourceCell} ${
        isCard ? styles.gridPaymentCustomerSourceCard : ""
      } ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {/* 1. Payment Source Box */}
      <div className={styles.gridPaymentSourceBox}>
        <div className={styles.gridPaymentSourceHeader}>
          <span className={styles.gridPaymentSourceIcon} aria-hidden="true">
            {isStorefront ? (
              <StorefrontOutlinedIcon />
            ) : isPurchaseOrder ? (
              <DescriptionOutlinedIcon />
            ) : (
              <ReceiptLongOutlinedIcon />
            )}
          </span>
          <div className={styles.gridPaymentSourceIdentity}>
            <span className={styles.gridPaymentSourceTitle} title={sourceTitle}>
              {sourceTitle}
            </span>
            {invoiceId && (
              <span className={styles.gridPaymentInvoiceBadge} title={`Invoice: ${invoiceId}`}>
                {invoiceId}
              </span>
            )}
          </div>
        </div>
        {description && (
          <p className={styles.gridPaymentSourceDescription} title={description}>
            {description}
          </p>
        )}
      </div>

      {/* 2. Customer Contact Details */}
      <div className={styles.gridPaymentCustomerBox}>
        {showAvatar && (
          <AppAvatar
            src={customerAvatarUrl || undefined}
            alt={customerName}
            className={styles.gridPaymentCustomerAvatar}
            aria-hidden="true"
            sx={{
              width: avatarSize,
              height: avatarSize,
              minWidth: avatarSize,
              fontSize: avatarSize <= 22 ? "0.68rem" : "0.75rem",
              fontWeight: 700,
              bgcolor: customerAvatarUrl ? undefined : palette.bg,
              color: customerAvatarUrl ? undefined : palette.color,
              border: `1px solid ${palette.border}`,
              flexShrink: 0,
            }}
          >
            {initials(customerName) || (
              <PersonOutlineOutlinedIcon sx={{ fontSize: avatarSize - 8 }} aria-hidden="true" />
            )}
          </AppAvatar>
        )}
        <div className={styles.gridPaymentCustomerInfo}>
          <span className={styles.gridPaymentCustomerName} title={customerName}>
            {customerName}
          </span>
          <div className={styles.gridPaymentCustomerContacts}>
            {customerEmail && (
              <GridDataCell
                type="email"
                value={customerEmail}
                wrap
                className={`${styles.gridPaymentContactLink} ${styles.gridPaymentContactEmail}`}
                title={customerEmail}
                testId={`${testId}-email`}
              />
            )}
            {customerPhone && (
              <GridDataCell
                type="phone"
                value={customerPhone}
                countryCode={customerPhoneCountryCode || undefined}
                showFlag
                wrap
                className={`${styles.gridPaymentContactLink} ${styles.gridPaymentContactPhone}`}
                title={customerPhone}
                testId={`${testId}-phone`}
              />
            )}
          </div>
        </div>
      </div>

      {/* 3. Billing Address */}
      {(fullStreet || fullLocation) && (
        <div className={styles.gridPaymentAddressBox}>
          <span className={styles.gridPaymentAddressIcon} aria-hidden="true">
            <PlaceOutlinedIcon />
          </span>
          <div className={styles.gridPaymentAddressContent}>
            {fullStreet && <span className={styles.gridPaymentAddressStreet}>{fullStreet}</span>}
            {fullLocation && (
              <span className={styles.gridPaymentAddressLocality}>{fullLocation}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default GridPaymentCustomerSourceCell;
