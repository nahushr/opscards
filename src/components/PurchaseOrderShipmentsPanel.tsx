import { useState } from "react";
import {
  AppBox,
  AppCard,
  AppCardContent,
  AppCollapse,
  AppDivider,
  AppPaper,
} from "./admin-ui";
import { LocalShipping as ShippingIcon } from "@simplishelf/polyform/icons";
import { BodyText, Subheader } from "@simplishelf/polyform";
import ShipmentHeader, {
  type CourierOption,
  type OptimizationShipment,
} from "./ShipmentHeader";
import ShipmentPackagesList from "./ShipmentPackagesList";

export interface ShipmentItemInput {
  shipmentId?: number;
  pickupLocationId?: number;
  pickupLocation?: {
    pickupLocationId?: number;
    addressNickName?: string;
    address?: {
      streetAddress?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    };
  };
  totalWeightKgs?: number;
  totalQuantity?: number;
  expectedDeliveryDate?: string;
  packagingCost?: number;
  shippingCost?: number;
  totalCost?: number;
  selectedCourierCompanyId?: number;
  selectedCourierName?: string;
  selectedCourierRate?: number;
  selectedCourierMinWeight?: number;
  selectedCourierMetadata?: string;
  packagesUsed?: OptimizationShipment["packagesUsed"];
  availableCouriers?: CourierOption[];
  products?: unknown[];
}

export interface PurchaseOrderShipmentsPanelProps {
  shipments?: ShipmentItemInput[];
  formatCost?: (value: number) => string;
}

const normalizeShipment = (item: ShipmentItemInput): OptimizationShipment => {
  const pickupLocationId = item.pickupLocationId ?? item.pickupLocation?.pickupLocationId ?? 0;
  const packagesUsed = Array.isArray(item.packagesUsed) ? item.packagesUsed : [];
  const availableCouriers: CourierOption[] = Array.isArray(item.availableCouriers) && item.availableCouriers.length > 0
    ? item.availableCouriers
    : item.selectedCourierName
      ? [
          {
            courierCompanyId: item.selectedCourierCompanyId ?? 0,
            courierName: item.selectedCourierName,
            rate: item.selectedCourierRate ?? item.shippingCost ?? 0,
            minWeight: item.selectedCourierMinWeight,
            courierMetadata: item.selectedCourierMetadata,
          },
        ]
      : [];

  const rawProducts = Array.isArray(item.products) ? item.products : [];
  const products: OptimizationShipment["products"] = rawProducts.map((p) => {
    const rawProd = (p as any).product ?? p;
    return {
      productId: (p as any).productId ?? rawProd.productId ?? 0,
      quantity: (p as any).quantity ?? (p as any).allocatedQuantity ?? 1,
      weightKgs: (p as any).weightKgs ?? rawProd.weightKgs,
      product: {
        productId: rawProd.productId ?? (p as any).productId ?? 0,
        title: rawProd.title ?? rawProd.productTitle ?? "Product",
        images: rawProd.images,
        primaryImage: rawProd.primaryImage ?? rawProd.mainImageUrl,
      },
    };
  });

  return {
    pickupLocationId,
    pickupLocation: item.pickupLocation,
    products,
    packagesUsed,
    availableCouriers,
    totalWeightKgs: item.totalWeightKgs ?? 0,
    totalQuantity: item.totalQuantity ?? 0,
    packagingCost: item.packagingCost ?? 0,
    shippingCost: item.shippingCost ?? 0,
    totalCost: item.totalCost ?? 0,
    expectedDeliveryDate: item.expectedDeliveryDate,
    selectedCourierMetadata: item.selectedCourierMetadata,
  };
};

