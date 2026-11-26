import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { GridChip } from "./GridChip";
import { OpsText } from "../Primitives/typography";
import { AppAvatar } from "../Primitives";
import styles from "../../styles/grid.module.scss";

export interface GridOrderCustomerData {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | number | null;
  avatarUrl?: string | null;
  profilePicture?: string | null;
  imageUrl?: string | null;
}

export interface GridOrderStorefrontData {
  name?: string | null;
  storefrontName?: string | null;
  clientName?: string | null;
  brand?: string | null;
  website?: string | null;
  storefrontWebsite?: string | null;
  channel?: string | null;
  template?: string | null;
  webTemplateName?: string | null;
  webTemplateId?: string | number | null;
}

export interface GridOrderCellData {
  // Order specifics
  orderNumber?: string | number | null;
  storefrontOrderId?: string | number | null;
  orderId?: string | number | null;
  id?: string | number | null;
  status?: string | null;
  orderStatus?: string | null;
  orderDate?: string | Date | null;
  createdAt?: string | Date | null;
  lineCount?: number | null;
  itemCount?: number | null;
  lines?: readonly unknown[] | null;
  orderLines?: readonly unknown[] | null;
  products?: readonly unknown[] | null;

  // Storefront & channel
  storefrontName?: string | null;
  clientName?: string | null;
  brand?: string | null;
  storefrontWebsite?: string | null;
  website?: string | null;
  channel?: string | null;
  template?: string | null;
  webTemplateName?: string | null;
  webTemplateId?: string | number | null;
  storefront?: GridOrderStorefrontData | null;

  // Customer details
  customerName?: string | null;
  customerFirstName?: string | null;
  customerLastName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | number | null;
  customerAvatarUrl?: string | null;
  customer?: GridOrderCustomerData | null;
  customerDetails?: GridOrderCustomerData | null;
}

export interface GridOrderCellLabels {
  heading?: string;
  orderTemplate?: string;
  missingOrder?: string;
  itemsTemplate?: string;
  channelFallback?: string;
  storefrontFallback?: string;
  emptyText?: string;
  locale?: string;
  timeZone?: string;
}

export interface GridOrderCellProps {
  data?: GridOrderCellData | null;
  value?: unknown;
  row?: unknown;
  labels?: GridOrderCellLabels;
  /**
   * Whether to display status and line items count chips in the order header.
   * Default: false (clean order identifier presentation).
   */
  showChips?: boolean;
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
    ? value as Record<string, unknown>
    : undefined;

const textOf = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
  return "";
};

