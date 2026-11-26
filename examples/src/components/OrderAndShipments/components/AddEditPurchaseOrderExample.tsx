import { useEffect, useMemo, useRef, useState } from "react";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import {
  AddEditPurchaseOrder,
  CustomShipmentAllocationCard,
  FulfillmentShipmentCard,
  OpsModalWithTabs,
  OrderSummaryCard,
  PolyFormActionButton,
  CurrencyNumberInput,
  addEditPurchaseOrderDataExample,
  purchaseOrderFormCards,
  purchaseOrderFormTestData,
  type CustomAllocationPackageOption,
  type CustomAllocationPickupLocation,
  type CustomAllocationProduct,
  type CustomShipmentAllocationRequest,
  type FulfillmentCourier,
  type FulfillmentShipment,
  type OrderSummaryLine,
  type ProductItemsSectionProps,
  type ShippingCarrierConfiguration,
} from "@simplishelf/opscards";
import { logToShowcaseConsole, openShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleFulfillmentCenterDetailsCardLabels } from "../../FulfillmentCenters/data/fulfillmentcenterdetailscard-data";
import { sampleProductAllocationQueueLabels } from "../../Products/data/productallocationqueue-data";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import { purchaseOrderSampleCatalog } from "../purchaseOrderCatalog";
import {
  allocationPreviewLocations,
  allocationPreviewPackages,
  sampleAllocationPackageLabels,
  sampleCustomShipmentAllocationLabels,
} from "../data/customshipmentallocationcard-data";
import { sampleOrderSummaryLabels } from "../data/ordersummarycard-data";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingPreviewCarrierConfiguration } from "../shippingPreviewConfig";

type PurchaseOrderShippingModalProps = Parameters<
  NonNullable<ProductItemsSectionProps["renderShippingOptimizationModal"]>
>[0];
type PurchaseOrderInventoryRequest = Parameters<
  NonNullable<ProductItemsSectionProps["getAllocationInventoryApi"]>
>[0];
type PurchaseOrderInventoryResponse = Awaited<
  ReturnType<NonNullable<ProductItemsSectionProps["getAllocationInventoryApi"]>>
>;

const purchaseOrderAllocationLocations = allocationPreviewLocations.slice(0, 24);
const purchaseOrderAllocationPackages = allocationPreviewPackages
  .filter((option) => option.pickupLocationId == null)
  .slice(0, 3);

const getPreviewRatesForWeight = (weight: number): FulfillmentCourier[] => [
  {
    courierCompanyId: 1,
    providerRateId: "fedex-freight",
    courierName: "FedEx Freight Priority",
    courierType: "Freight",
    providerImage: "/carriers/fedex.svg",
    rate: Number((180 + weight * 2.5).toFixed(2)),
    estimatedDeliveryDays: "2–3",
    edd: "2026-11-14T12:00:00",
    rating: 4.9,
    deliveryPerformance: 98.4,
    cutoffTime: "17:00 EST",
    podAvailable: "Digital signature on delivery",
    realtimeTracking: "Live GPS updates enabled",
  },
  {
    courierCompanyId: 2,
    providerRateId: "ups-ground-freight",
    courierName: "UPS Ground Freight",
    courierType: "Ground",
    providerImage: "/carriers/ups.svg",
    rate: Number((195 + weight * 2.8).toFixed(2)),
    estimatedDeliveryDays: "3–4",
    edd: "2026-11-15T12:00:00",
    rating: 4.8,
    deliveryPerformance: 97.2,
    cutoffTime: "16:30 EST",
    podAvailable: "Photo proof on delivery",
    realtimeTracking: "Milestone & checkpoint tracking",
  },
  {
    courierCompanyId: 3,
    providerRateId: "dhl-express-freight",
    courierName: "DHL Express Freight",
    courierType: "Express",
    providerImage: "/carriers/dhl.svg",
    rate: Number((220 + weight * 3.1).toFixed(2)),
    estimatedDeliveryDays: "1–2",
    edd: "2026-11-13T12:00:00",
    rating: 4.95,
    deliveryPerformance: 99.1,
    cutoffTime: "18:00 EST",
    podAvailable: "Direct courier handover",
    realtimeTracking: "Realtime telematics & temperature monitoring",
  },
];

