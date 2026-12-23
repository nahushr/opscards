import { useEffect, useMemo, useState } from "react";
import { CircularProgress } from "@mui/material";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import {
  CustomShipmentAllocationCard,
  DEFAULT_IMAGE_GALLERY_LABELS,
  FulfillmentShipmentCard,
  OpsModalWithTabs,
  PolyFormActionButton,
  createAllocationModel,
  createSuggestedAllocation,
  getAllocationShipments,
  type CustomAllocationProduct,
  type FulfillmentCourier,
  type FulfillmentShipment,
} from "@simplishelf/opscards";
import {
  allocationPreviewLocations,
  allocationPreviewPackages,
  sampleAllocationPackageLabels,
  sampleCustomShipmentAllocationLabels,
} from "../data/customshipmentallocationcard-data";
import { sampleLocationDetailsLabels } from "../../FulfillmentCenters/data/locationdetails-data";
import { sampleProductAllocationQueueLabels } from "../../Products/data/productallocationqueue-data";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { fetchShipmentRates } from "../../../integrations/shippoShipmentService";

interface ShippingAllocationModalItem {
  productId: number;
  productVariantId?: number;
  variantLabel?: string;
  title: string;
  sku?: string;
  brand?: string;
  quantity: number;
  unitWeightKgs: number;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
  currency?: string;
  mainImageUrl?: string;
  product?: Record<string, any>;
  variant?: Record<string, any>;
  images?: Array<{ url: string; label?: string }>;
}

export interface PurchaseOrderShippingAllocationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (result: {
    optimizationResult: { shipments?: FulfillmentShipment[]; totalShippingCost?: number };
    courierSelections: Map<number, FulfillmentCourier>;
    totalShippingCost: number;
    totalPackagingCost: number;
  }) => void;
  productItems: ShippingAllocationModalItem[];
  deliveryAddress?: {
    streetAddress?: string;
    streetAddress2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    nameOnAddress?: string;
    phoneOnAddress?: string;
    emailOnAddress?: string;
  };
  currency?: string;
  testId?: string;
}

