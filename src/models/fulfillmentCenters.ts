import type { RegionFormat } from "../types";

/** Shared product/package quantity row used by inventory and package views. */
export interface ProductStockLocation {
  id?: number | string;
  name: string;
  /** Distinct active products assigned to this location. */
  productCount?: number | null;
  /** Distinct active packages assigned to this location. */
  packageCount?: number | null;
  /** On-hand quantity for a product or package; used when no distinct count is supplied. */
  quantity?: number | null;
  packageQuantity?: number | null;
}

/** Data contract shared by fulfillment inventory cards. */
export interface InventoryLocationCardData extends RegionFormat {
  id?: string;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  country?: string;
  onHand: number;
  reorderPoint?: number | null;
  criticalStockLevel?: number | null;
  maxStockLevel?: number | null;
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
  packageOnHand?: number;
  packageReorderPoint?: number | null;
  packageCriticalStockLevel?: number | null;
  packageMaxStockLevel?: number | null;
  packageUnitLabel?: string;
  packageInventoryValue?: number;
  packageStockValue?: number;
  packageRestockDate?: string;
  uniqueProductsCount?: number;
  uniqueProducts?: number;
  uniquePackagesCount?: number;
  uniquePackages?: number;
  ordersPendingPickup?: number;
  pendingPickupOrders?: number;
  pendingPickupCount?: number;
  ordersInTransit?: number;
  inTransitOrders?: number;
  inTransitCount?: number;
  returnsInTransit?: number;
  returnsInTransitCount?: number;
}