const numberOf = (value: unknown): number | undefined => {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const formatDate = (
  value: unknown,
  locale = "en-US",
  timeZone?: string,
): string => {
  const text = textOf(value);
  if (!text) return "";

  const isDateValue = value instanceof Date || /^\d{4}-\d{2}-\d{2}(?:T|$)/.test(text);
  if (!isDateValue) return text;

  const date = value instanceof Date ? value : new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
};

export const getOrderStatusColor = (status: string): string => {
  const s = status.toUpperCase().replace(/[\s_-]+/g, "");
  if (["PAID", "COMPLETED", "DELIVERED", "APPROVED"].includes(s)) return "#15803d";
  if (["PROCESSING", "INTRANSIT", "SHIPPED"].includes(s)) return "#0284c7";
  if (["FULFILLED"].includes(s)) return "#087d70";
  if (["PENDINGPAYMENT", "PENDING", "ONHOLD"].includes(s)) return "#b45309";
  if (["CANCELLED", "FAILED", "PAYMENTFAILED", "REJECTED"].includes(s)) return "#be123c";
  return "#64748b";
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
 * Standardized order summary cell merging order identification, status,
 * storefront & digital channel, and rich customer contact identity with avatar.
 */
export function GridOrderCell({
  data,
  value,
  row,
  labels = {},
  showChips = false,
  showAvatar = true,
  avatarSize = 24,
  className,
  testId = "grid-order-cell",
  card,
  withCard,
  asCard,
}: Readonly<GridOrderCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const record = data ?? asRecord(value) ?? asRecord(row) as GridOrderCellData | undefined;

  // Order Details
  const orderNumber =
    textOf(record?.orderNumber) ||
    textOf(record?.storefrontOrderId) ||
    (record?.orderId ? `ORD-2026-${record.orderId}` : record?.id ? `ORD-${record.id}` : "");

  const status = textOf(record?.orderStatus) || textOf(record?.status) || "PAID";
  const rawDate = record?.orderDate ?? record?.createdAt;
  const orderDateFormatted = formatDate(rawDate, labels.locale, labels.timeZone);

  const rawLineCount =
    numberOf(record?.lineCount) ??
    numberOf(record?.itemCount) ??
    (Array.isArray(record?.lines)
      ? record.lines.length
      : Array.isArray(record?.orderLines)
      ? record.orderLines.length
      : Array.isArray(record?.products)
      ? record.products.length
      : undefined);

  // Storefront & Channel
  const sfRecord = asRecord(record?.storefront);
  const storefrontName =
    textOf(record?.storefrontName) ||
    textOf(record?.clientName) ||
    textOf(record?.brand) ||
    textOf(record?.webTemplateName) ||
    textOf(sfRecord?.name) ||
    textOf(sfRecord?.storefrontName) ||
    textOf(sfRecord?.clientName) ||
    labels.storefrontFallback ||
    "Storefront";

  const rawWebsite =
    textOf(record?.storefrontWebsite) ||
    textOf(record?.website) ||
    textOf(sfRecord?.website) ||
    textOf(sfRecord?.storefrontWebsite) ||
    (record?.clientName
      ? `https://${String(record.clientName).toLowerCase().replace(/[^a-z0-9]/g, "")}.example.com`
      : "");

  const websiteHref = rawWebsite.startsWith("http") ? rawWebsite : rawWebsite ? `https://${rawWebsite}` : "";
  const cleanWebsite = rawWebsite.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const channel =
    textOf(record?.channel) ||
    textOf(record?.template) ||
    textOf(sfRecord?.channel) ||
    (record?.webTemplateId ? `Storefront #${record.webTemplateId}` : labels.channelFallback || "");

  // Customer Details
  const custRecord = asRecord(record?.customer) ?? asRecord(record?.customerDetails);
  const combinedName = [record?.customerFirstName, record?.customerLastName].filter(Boolean).join(" ");
  const customerName =
    textOf(record?.customerName) ||
    combinedName ||
    textOf(custRecord?.name) ||
    [textOf(custRecord?.firstName), textOf(custRecord?.lastName)].filter(Boolean).join(" ") ||
    "Customer";

  const customerEmail =
    textOf(record?.customerEmail) ||
    textOf(custRecord?.email) ||
    "";

  const customerPhone =
    textOf(record?.customerPhone) ||
    textOf(custRecord?.phone) ||
    "";

  const customerAvatarUrl =
    textOf(record?.customerAvatarUrl) ||
    textOf(custRecord?.avatarUrl) ||
    textOf(custRecord?.profilePicture) ||
    textOf(custRecord?.imageUrl) ||
    "";

  if (!orderNumber && !storefrontName && !customerName && !customerEmail) {
    return isCard ? (
      <div className={`${styles.gridOrderCell} ${styles.gridOrderCellCard} ${className ?? ""}`.trim()} data-test-id={testId}>
        {labels.emptyText && <OpsText kind="secondary" component="span">{labels.emptyText}</OpsText>}
      </div>
    ) : (
      <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{labels.emptyText ?? ""}</OpsText>
    );
  }

  const palette = getAvatarPalette(customerName || customerEmail);

  return (
    <div
      className={`${styles.gridOrderCell} ${isCard ? styles.gridOrderCellCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {/* 1. Order Header: Icon, Order Number, Status Chip, Items Count */}
      <div className={styles.gridOrderHeader}>
        <span className={styles.gridOrderIcon} aria-hidden="true">
          <ShoppingBagOutlinedIcon />
        </span>
        <div className={styles.gridOrderIdentity}>
          {labels.heading && (
            <OpsText kind="overline" component="span" className={styles.gridOrderEyebrow}>
              {labels.heading}
            </OpsText>
          )}
          <OpsText kind="subheader" component="span" className={styles.gridOrderNumber}>
            {orderNumber || labels.missingOrder || "Order"}
          </OpsText>
        </div>
        {showChips && (
          <div className={styles.gridOrderBadges}>
            {status && (
              <GridChip
                label={status}
                color={getOrderStatusColor(status)}
                size="small"
                title={status}
              />
            )}
            {rawLineCount !== undefined && (
              <GridChip
                label={`${rawLineCount} ${rawLineCount === 1 ? "item" : "items"}`}
                variant="soft"
                size="small"
                leadingIcon={<ShoppingCartOutlinedIcon sx={{ fontSize: "0.85rem" }} />}
              />
            )}
          </div>
        )}
      </div>

      {/* 2. Storefront & Channel Row */}
      <div className={styles.gridOrderStorefront}>
        <div className={styles.gridOrderStorefrontMeta}>
          <StorefrontOutlinedIcon aria-hidden="true" />
          <span className={styles.gridOrderStorefrontName} title={storefrontName}>
            {storefrontName}
          </span>
          {channel && (
            <span className={styles.gridOrderChannelBadge}>
              {channel}
            </span>
          )}
        </div>
        {cleanWebsite && (
          <div className={styles.gridOrderWebsiteWrap}>
            <LanguageOutlinedIcon aria-hidden="true" />
            <a
              href={websiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.gridOrderWebsiteLink}
              onClick={(e) => e.stopPropagation()}
            >
              <span>{cleanWebsite}</span>
              <OpenInNewOutlinedIcon aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      {/* 3. Customer Details Row: Avatar + Name + Contact */}
      <div className={styles.gridOrderCustomer}>
        {showAvatar && (
          <AppAvatar
            src={customerAvatarUrl || undefined}
            alt={customerName}
            className={styles.gridOrderCustomerAvatar}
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
            {initials(customerName) || <PersonOutlineOutlinedIcon sx={{ fontSize: avatarSize - 8 }} aria-hidden="true" />}
          </AppAvatar>
        )}
        <div className={styles.gridOrderCustomerContent}>
          <div className={styles.gridOrderCustomerHeader}>
            <span className={styles.gridOrderCustomerName} title={customerName}>
              {customerName}
            </span>
            {orderDateFormatted && (
              <span className={styles.gridOrderDateBadge}>
                <CalendarMonthOutlinedIcon aria-hidden="true" />
                <span>{orderDateFormatted}</span>
              </span>
            )}
          </div>
          <div className={styles.gridOrderCustomerContacts}>
            {customerEmail && (
              <a
                href={`mailto:${customerEmail}`}
                className={styles.gridOrderContactLink}
                onClick={(e) => e.stopPropagation()}
              >
                <EmailOutlinedIcon aria-hidden="true" />
                <span>{customerEmail}</span>
              </a>
            )}
            {customerPhone && (
              <a
                href={`tel:${customerPhone.replace(/[^+\d]/g, "")}`}
                className={styles.gridOrderContactLink}
                onClick={(e) => e.stopPropagation()}
              >
                <LocalPhoneOutlinedIcon aria-hidden="true" />
                <span>{customerPhone}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GridOrderCell;
