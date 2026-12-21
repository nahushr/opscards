export interface FulfillmentCourier {
  courierCompanyId: number;
  courierName: string;
  courierType: string;
  providerRateId?: string;
  providerImage?: string;
  description?: string;
  rate: number;
  estimatedDeliveryDays: string;
  etd?: string;
  etdHours?: number;
  edd?: string;
  rating?: number;
  deliveryPerformance?: number;
  pickupPerformance?: number;
  rtoPerformance?: number;
  trackingPerformance?: number;
  rank?: string;
  city?: string;
  state?: string;
  postcode?: string;
  zone?: string;
  chargeWeight?: number;
  minWeight?: number;
  baseWeight?: string;
  airMaxWeight?: string;
  surfaceMaxWeight?: string;
  isSurface?: boolean;
  isHyperlocal?: boolean;
  realtimeTracking?: string;
  callBeforeDelivery?: string;
  podAvailable?: string;
  isRtoAddressAvailable?: boolean;
  pickupAvailability?: string;
  cutoffTime?: string;
  blocked?: number;
  cod?: number;
  courierOption?: Record<string, unknown>;
}

export interface FulfillmentShipment<C extends FulfillmentCourier = FulfillmentCourier> {
  shipmentId?: string | number;
  status?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  pickupLocation?: {
    pickupLocationId: number;
    addressNickName?: string;
    address?: {
      streetAddress?: string; streetAddress2?: string; streetAddress3?: string;
      city?: string; state?: string; postalCode?: string; country?: string;
      nameOnAddress?: string; emailOnAddress?: string; phoneOnAddress?: string;
    };
  };
  totalWeightKgs: number;
  totalQuantity: number;
  products: Array<{
    product: { productId: number; title: string; mainImageUrl?: string };
    productVariantId?: number;
    variant?: { productVariantId: number; sizeLabel?: string; color?: string; colorLabel?: string;
      sku?: string; price?: number; currency?: string; images?: Record<string, string> };
    allocatedQuantity: number;
  }>;
  packagesUsed: Array<{
    packageInfo: { packageId: number; packageName: string; packageType: string;
      pricePerUnit?: number; length?: number; breadth?: number; height?: number; maxWeight?: number; packingWeightLimit?: number };
    quantityUsed: number;
    totalCost: number;
    totalWeightKgs?: number;
    productDetails?: Array<{ productId: number; productVariantId?: number; quantity: number }>;
  }>;
  packagingCost: number;
  availableCouriers: C[];
}