const getPurchaseOrderAllocationInventory = async (
  request: PurchaseOrderInventoryRequest,
): Promise<PurchaseOrderInventoryResponse> => {
  await new Promise((resolve) => window.setTimeout(resolve, 250));
  return {
    variants: request.productLines.map((line, lineIndex) => {
      const selectedLocations = purchaseOrderAllocationLocations.slice(lineIndex % 4, (lineIndex % 4) + 4);
      return {
        productId: line.productId,
        productVariantId: line.productVariantId ?? line.productId,
        locations: selectedLocations.map((pickupLocation, locationIndex) => ({
          pickupLocation,
          availableStock: Math.max(line.quantity + 8, 24 - locationIndex * 3),
          packableStock: Math.max(line.quantity + 8, 24 - locationIndex * 3),
          packages: purchaseOrderAllocationPackages.map((option) => ({
            packageInfo: {
              ...option.packageInfo,
              packingWeightLimit: option.packageInfo.maxWeight,
            },
            availableQuantity: Math.max(1, (option.availableQuantity ?? 12) - locationIndex),
          })),
        })),
      };
    }),
  };
};

const makePurchaseOrderShippingQuote = async ({
  items,
  productLines,
  pickupLocationId,
  customPackages,
}: {
  items?: Array<{
    productId: number;
    productVariantId?: number;
    quantity: number;
    title?: string;
    sku?: string;
    variantLabel?: string;
    unitWeightKgs?: number;
    packageWeightKgs?: number;
    mainImageUrl?: string;
  }>;
  productLines?: Array<{
    productId: number;
    productVariantId?: number;
    quantity: number;
    unitWeightKgs?: number;
    packageWeightKgs?: number;
  }>;
  pickupLocationId?: number;
  customPackages?: Record<number, Record<number, number>>;
}): Promise<{ shipments: FulfillmentShipment[] }> => {
  const normalizedItems =
    items ??
    (productLines ?? []).map((line) => ({
      ...line,
      title: `Product ${line.productId}`,
    }));
  const allocationLocationId = pickupLocationId ?? Number(Object.keys(customPackages ?? {})[0]);
  const location =
    purchaseOrderAllocationLocations.find((item) => item.pickupLocationId === allocationLocationId) ??
    purchaseOrderAllocationLocations[0];
  const requestedPackages = customPackages?.[location.pickupLocationId];
  const packageEntries = requestedPackages
    ? Object.entries(requestedPackages).flatMap(([packageId, count]) => {
        const option = allocationPreviewPackages.find(
          (item) =>
            item.packageInfo.packageId === Number(packageId) &&
            (item.pickupLocationId === location.pickupLocationId || item.pickupLocationId == null),
        );
        return option && count > 0 ? [{ option, quantity: count }] : [];
      })
    : [
        {
          option: purchaseOrderAllocationPackages[1] ?? purchaseOrderAllocationPackages[0],
          quantity: Math.max(1, Math.ceil(normalizedItems.reduce((sum, item) => sum + item.quantity, 0) / 8)),
        },
      ];
  const quantity = normalizedItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalWeightKgs = normalizedItems.reduce(
    (sum, item) => sum + (item.packageWeightKgs ?? item.unitWeightKgs ?? 0.35) * item.quantity,
    0,
  );
  const boxes = packageEntries.reduce((sum, entry) => sum + entry.quantity, 0);
  const packageCost = packageEntries.reduce(
    (sum, entry) => sum + (entry.option?.packageInfo.pricePerUnit ?? 0) * entry.quantity,
    0,
  );
  const shipment: FulfillmentShipment = {
    pickupLocation: location,
    totalWeightKgs,
    totalQuantity: quantity,
    products: normalizedItems.map((item) => ({
      product: { productId: item.productId, title: item.title ?? "Product", mainImageUrl: item.mainImageUrl },
      productVariantId: item.productVariantId,
      variant:
        item.productVariantId == null
          ? undefined
          : { productVariantId: item.productVariantId, sizeLabel: item.variantLabel, sku: item.sku },
      allocatedQuantity: item.quantity,
    })),
    packagesUsed: packageEntries.flatMap(({ option, quantity: packageQuantity }) =>
      option
        ? [
            {
              packageInfo: option.packageInfo,
              quantityUsed: packageQuantity,
              totalCost: (option.packageInfo.pricePerUnit ?? 0) * packageQuantity,
              totalWeightKgs: totalWeightKgs / Math.max(1, boxes),
              productDetails: normalizedItems.map((item) => ({
                productId: item.productId,
                productVariantId: item.productVariantId,
                quantity: item.quantity,
              })),
            },
          ]
        : [],
    ),
    packagingCost: packageCost,
    availableCouriers: getPreviewRatesForWeight(totalWeightKgs),
  };
  return { shipments: [shipment] };
};