export const PurchaseOrderShipmentsPanel = ({
  shipments = [],
  formatCost,
}: PurchaseOrderShipmentsPanelProps): JSX.Element => {
  const [expandedShipments, setExpandedShipments] = useState<Set<number>>(
    () => new Set(),
  );

  const toggleShipment = (shipmentId: number): void => {
    setExpandedShipments((current) => {
      const next = new Set(current);
      if (next.has(shipmentId)) next.delete(shipmentId);
      else next.add(shipmentId);
      return next;
    });
  };

  if (!shipments || shipments.length === 0) {
    return (
      <AppBox className="purchase-order-resources-modal__empty">
        <ShippingIcon color="action" />
        <BodyText color="text.secondary">
          No shipments or saved shipment plans are available.
        </BodyText>
      </AppBox>
    );
  }

  const shipmentCountByLocation = new Map<number, number>();
  shipments.forEach((shipment) => {
    const locId = shipment.pickupLocationId ?? 0;
    shipmentCountByLocation.set(
      locId,
      (shipmentCountByLocation.get(locId) ?? 0) + 1,
    );
  });
  const locationPartIndex = new Map<number, number>();

  return (
    <AppBox className="purchase-order-resources-modal__shipment-list">
      {shipments.map((rawShipment, index) => {
        const shipmentId = rawShipment.shipmentId ?? index;
        const converted = normalizeShipment(rawShipment);
        const expanded = expandedShipments.has(shipmentId);
        const packagesUsed = converted.packagesUsed ?? [];
        const availableCouriers = converted.availableCouriers ?? [];
        const hasPackages = packagesUsed.length > 0;
        const hasCourier = availableCouriers.length > 0;
        const locationId = converted.pickupLocationId ?? 0;
        const locationCount = shipmentCountByLocation.get(locationId) ?? 1;
        const partIndex = (locationPartIndex.get(locationId) ?? 0) + 1;
        locationPartIndex.set(locationId, partIndex);

        return (
          <AppCard
            key={shipmentId || `shipment-${index}`}
            variant="outlined"
            className={`shipping-optimization-modal__shipment-card ${expanded ? "shipping-optimization-modal__shipment-card--expanded" : ""} ${!(hasPackages && hasCourier) ? "shipping-optimization-modal__shipment-card--invalid" : ""}`}
          >
            <AppCardContent
              className={`shipping-optimization-modal__shipment-card-content ${expanded ? "shipping-optimization-modal__shipment-card-content--expanded" : ""}`}
            >
              <ShipmentHeader
                shipment={converted}
                selectedCourier={availableCouriers[0]}
                isExpanded={expanded}
                isValid={hasPackages && hasCourier}
                shipmentLabel={
                  shipments.length > 1
                    ? `Shipment ${index + 1} of ${shipments.length}`
                    : null
                }
                weightSplitLabel={
                  locationCount > 1 ? `Part ${partIndex} of ${locationCount}` : null
                }
                expectedDeliveryDate={converted.expectedDeliveryDate}
                formatCost={formatCost}
                onToggleExpand={() => toggleShipment(shipmentId)}
              />

              <AppCollapse in={expanded}>
                <AppBox className="shipping-optimization-modal__shipment-expanded-details">
                  <ShipmentPackagesList shipment={converted} formatCost={formatCost} />
                  {converted.selectedCourierMetadata && (
                    <AppBox className="shipping-optimization-modal__courier-metadata-section">
                      <AppDivider />
                      <AppBox className="shipping-optimization-modal__courier-metadata-heading">
                        <ShippingIcon fontSize="small" color="primary" />
                        <Subheader variant="subtitle2" label="Courier metadata" />
                      </AppBox>
                      <AppPaper
                        variant="outlined"
                        className="shipping-optimization-modal__courier-metadata-content"
                      >
                        <AppBox
                          component="pre"
                          className="shipping-optimization-modal__courier-metadata-pre"
                        >
                          {(() => {
                            try {
                              return JSON.stringify(
                                JSON.parse(converted.selectedCourierMetadata),
                                null,
                                2,
                              );
                            } catch {
                              return converted.selectedCourierMetadata;
                            }
                          })()}
                        </AppBox>
                      </AppPaper>
                    </AppBox>
                  )}
                </AppBox>
              </AppCollapse>
            </AppCardContent>
          </AppCard>
        );
      })}
    </AppBox>
  );
};

export default PurchaseOrderShipmentsPanel;
