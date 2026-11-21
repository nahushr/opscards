import type { CSSProperties, ReactNode } from "react";
import type { ProductStockLocation } from "./components/Product/ProductStockLocationList";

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
}

export interface ClientCardMetric {
  label: string;
  value: string | number;
}

/** A client or organization record for account pickers and workspace dashboards. */
export interface ClientCardData extends RegionFormat {
  id?: string;
  name: string;
  clientCode?: string;
  description?: string;
  industry?: string;
  location?: string;
  logoUrl?: string;
  status?: string;
  plan?: string;
  accentColor?: string;
  metrics?: ClientCardMetric[];
}

export interface InventoryLocationCardData extends RegionFormat {
  id?: string;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  country?: string;
  onHand: number;
  reorderPoint?: number | null;
  /** Explicit critical-stock threshold; critical status is not inferred by the card. */
  criticalStockLevel?: number | null;
  maxStockLevel?: number | null;
  /** @deprecated The card displays product stock in products. */
  unitLabel?: string;
  restockDate?: string;
  contactName?: string;
  contactPhone?: string;
  contactPhoneHref?: string;
  contactCountryCode?: string;
  contactEmail?: string;
  inventoryValue?: number;
  currency?: string;
  status?: string | null;

  /** Packaging unit on-hand count (e.g. shipping boxes, mailers, crates). */
  packageOnHand?: number;
  /** Minimum packaging stock threshold before triggering a restock. */
  packageReorderPoint?: number | null;
  /** Explicit critical packaging-stock threshold; critical status is not inferred by the card. */
  packageCriticalStockLevel?: number | null;
  /** Maximum packaging stock capacity at this location. */
  packageMaxStockLevel?: number | null;
  /** @deprecated The card displays packaging stock in packages. */
  packageUnitLabel?: string;
  /** Total asset value of packaging inventory physically in stock. */
  packageInventoryValue?: number;
  /** Alias for packageInventoryValue. */
  packageStockValue?: number;
  /** Timestamp when packaging was last restocked at this location; defaults to restockDate. */
  packageRestockDate?: string;

  /** Number of unique product lines / SKUs held at this location. */
  uniqueProductsCount?: number;
  /** Alias for uniqueProductsCount. */
  uniqueProducts?: number;
  /** Number of unique package types / packaging SKUs held at this location. */
  uniquePackagesCount?: number;
  /** Alias for uniquePackagesCount. */
  uniquePackages?: number;

  /** Number of customer orders packed and currently pending pickup by the carrier. */
  ordersPendingPickup?: number;
  /** Alias for ordersPendingPickup. */
  pendingPickupOrders?: number;
  /** Alias for ordersPendingPickup. */
  pendingPickupCount?: number;

  /** Number of outbound customer orders currently in transit from this location. */
  ordersInTransit?: number;
  /** Alias for ordersInTransit. */
  inTransitOrders?: number;
  /** Alias for ordersInTransit. */
  inTransitCount?: number;

  /** Number of customer returns currently in transit back to this location. */
  returnsInTransit?: number;
  /** Alias for returnsInTransit. */
  returnsInTransitCount?: number;
}

export interface PackageLocationAddress {
  id?: number | string;
  type?: string;
  nickname?: string;
  primary?: boolean;
  recipient?: string;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  email?: string;
  phone?: string;
  phoneCountryCode?: string;
}

export interface PackageCardData extends RegionFormat {
  id?: string;
  name: string;
  code?: string;
  quantity?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit?: string;
  };
  weight?: number;
  weightUnit?: string;
  capacity?: number;
  capacityUnit?: string;
  price?: number;
  currency?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  featured?: boolean;
  notes?: string;
  images?: readonly ProductImage[];

  // Location & Address details
  /** Stock locations stocking this package. Rendered via ProductStockLocationList. */
  locations?: readonly ProductStockLocation[];
  locationName?: string;
  address?: string | PackageLocationAddress;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  recipient?: string;
  contactName?: string;
  contactPhone?: string;
  phone?: string;
  contactPhoneHref?: string;
  contactCountryCode?: string;
  contactEmail?: string;
  email?: string;

  // Inventory totals at this location
  totalProducts?: number;
  totalPackages?: number;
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