const allocationTabLabel = (label: string, icon: JSX.Element): JSX.Element => (
  <span className="product-details-gallery__variant-label">
    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
      {icon}
    </span>
    <span className="product-details-gallery__variant-text">
      <span className="product-details-gallery__variant-size">{label}</span>
    </span>
  </span>
);

function PurchaseOrderShippingAllocationPreview({
  open,
  onClose,
  optimizationResult,
  onConfirm,
  isLoading,
  productItems,
  deliveryAddress,
  deliveryPostcode,
  isCod,
  currency = "USD",
  serviceFee,
  onServiceFeeChange,
  orderTotals,
  getAllocationInventory,
  autoFetchCarriers = true,
}: PurchaseOrderShippingModalProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<string | number>("automated");
  const [automatedCouriers, setAutomatedCouriers] = useState<Map<number, FulfillmentCourier>>(new Map());
  const [customRequests, setCustomRequests] = useState<readonly CustomShipmentAllocationRequest[]>([]);
  const [customCouriers, setCustomCouriers] = useState<Map<string, FulfillmentCourier>>(new Map());
  const [carrierConfiguration, setCarrierConfiguration] = useState<ShippingCarrierConfiguration>(() => ({
    ...shippingPreviewCarrierConfiguration,
  }));
  const [inventory, setInventory] = useState<PurchaseOrderInventoryResponse>();
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const requestSeq = useRef(0);
  const shipments = (optimizationResult?.shipments ?? []) as FulfillmentShipment[];
  const productSignature = JSON.stringify(productItems);

  useEffect(() => {
    if (!open || !getAllocationInventory) return undefined;
    const seq = ++requestSeq.current;
    setInventoryLoading(true);
    const lines = productItems.map((item) => ({
      productId: item.productId,
      productVariantId: item.productVariantId,
      quantity: item.quantity,
      unitWeightKgs: item.unitWeightKgs,
    }));
    void getAllocationInventory({
      productQuantities: lines.reduce<Record<number, number>>((acc, l) => {
        acc[l.productId] = (acc[l.productId] ?? 0) + l.quantity;
        return acc;
      }, {}),
      productLines: lines,
      deliveryPostcode: deliveryPostcode || deliveryAddress?.postalCode || "",
      deliveryAddress,
      isCod,
    })
      .then((res) => {
        if (requestSeq.current === seq) setInventory(res);
      })
      .finally(() => {
        if (requestSeq.current === seq) setInventoryLoading(false);
      });
    return () => {
      requestSeq.current += 1;
    };
  }, [open, getAllocationInventory, productSignature, deliveryPostcode, deliveryAddress, isCod]);

  const allocationData = useMemo<{
    locations: CustomAllocationPickupLocation[];
    packages: CustomAllocationPackageOption[];
    products: CustomAllocationProduct[];
  }>(() => {
    if (!inventory) return { locations: [], packages: [], products: [] };
    const locations = purchaseOrderAllocationLocations.slice(0, 4);
    const packages = locations.flatMap((location) =>
      purchaseOrderAllocationPackages.map((option) => ({ ...option, pickupLocationId: location.pickupLocationId })),
    );
    const products: CustomAllocationProduct[] = productItems.map((item) => ({
      lineId: `${item.productId}:${item.productVariantId ?? item.productId}`,
      productVariantId: item.productVariantId,
      product: { productId: item.productId, title: item.title, sku: item.sku, brand: item.brand, mainImageUrl: item.mainImageUrl },
      allocatedQuantity: item.quantity,
      unitWeightKgs: Number(item.packageWeightKgs ?? item.unitWeightKgs ?? 0.35),
      availableStock: 100,
      pickupLocationQuantities: Object.fromEntries(locations.map((loc) => [loc.pickupLocationId, 40])),
    }));
    return { locations, packages, products };
  }, [inventory, productItems]);

  useEffect(() => {
    setAutomatedCouriers(
      new Map(
        shipments.flatMap((shipment, index) => {
          const first = shipment.availableCouriers[0];
          return first ? [[index, first] as const] : [];
        }),
      ),
    );
  }, [optimizationResult]);

  const money = (amount: number): string =>
    new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(
      Number.isFinite(amount) ? amount : 0,
    );

  const packageCostForCustom = (request: CustomShipmentAllocationRequest): number =>
    request.packages.reduce((sum, pack) => sum + (pack.packageOption.packageInfo.pricePerUnit ?? 0) * pack.quantityUsed, 0);

  const currentPackaging =
    activeTab === "custom" && customRequests.length
      ? customRequests.reduce((sum, req) => sum + packageCostForCustom(req), 0)
      : shipments.reduce((sum, shipment) => sum + shipment.packagingCost, 0) || orderTotals.packaging;

  const currentShipping =
    activeTab === "custom"
      ? customRequests.reduce((sum, req) => sum + (customCouriers.get(String(req.shipmentId))?.rate ?? 0), 0)
      : shipments.reduce((sum, _s, idx) => sum + (automatedCouriers.get(idx)?.rate ?? 0), 0);

  const currentTotal =
    orderTotals.productsSubtotal - orderTotals.discount + currentPackaging + currentShipping + serviceFee + orderTotals.tax;

  const summaryLines: OrderSummaryLine[] = [
    { id: "products", label: "🛍️ Products", value: money(orderTotals.productsSubtotal) },
    { id: "discount", label: "🏷️ Discounts", value: `−${money(orderTotals.discount)}`, tone: "discount" },
    { id: "packaging", label: "📦 Packaging", value: money(currentPackaging) },
    { id: "shipping", label: "🚚 Shipping", value: money(currentShipping) },
    {
      id: "service-fee",
      label: "🧾 Service fee",
      value: (
        <CurrencyNumberInput
          compact
          currency={currency}
          variant="outlined"
          size="small"
          value={serviceFee || ""}
          onChange={(event) => onServiceFeeChange?.(Math.max(0, Number(event.target.value) || 0))}
          inputProps={{ "aria-label": "Service fee", min: 0, step: 0.01 }}
        />
      ),
    },
    {
      id: "subtotal",
      label: "Subtotal before tax",
      value: money(orderTotals.productsSubtotal - orderTotals.discount + currentPackaging + currentShipping + serviceFee),
      dividerBefore: true,
    },
    { id: "tax", label: "🧾 Tax", value: money(orderTotals.tax) },
  ];

  const tabs = [
    {
      id: "automated",
      label: allocationTabLabel("Automated Allocation", <LocalShippingOutlinedIcon fontSize="small" />),
      content: (
        <div style={{ display: "grid", gap: 20, padding: "20px 24px", boxSizing: "border-box" }}>
          <FulfillmentShipmentCard
            shipments={shipments}
            currency={currency}
            labels={sampleFulfillmentShipmentLabels}
            selectedCouriers={shipments.map((_s, i) => automatedCouriers.get(i))}
            onSelectCourier={(courier, idx) => setAutomatedCouriers((prev) => new Map(prev).set(idx, courier))}
            loading={isLoading}
            carrierConfiguration={carrierConfiguration}
            onCarrierConfigurationChange={setCarrierConfiguration}
            showCarrierConfiguration
            autoFetchCarriers={autoFetchCarriers}
            onGetCarriers={async (shipment) => getPreviewRatesForWeight(shipment.totalWeightKgs)}
            defaultExpanded
          />
          <OrderSummaryCard
            labels={sampleOrderSummaryLabels}
            title="Order summary"
            itemCount={productItems.length}
            lines={summaryLines}
            totalLabel="💳 Grand total"
            total={money(currentTotal)}
            currency={currency}
            action={
              <PolyFormActionButton
                appearance="green"
                fullWidth
                disabled={shipments.length === 0 || isLoading}
                onClick={() => {
                  const courierSelections = new Map(automatedCouriers);
                  onConfirm({
                    optimizationResult: { shipments },
                    courierSelections,
                    totalPackagingCost: shipments.reduce((sum, s) => sum + s.packagingCost, 0),
                    totalShippingCost: shipments.reduce((sum, _s, idx) => sum + (courierSelections.get(idx)?.rate ?? 0), 0),
                  });
                }}
              >
                Apply allocation
              </PolyFormActionButton>
            }
            actionDetail="Shipping and packaging costs will be added to this purchase order."
          />
        </div>
      ),
    },
    {
      id: "custom",
      label: allocationTabLabel("Custom Allocation", <TuneOutlinedIcon fontSize="small" />),
      content: (
        <div style={{ display: "grid", gap: 20, padding: "20px 24px", boxSizing: "border-box" }}>
          {inventoryLoading ? (
            <p role="status">Loading eligible inventory and packages…</p>
          ) : (
            <CustomShipmentAllocationCard
              shipmentId={purchaseOrderFormTestData.purchaseOrderNumber}
              pickupLocations={allocationData.locations}
              products={allocationData.products}
              packageOptions={allocationData.packages}
              labels={sampleCustomShipmentAllocationLabels}
              productQueueLabels={sampleProductAllocationQueueLabels}
              imageGalleryLabels={sampleProductImageGalleryLabels}
              packageAllocationLabels={sampleAllocationPackageLabels}
              fulfillmentCenterLabels={sampleFulfillmentCenterDetailsCardLabels}
              fulfillmentShipmentLabels={sampleFulfillmentShipmentLabels}
              currency={currency}
              carrierConfiguration={carrierConfiguration}
              onCarrierConfigurationChange={setCarrierConfiguration}
              showCarrierConfiguration
              autoFetchCarriers={autoFetchCarriers}
              deliveryAddress={deliveryAddress}
              autoSuggest
              onGetCarriers={async (req) => getPreviewRatesForWeight(req.totalWeightKgs)}
              onAllocationChange={setCustomRequests}
              onSelectCourier={(courier, req) =>
                setCustomCouriers((prev) => new Map(prev).set(String(req.shipmentId), courier))
              }
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <OpsModalWithTabs
      open={open}
      onClose={onClose}
      labels={sampleProductImageGalleryLabels}
      title="Shipping allocation"
      subtitle="Review automated rates or configure fulfillment and packaging manually."
      closeButtonLabel="Close shipping allocation"
      dataTestId="purchase-order-shipping-allocation"
      maxWidth="xl"
      tabs={tabs}
      activeTabId={activeTab}
      onTabChange={setActiveTab}
    />
  );
}

export default function AddEditPurchaseOrderExample(): JSX.Element {
  return (
    <AddEditPurchaseOrder
      cards={purchaseOrderFormCards}
      catalog={purchaseOrderSampleCatalog}
      testData={purchaseOrderFormTestData}
      dataPreview={addEditPurchaseOrderDataExample}
      onFieldChange={(name, value) => {
        logToShowcaseConsole(`[AddEditPurchaseOrder] field-change ${name}: ${JSON.stringify(value)}`);
      }}
      itemsIntegration={{
        calculateShippingApi: (request) => makePurchaseOrderShippingQuote(request),
        getAllocationInventoryApi: getPurchaseOrderAllocationInventory,
        renderShippingOptimizationModal: (props) => <PurchaseOrderShippingAllocationPreview {...props} />,
      }}
      onCustomConsoleLog={(payload, action) => {
        if (action === "field-change" || action === "click") {
          logToShowcaseConsole(`[AddEditPurchaseOrder] ${action}`);
          return;
        }
        logToShowcaseConsole(
          payload,
          action === "submit" ? "Create purchase order API payload" : `AddEditPurchaseOrder (${action ?? "update"})`,
        );
        if (action === "submit") openShowcaseConsole("add-edit-purchase-order");
      }}
    />
  );
}
