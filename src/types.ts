import type { CSSProperties, ReactNode } from "react";
export type { InventoryLocationCardData, ProductStockLocation } from "./models/fulfillmentCenters";
export type { PackageCardData, PackageLocationAddress } from "./models/package";

/** Shared optional behavior for every OpsCards component. */
export interface OpsCardProps<TData> {
  /** The record rendered by the card. */
  data: TData;
  /** Called when the card is clicked. Clickable cards also support Enter and Space. */
  onClick?: (data: TData) => void;
  /** Called once when a pointer enters the card. */
  onHover?: (data: TData) => void;
  /** Extra class for layout or app-specific selectors. */
  className?: string;
  /** Inline styles for sizing or positioning the card. */
  style?: CSSProperties;
  /** Hide the outer white background card frame. */
  disabledBgCard?: boolean;
}

export interface RegionFormat {
  /** BCP 47 locale used for numbers, currencies, and dates (for example `en-GB`). */
  locale?: string;
  /** IANA time zone used for dates (for example `Europe/London`). */
  timeZone?: string;
  /** Optional currency style. Use `code` to distinguish currencies that share a symbol. */
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
}

export interface ProductImage {
  src: string;
  alt?: string;
}

/** Selectable product option. Each variant can provide its own gallery image and price. */
export interface ProductCardVariantData extends RegionFormat {
  id?: string | number;
  label?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  packLabel?: string;
  pack?: number | string;
  sku?: string;
  imageUrl?: string;
  images?: ProductImage[];
  price?: number;
  compareAtPrice?: number;
  discountPercent?: number;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  specs?: Record<string, string | number>;
  available?: boolean;
  alreadyAdded?: boolean;
  unavailableLabel?: string;
  /** Units in stock for this exact color/size (SKU) combination. */
  itemsAvailable?: number | null;
  /** @deprecated Prefer itemsAvailable; retained for existing integrations. */
  availableQuantity?: number | null;
  testId?: string;
}

export interface ProductCardData extends RegionFormat {
  id?: string;
  title: string;
  brand?: string;
  category?: string;
  /** @deprecated Product condition is not shown as a merchandising chip. Use promoChip instead. */
  condition?: string;
  imageUrl?: string;
  images?: ProductImage[];
  description?: string;
  sku?: string;
  price?: number;
  compareAtPrice?: number;
  /** Discount percentage shown alongside the current and original prices. */
  discountPercent?: number;
  currency?: string;
  currencyCountryCode?: string;
  addActionLabel?: string;
  unavailableLabel?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  badge?: string;
  /** Optional promotion chip shown beside the discount, with caller-provided label and CSS color. */
  promoChip?: {
    label: string;
    color: string;
  };
  packGroupLabel?: string;
  specs?: Record<string, string | number>;
  variants?: ProductCardVariantData[];
  testId?: string;
}

export interface ClientCardMetric {
  label: string;
  value: string | number;
}

export interface ClientCardSocialLinks {
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  x?: string;
  youtube?: string;
}

/** Search-result metadata shown alongside a business in prospect-facing client cards. */
export interface ClientCardBusinessProfileData {
  subTitle?: string;
  categoryName?: string;
  price?: string;
  claimThisBusiness?: boolean;
  permanentlyClosed?: boolean;
  temporarilyClosed?: boolean;
  isAdvertisement?: boolean;
  rank?: string | number;
  domain?: string;
  businessProfileId?: string;
  kgmid?: string;
  fid?: string;
  searchPageUrl?: string;
  language?: string;
  additionalDetails?: Readonly<Record<string, unknown>>;
}

/** A client or organization record for account pickers and workspace dashboards. */
export interface ClientCardData extends RegionFormat {
  id?: string;
  name: string;
  clientCode?: string;
  description?: string;
  ownerDescription?: string;
  employees?: number | string;
  annualRevenue?: number | string;
  fax?: string;
  faxCountryCode?: string;
  website?: string;
  phone?: string;
  phoneCountryCode?: string;
  email?: string;
  industry?: string;
  /** Product or service categories rendered as individual chips. */
  categories?: string[];
  location?: string;
  logoUrl?: string;
  /** Accessible text for the company logo image. The image is decorative by default. */
  logoAlt?: string;
  socialLinks?: ClientCardSocialLinks;
  status?: string;
  plan?: string;
  accentColor?: string;
  metrics?: ClientCardMetric[];
  businessProfile?: ClientCardBusinessProfileData;
}

export interface EventAttendee {
  name: string;
  avatarUrl?: string;
}

export interface EventDetailsCardLabels {
  calendarStatusFallback: string;
  priorityTemplate: string;
  organizerRoleFallback: string;
  attendeesAriaTemplate: string;
  attendeeCountTemplate: string;
}

export interface EventDetailsCardData extends RegionFormat {
  labels: EventDetailsCardLabels;
  id?: string;
  title: string;
  startAt: string | Date;
  endAt?: string | Date;
  location?: string;
  organizer?: {
    name: string;
    role?: string;
    email?: string;
    phone?: string;
    phoneCountryCode?: string;
    avatarUrl?: string;
  };
  attendees?: EventAttendee[];
  attendeeCount?: number;
  priority?: "low" | "normal" | "high" | "urgent" | string;
  status?: string;
  description?: string;
}

export interface MetricCardData extends RegionFormat {
  id?: string;
  label: string;
  value: string | number;
  format?: "number" | "currency" | "percent" | "plain";
  currency?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  prefix?: string;
  suffix?: string;
  change?: number;
  /** Caller-supplied suffix shown after the change value (for example, a percent sign). */
  changeSuffix?: string;
  comparisonLabel?: string;
  detail?: string;
  icon?: ReactNode;
  iconName?: "revenue" | "orders" | "inventory" | "customers" | "trend";
  trend?: number[];
}

export interface SupportTicketCardData extends RegionFormat {
  id?: string;
  ticketNumber: string;
  summary: string;
  status: "open" | "in-progress" | "waiting" | "resolved" | string;
  priority?: "low" | "normal" | "high" | "urgent" | string;
  createdAt: string | Date;
  requester?: {
    name: string;
    email?: string;
    phone?: string;
    phoneCountryCode?: string;
    avatarUrl?: string;
  };
  assignee?: string;
  category?: string;
}