export function PurchaseOrderShippingAllocationModal({
  open,
  onClose,
  onConfirm,
  productItems,
  deliveryAddress,
  currency = "USD",
  testId = "po-shipping-allocation-modal",
}: Readonly<PurchaseOrderShippingAllocationModalProps>) {
  const [activeTab, setActiveTab] = useState<"automated" | "custom">("automated");
  const [autoLoading, setAutoLoading] = useState(false);
  const [autoShipments, setAutoShipments] = useState<FulfillmentShipment[]>([]);
  const [autoSelectedCouriers, setAutoSelectedCouriers] = useState<Array<FulfillmentCourier | undefined>>([]);
  const [customShipments, setCustomShipments] = useState<FulfillmentShipment[]>([]);
  const [customCouriers, setCustomCouriers] = useState<Map<number, FulfillmentCourier>>(new Map());

  const customProducts: CustomAllocationProduct[] = useMemo(() => {
    const locIds = allocationPreviewLocations.map((l) => l.pickupLocationId);
    return productItems.map((item, idx) => {
      const pickupLocationQuantities: Record<number, number> = {};
      locIds.forEach((locId, locIdx) => {
        pickupLocationQuantities[locId] = Math.max(item.quantity + 15, 50 - locIdx * 2);
      });
      const variantId = item.productVariantId ?? item.productId * 100 + 1;
      const imagesList = item.images?.map((img) => ({
        url: img.url,
        label: img.label ?? item.title,
      }));
      return {
        lineId: `${item.productId}-${variantId}-${idx}`,
        product: {
          productId: item.productId,
          title: item.title,
          sku: item.sku ?? item.variant?.sku,
          brand: item.brand,
          mainImageUrl: item.mainImageUrl ?? item.images?.[0]?.url,
          images: imagesList,
          price: item.variant?.price ?? item.product?.price,
        },
        productVariantId: variantId,
        variant: {
          productVariantId: variantId,
          sizeLabel: item.variantLabel ?? item.variant?.sizeLabel ?? "Standard",
          colorLabel: item.variant?.colorLabel,
          sku: item.sku ?? item.variant?.sku,
          price: item.variant?.price ?? item.product?.price,
          currency: item.currency ?? currency,
          images: item.variant?.images,
        },
        allocatedQuantity: item.quantity,
        unitWeightKgs: item.unitWeightKgs > 0 ? item.unitWeightKgs : 0.65,
        lengthCm: item.lengthCm ?? 28,
        breadthCm: item.breadthCm ?? 20,
        heightCm: item.heightCm ?? 8,
        allowRotation: true,
        availableStock: Math.max(item.quantity + 25, 60),
        pickupLocationQuantities,
      };
    });
  }, [productItems, currency]);

  useEffect(() => {
    if (!open || customProducts.length === 0) return;
    let cancelled = false;
    setActiveTab("automated");
    setAutoLoading(true);
    setAutoShipments([]);
    setAutoSelectedCouriers([]);

    (async () => {
      try {
        const model = createAllocationModel({
          products: customProducts,
          pickupLocations: allocationPreviewLocations,
          packageOptions: allocationPreviewPackages,
          deliveryAddress,
        });
        const draft = createSuggestedAllocation(model);
        const rawShipments = getAllocationShipments(model, draft);
        const enriched = await Promise.all(
          rawShipments.map(async (allocation, sIdx) => {
            const pickupLocation = allocation.location ?? allocationPreviewLocations[0];
            // Group boxes by packageId so PackageAccordionList has unique keys & accurate unit totals
            const groupedPackages = new Map<
              number,
              {
                packageInfo: (typeof allocation.boxes)[number]["option"]["packageInfo"];
                quantityUsed: number;
                totalCost: number;
                totalWeightKgs: number;
                productCounts: Map<string, { productId: number; productVariantId?: number; quantity: number }>;
              }
            >();
            for (const box of allocation.boxes) {
              const pkgId = Number(box.option.packageInfo.packageId);
              const unitCost = Number(box.option.packageInfo.pricePerUnit ?? 0);
              const existing = groupedPackages.get(pkgId) ?? {
                packageInfo: box.option.packageInfo,
                quantityUsed: 0,
                totalCost: 0,
                totalWeightKgs: 0,
                productCounts: new Map(),
              };
              existing.quantityUsed += box.quantity;
              existing.totalCost = Number((existing.totalCost + unitCost * box.quantity).toFixed(2));
              existing.totalWeightKgs = Number((existing.totalWeightKgs + box.totalWeightKgs).toFixed(2));
              for (const [lineId, qty] of Object.entries(box.items)) {
                const matchedProduct = allocation.products.find((p) => p.lineId === lineId);
                if (!matchedProduct) continue;
                const key = `${matchedProduct.product.productId}-${matchedProduct.productVariantId ?? ""}`;
                const prev = existing.productCounts.get(key) ?? {
                  productId: matchedProduct.product.productId,
                  productVariantId: matchedProduct.productVariantId,
                  quantity: 0,
                };
                prev.quantity += qty;
                existing.productCounts.set(key, prev);
              }
              groupedPackages.set(pkgId, existing);
            }

            const packagesUsed = Array.from(groupedPackages.values()).map((entry) => ({
              packageInfo: entry.packageInfo,
              quantityUsed: entry.quantityUsed,
              totalCost: entry.totalCost,
              totalWeightKgs: entry.totalWeightKgs,
              productDetails: Array.from(entry.productCounts.values()),
            }));
            const packagingCost = Number(
              packagesUsed.reduce((sum, p) => sum + Number(p.totalCost ?? 0), 0).toFixed(2),
            );

            let couriers: FulfillmentCourier[] = [];
            try {
              couriers = await fetchShipmentRates({
                shipmentId: `AUTO-${sIdx + 1}`,
                pickupLocation,
                destination: deliveryAddress,
                products: allocation.products,
                packages: allocation.boxes.map((box) => ({
                  boxId: box.id,
                  packageOption: box.option,
                  quantity: box.quantity,
                  totalWeightKgs: box.totalWeightKgs,
                  contents: Object.entries(box.items).map(([lineId, quantity]) => ({ lineId, quantity })),
                })),
                totalQuantity: allocation.totalQuantity,
                totalWeightKgs: allocation.totalWeightKgs,
              });
            } catch {
              couriers = [
                {
                  courierCompanyId: 901,
                  courierName: "UPS Ground",
                  rate: 18.5,
                  freightCharge: 18.5,
                  currency,
                  etd: "3 business days",
                  estimatedDeliveryDays: "3",
                  rating: 4.8,
                  isSurface: true,
                },
                {
                  courierCompanyId: 902,
                  courierName: "FedEx 2Day",
                  rate: 32.0,
                  freightCharge: 32.0,
                  currency,
                  etd: "2 business days",
                  estimatedDeliveryDays: "2",
                  rating: 4.9,
                  isSurface: false,
                },
              ];
            }
            return {
              pickupLocation,
              totalWeightKgs: allocation.totalWeightKgs,
              totalQuantity: allocation.totalQuantity,
              products: allocation.products,
              packagesUsed,
              packagingCost,
              availableCouriers: couriers,
            } satisfies FulfillmentShipment;
          }),
        );
        if (cancelled) return;
        setAutoShipments(enriched);
        setAutoSelectedCouriers(enriched.map((s) => s.availableCouriers?.[0]));
      } finally {
        if (!cancelled) setAutoLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, customProducts, deliveryAddress, currency]);

  const totalAutoShippingCost = autoSelectedCouriers.reduce(
    (sum, courier) => sum + Number(courier?.rate ?? courier?.freightCharge ?? 0),
    0,
  );

  const totalAutoPackagingCost = autoShipments.reduce(
    (sum, s) => sum + Number(s.packagingCost ?? 0),
    0,
  );

  const handleConfirmAutomated = () => {
    const selections = new Map<number, FulfillmentCourier>();
    autoSelectedCouriers.forEach((courier, idx) => {
      if (courier) selections.set(idx, courier);
    });
    const shippingCost = Number(totalAutoShippingCost.toFixed(2));
    const packagingCost = Number(totalAutoPackagingCost.toFixed(2));
    onConfirm({
      optimizationResult: {
        shipments: autoShipments,
        totalShippingCost: shippingCost,
      },
      courierSelections: selections,
      totalShippingCost: shippingCost,
      totalPackagingCost: packagingCost,
    });
    onClose();
  };

  const handleConfirmCustom = () => {
    let totalCost = 0;
    customCouriers.forEach((c) => {
      totalCost += Number(c.rate ?? c.freightCharge ?? 0);
    });
    const totalPkg = customShipments.reduce(
      (sum, s) => sum + Number(s.packagingCost ?? 0),
      0,
    );
    const shippingCost = Number(totalCost.toFixed(2));
    const packagingCost = Number(totalPkg.toFixed(2));
    onConfirm({
      optimizationResult: {
        shipments: customShipments,
        totalShippingCost: shippingCost,
      },
      courierSelections: customCouriers,
      totalShippingCost: shippingCost,
      totalPackagingCost: packagingCost,
    });
    onClose();
  };

  return (
    <OpsModalWithTabs
      open={open}
      onClose={onClose}
      labels={{
        ...DEFAULT_IMAGE_GALLERY_LABELS,
        galleryTitle: "Shipping allocation",
        modalTabsAriaLabel: "Shipping allocation methods",
        closeModalLabel: "Close shipping allocation",
      }}
      title="Shipping allocation"
      subtitle="Review automated fulfillment shipments or customize locations, packages, and couriers."
      closeButtonLabel="Close shipping allocation"
      maxWidth="xl"
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id === "custom" ? "custom" : "automated")}
      dataTestId={testId}
      tabs={[
        {
          id: "automated",
          label: (
            <span className="product-details-gallery__variant-label">
              <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                <LocalShippingOutlinedIcon fontSize="small" />
              </span>
              <span className="product-details-gallery__variant-text">
                <span className="product-details-gallery__variant-size">Automated Allocation</span>
              </span>
            </span>
          ),
          content: autoLoading ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                padding: "48px 24px",
              }}
              role="status"
              data-test-id={`${testId}-auto-loader`}
            >
              <CircularProgress size={34} sx={{ color: "#087d70" }} />
              <div style={{ fontSize: "0.92rem", fontWeight: 600, color: "#192b31" }}>
                Auto-allocating shipments and fetching courier rates…
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "16px 24px 24px" }}>
              <FulfillmentShipmentCard
                shipments={autoShipments}
                selectedCouriers={autoSelectedCouriers}
                onSelectCourier={(courier, shipmentIndex = 0) => {
                  setAutoSelectedCouriers((prev) => {
                    const next = [...prev];
                    next[shipmentIndex] = courier;
                    return next;
                  });
                }}
                currency={currency}
                labels={sampleFulfillmentShipmentLabels}
                testId={`${testId}-auto-shipments`}
              />
              {autoShipments.length > 0 && (
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <PolyFormActionButton
                    appearance="green"
                    onClick={handleConfirmAutomated}
                    data-test-id={`${testId}-confirm-auto`}
                  >
                    Confirm allocation
                  </PolyFormActionButton>
                </div>
              )}
            </div>
          ),
        },
        {
          id: "custom",
          label: (
            <span className="product-details-gallery__variant-label">
              <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                <TuneOutlinedIcon fontSize="small" />
              </span>
              <span className="product-details-gallery__variant-text">
                <span className="product-details-gallery__variant-size">Custom Allocation</span>
              </span>
            </span>
          ),
          content: (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "16px 24px 24px" }}>
              <CustomShipmentAllocationCard
                shipmentId="PO-ALLOC"
                pickupLocations={allocationPreviewLocations}
                products={customProducts}
                packageOptions={allocationPreviewPackages}
                labels={sampleCustomShipmentAllocationLabels}
                productQueueLabels={sampleProductAllocationQueueLabels}
                imageGalleryLabels={sampleProductImageGalleryLabels}
                packageAllocationLabels={sampleAllocationPackageLabels}
                fulfillmentCenterLabels={sampleLocationDetailsLabels}
                fulfillmentShipmentLabels={sampleFulfillmentShipmentLabels}
                deliveryAddress={deliveryAddress}
                currency={currency}
                onGetCarriers={fetchShipmentRates}
                onAllocationChange={(shipments) => setCustomShipments(shipments)}
                onSelectCourier={(courier, request) => {
                  const idx = Math.max(
                    0,
                    customShipments.findIndex(
                      (s) => s.pickupLocation?.pickupLocationId === request.pickupLocation.pickupLocationId,
                    ),
                  );
                  setCustomCouriers((prev) => new Map(prev).set(idx, courier));
                }}
                testId={`${testId}-custom-allocation`}
              />
              {customShipments.length > 0 && (
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <PolyFormActionButton
                    appearance="green"
                    onClick={handleConfirmCustom}
                    data-test-id={`${testId}-confirm-custom`}
                  >
                    Confirm custom allocation
                  </PolyFormActionButton>
                </div>
              )}
            </div>
          ),
        },
      ]}
    />
  );
}
