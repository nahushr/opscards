import { createPortal } from "react-dom";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import TuneOutlinedIcon from "@mui/icons-material/TuneOutlined";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AppBox,
  AppDivider,
  AppPaper,
  Inventory2 as ProductIcon,
  OpsText,
} from "../Primitives";
import { GrandTotalSummary } from "../OrderAndShipments/GrandTotalSummary";
import type { GrandTotalSummaryLabels } from "../OrderAndShipments/GrandTotalSummary";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import {
  ProductItemCard,
  getPurchaseOrderLineAmounts,
  roundPurchaseOrderAmount,
  type PurchaseOrderLineItemData,
} from "./ProductItemCard";
import type { ProductSubDetailsComponentLabels } from "./ProductSubDetailsComponent";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import { toast } from "../Toast";
import { ProductActionsSection } from "./ProductActionsSection";

export interface PurchaseOrderProductItemAllocation {
  pickupLocationId: number;
  locationName: string;
  allocatedQuantity: number;
  availableStock?: number;
  addressType?: string;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
  totalPackagingCost?: number;
  packagingEstimate?: unknown[];
}

export interface PurchaseOrderProductItemForm
  extends PurchaseOrderLineItemData {
  pickupAllocations?: PurchaseOrderProductItemAllocation[];
  product?: PurchaseOrderLineItemData["product"] & {
    taxCategory?: string;
  };
}

export interface GrandTotals {
  grossSubtotal: number;
  subtotal: number;
  netSubtotal: number;
  discount: number;
  packaging: number;
  shipping: number;
  total: number;
}

export interface ProductItemsDeliveryAddress {
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

/** Request contract shared with the host's tenant scoped shipping inventory endpoint. */
export interface ProductItemsShippingInventoryRequest {
  productQuantities: Record<number, number>;
  productLines: Array<{
    productId: number;
    productVariantId?: number;
    quantity: number;
    unitWeightKgs?: number;
    lengthCm?: number;
    breadthCm?: number;
    heightCm?: number;
    packageWeightKgs?: number;
    packageLength?: number;
    packageBreadth?: number;
    packageHeight?: number;
  }>;
  deliveryPostcode: string;
  deliveryAddress?: ProductItemsDeliveryAddress;
  isCod: boolean;
}

export interface ProductItemsShippingInventoryResponse {
  variants: Array<{
    productId: number;
    productVariantId?: number;
    locations: Array<{
      pickupLocation: {
        pickupLocationId: number;
        addressNickName?: string;
        address?: ProductItemsDeliveryAddress;
      };
      availableStock: number;
      packableStock?: number;
      packages: Array<{
        packageInfo: {
          packageId: number;
          packageName: string;
          packageType: string;
          length?: number;
          breadth?: number;
          height?: number;
          maxWeight?: number;
          packingWeightLimit?: number;
          pricePerUnit?: number;
        };
        availableQuantity: number;
      }>;
    }>;
  }>;
}

export interface SelectedShippingResult {
  optimizationResult: {
    shipments?: Array<{
      pickupLocation?: {
        pickupLocationId?: number;
        addressNickName?: string;
        address?: {
          streetAddress?: string;
          streetAddress2?: string;
          streetAddress3?: string;
          city?: string;
          state?: string;
          postalCode?: string;
          country?: string;
          nameOnAddress?: string;
          emailOnAddress?: string;
          phoneOnAddress?: string;
          addressType?: string;
        };
      };
      totalWeightKgs?: number;
      totalQuantity?: number;
      packagingCost?: number;
      products: Array<{
        product: { productId: number };
        productVariantId?: number;
        allocatedQuantity: number;
      }>;
      packagesUsed?: Array<{
        packageInfo?: {
          packageId?: number;
          packageName?: string;
          packageType?: string;
          pricePerUnit?: number;
        };
        quantityUsed?: number;
        totalCost?: number;
        productDetails?: unknown;
      }>;
    }>;
  };
  courierSelections: Map<
    number,
    {
      courierCompanyId?: number;
      courierName?: string;
      courierType?: string;
      rate?: number;
      estimatedDeliveryDays?: string;
      etd?: string;
    }
  >;
  totalPackagingCost: number;
  totalShippingCost: number;
}

export interface ProductItemsSectionProps {
  /** Root test ID prefix propagated to actions, line items, totals, and custom modal renderers. */
  testId?: string;
  labels: ProductItemsSectionLabels;
  grandTotalLabels: GrandTotalSummaryLabels;
  productItems: any[];
  productDetailsLabels: ProductSubDetailsComponentLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  onProductItemsChange?: (items: any[]) => void;
  embedded?: boolean;
  currency?: string;
  /** Optional host for rendering the summary in a separate financial section. */
  summaryContainer?: HTMLElement | null;
  isView?: boolean;
  disabled?: boolean;
  deliveryAddress?: ProductItemsDeliveryAddress;
  shippingAllocations?: any;
  onShippingChange?: (
    allocations: any,
    totalShippingCost?: number,
  ) => void;
  packagingFee?: number;
  totalShippingCost?: number;
  serviceFee?: number;
  onServiceFeeChange?: (fee: number) => void;
  onAddProduct?: () => void;
  renderProductActions?: (props: {
    disabled?: boolean;
    onAddProduct: () => void;
    testId?: string;
  }) => ReactNode;
  renderProductPickerModal?: (props: {
    open: boolean;
    onClose: () => void;
    onProductSelect: (product: unknown) => void;
    selectedProductLines: Array<{
      productId: number;
      productVariantId?: number;
    }>;
    requiredCurrency?: string;
    testId?: string;
  }) => ReactNode;
  renderShippingOptimizationModal?: (props: {
    open: boolean;
    onClose: () => void;
    optimizationResult: any;
    onConfirm: (result: SelectedShippingResult) => void;
    isLoading: boolean;
    testId?: string;
    productItems: Array<{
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
      packageWeightKgs?: number;
      packageLength?: number;
      packageBreadth?: number;
      packageHeight?: number;
      currency?: string;
      mainImageUrl?: string;
      product?: PurchaseOrderLineItemData["product"];
      variant?: PurchaseOrderLineItemData["variant"];
      images?: PurchaseOrderLineItemData["images"];
    }>;
    deliveryPostcode: string;
    deliveryAddress?: ProductItemsDeliveryAddress;
    isCod: boolean;
    onCalculateCustom?: (data: unknown, carrierConfiguration?: { shippoApiToken: string }) => Promise<unknown>;
    /** Loads only the tenant's eligible stock/package options for the current order lines. */
    getAllocationInventory?: (request: ProductItemsShippingInventoryRequest) => Promise<ProductItemsShippingInventoryResponse>;
    /** Fetch shipment rates as soon as the allocation tab has a valid plan. */
    autoFetchCarriers?: boolean;
    currency?: string;
    serviceFee: number;
    onServiceFeeChange?: (fee: number) => void;
    orderTotals: {
      productsSubtotal: number;
      discount: number;
      packaging: number;
      shipping: number;
      tax: number;
      total: number;
    };
  }) => ReactNode;
  calculateShippingApi?: (data: any, carrierConfiguration?: { shippoApiToken: string }) => Promise<any>;
  getAllocationInventoryApi?: (request: ProductItemsShippingInventoryRequest) => Promise<ProductItemsShippingInventoryResponse>;
  calculateTaxApi?: (data: any) => Promise<any>;
  manualTaxAmount?: number;
  onTaxChange?: (amount: number, status: "ready" | "pending" | "needs-address" | "unsupported" | "error") => void;
  getCurrencyForCountry?: (country?: string) => string | undefined;
  getStateCode?: (state: string, country?: string) => string | undefined;
}

export type { ProductItemsSectionLabels } from "./productTypes";
import type { ProductItemsSectionLabels } from "./productTypes";

const useLatestGuard = () => {
  const idRef = useRef(0);
  const begin = useCallback(() => {
    idRef.current += 1;
    return idRef.current;
  }, []);
  const isLatest = useCallback((id: number) => id === idRef.current, []);
  const invalidate = useCallback(() => {
    idRef.current += 1;
  }, []);
  useEffect(() => invalidate, [invalidate]);
  return useMemo(() => ({ begin, isLatest, invalidate }), [begin, isLatest, invalidate]);
};

export const ProductItemsSection = memo(
  ({
    labels,
    testId = "product-items-section",
    grandTotalLabels,
    productItems = [],
    productDetailsLabels,
    inventoryDialog,
    onProductItemsChange,
    embedded = false,
    currency,
    summaryContainer,
    isView = false,
    disabled = false,
    deliveryAddress,
    shippingAllocations,
    onShippingChange,
    packagingFee = 0,
    totalShippingCost: propTotalShippingCost,
    serviceFee = 0,
    onServiceFeeChange,
    onAddProduct,
    renderProductActions,
    renderProductPickerModal,
    renderShippingOptimizationModal,
    calculateShippingApi,
    getAllocationInventoryApi,
    calculateTaxApi,
    manualTaxAmount,
    onTaxChange,
    getCurrencyForCountry,
    getStateCode,
  }: ProductItemsSectionProps): JSX.Element => {
    const normalizeAddressValue = useCallback((value?: string) => {
      const trimmed = value?.trim();
      return trimmed ? trimmed : undefined;
    }, []);

    const [pickerOpen, setPickerOpen] = useState(false);
    const [shippingLoading, setShippingLoading] = useState(false);
    const [salesTax, setSalesTax] = useState<{
      rateByLine: Record<string, number>;
      status: "ready" | "pending" | "needs-address" | "unsupported" | "error";
    }>({ rateByLine: {}, status: "needs-address" });

    const [shippingCalculated, setShippingCalculated] = useState(() =>
      (productItems ?? []).some(
        (item) => item.pickupAllocations && item.pickupAllocations.length > 0,
      ),
    );

    const [shippingModalOpen, setShippingModalOpen] = useState(false);
    const [optimizationResult, setOptimizationResult] =
      useState<SelectedShippingResult["optimizationResult"] | null>(null);
    const [totalPackagingCost, setTotalPackagingCost] = useState(0);

    const shippingRequest = useLatestGuard();
    const taxCalculationRequest = useLatestGuard();

    const effectivePackagingCost =
      packagingFee > 0 ? packagingFee : totalPackagingCost;

    const prevPostalCodeRef = useRef<string | undefined>(
      normalizeAddressValue(deliveryAddress?.postalCode),
    );
    const prevCityRef = useRef<string | undefined>(
      normalizeAddressValue(deliveryAddress?.city),
    );
    const prevStateRef = useRef<string | undefined>(
      normalizeAddressValue(deliveryAddress?.state),
    );
    const prevCountryRef = useRef<string | undefined>(
      normalizeAddressValue(deliveryAddress?.country),
    );
    const prevProductCountRef = useRef<number>(productItems.length);
    const prevProductIdsRef = useRef<string>("");

    const hasValidDeliveryAddress = Boolean(
      deliveryAddress?.postalCode &&
        deliveryAddress?.city &&
        deliveryAddress?.state,
    );

    const requiredCurrency = getCurrencyForCountry?.(deliveryAddress?.country);

    const formProductItems: PurchaseOrderProductItemForm[] = useMemo(
      () =>
        productItems.map((item) =>
          "productId" in item
            ? item
            : {
                productId: (item as unknown as { product?: { productId?: number } })
                  .product?.productId ?? 0,
                pricePerUnit: (item as unknown as { pricePerUnit?: number }).pricePerUnit ?? 0,
                quantity: (item as unknown as { quantity?: number }).quantity ?? 1,
              },
        ),
      [productItems],
    );

    const currentProductItems = useRef(formProductItems);
    currentProductItems.current = formProductItems;

    const orderCurrency =
      requiredCurrency ??
      formProductItems.find((item) => item.currency)?.currency ?? currency;

    const taxLines = useMemo(() => {
      return formProductItems.map((item) => ({
        id: `purchase-order-${item.productId}-${item.productVariantId ?? "legacy"}`,
        amount: Math.max(
          0,
          Math.round(item.quantity * (item.pricing?.pricePerUnit ?? item.pricePerUnit ?? 0) * 100) / 100,
        ),
        category: item.product?.taxCategory?.trim() || labels.fallbackTaxCategory,
      }));
    }, [formProductItems]);

    const taxAddress = useMemo(
      () => ({
        country: deliveryAddress?.country,
        postalCode: deliveryAddress?.postalCode,
        state: deliveryAddress?.state,
        city: deliveryAddress?.city,
      }),
      [
        deliveryAddress?.city,
        deliveryAddress?.country,
        deliveryAddress?.postalCode,
        deliveryAddress?.state,
      ],
    );

    const taxRateLines = useMemo(
      () =>
        formProductItems.map((item) => ({
          id: `purchase-order-${item.productId}-${item.productVariantId ?? "legacy"}`,
          category: item.product?.taxCategory?.trim() || labels.fallbackTaxCategory,
        })),
      [formProductItems],
    );

    const taxRateLineKey = JSON.stringify(taxRateLines);
    const taxRateLinesRef = useRef(taxRateLines);
    taxRateLinesRef.current = taxRateLines;
    const taxLinesRef = useRef(taxLines);
    taxLinesRef.current = taxLines;

    useEffect(() => {
      taxCalculationRequest.invalidate();

      if (taxRateLineKey === "[]") {
        setSalesTax((prev) => (prev.status === "needs-address" && Object.keys(prev.rateByLine).length === 0 ? prev : { rateByLine: {}, status: "needs-address" }));
        return;
      }

      if (!calculateTaxApi) {
        setSalesTax((prev) => (prev.status === "unsupported" && Object.keys(prev.rateByLine).length === 0 ? prev : { rateByLine: {}, status: "unsupported" }));
        return;
      }

      const country = taxAddress.country?.trim().toUpperCase();
      const isUS = country === "US" || country === "USA" || country === "UNITED STATES";
      if (!isUS) {
        setSalesTax((prev) => (prev.status === "unsupported" && Object.keys(prev.rateByLine).length === 0 ? prev : { rateByLine: {}, status: "unsupported" }));
        return;
      }

      const postalCode = taxAddress.postalCode?.trim();
      const state = taxAddress.state?.trim();
      const city = taxAddress.city?.trim();
      if (!postalCode || !state || !city) {
        setSalesTax((prev) => (prev.status === "needs-address" && Object.keys(prev.rateByLine).length === 0 ? prev : { rateByLine: {}, status: "needs-address" }));
        return;
      }

      const requestId = taxCalculationRequest.begin();
      setSalesTax((prev) => (prev.status === "pending" ? prev : { rateByLine: {}, status: "pending" }));
      void calculateTaxApi({
        address: {
          postal_code: postalCode,
          state: getStateCode?.(state, taxAddress.country) ?? state,
          city,
        },
        lines: taxLinesRef.current,
      })
        .then((response) => {
          if (!taxCalculationRequest.isLatest(requestId)) return;
          const lineRates = Object.fromEntries(
            (response.lines ?? []).flatMap((line: any) => {
              const rate = Number(line.rate_pct);
              return line.rate_pct != null && Number.isFinite(rate) && rate >= 0
                ? [[line.id, rate]]
                : [];
            }),
          );
          const hasEveryLineRate = taxRateLinesRef.current.every(
            (line) => lineRates[line.id] != null,
          );
          setSalesTax({
            rateByLine: lineRates,
            status: hasEveryLineRate ? "ready" : "error",
          });
        })
        .catch(() => {
          if (!taxCalculationRequest.isLatest(requestId)) return;
          setSalesTax({ rateByLine: {}, status: "error" });
        });

      return () => taxCalculationRequest.invalidate();
    }, [
      calculateTaxApi,
      getStateCode,
      taxAddress.city,
      taxAddress.country,
      taxAddress.postalCode,
      taxAddress.state,
      taxCalculationRequest,
      taxRateLineKey,
    ]);

    const currentSalesTax = useMemo<{
      amount: number;
      byLine: Record<string, number>;
      status: typeof salesTax.status;
    }>(() => {
      if (!calculateTaxApi && manualTaxAmount != null) {
        return { amount: Math.max(0, manualTaxAmount), byLine: {}, status: "ready" };
      }
      const rateAvailableForEveryLine = taxLines.every(
        (line) => salesTax.rateByLine[line.id] != null,
      );
      const status =
        salesTax.status === "ready" && !rateAvailableForEveryLine
          ? "pending"
          : salesTax.status;
      if (status !== "ready") {
        return { amount: 0, byLine: {}, status };
      }

      const byLine: Record<string, number> = {};
      let total = 0;
      for (const line of taxLines) {
        const rate = salesTax.rateByLine[line.id];
        if (rate == null || !Number.isFinite(rate)) continue;
        const lineTax = roundPurchaseOrderAmount(line.amount * (rate / 100));
        byLine[line.id] = lineTax;
        total = roundPurchaseOrderAmount(total + lineTax);
      }
      return { amount: total, byLine, status: "ready" };
    }, [salesTax, taxLines, calculateTaxApi, manualTaxAmount]);

    useEffect(() => {
      onTaxChange?.(currentSalesTax.amount, currentSalesTax.status);
    }, [currentSalesTax.amount, currentSalesTax.status, onTaxChange]);

    const resetShippingAllocations = useCallback(
      (reason: string) => {
        if (!shippingCalculated && (!shippingAllocations || shippingAllocations.length === 0)) {
          return;
        }
        setShippingCalculated(false);
        setTotalPackagingCost(0);
        setOptimizationResult(null);

        const clearedItems = currentProductItems.current.map((item) => ({
          ...item,
          pickupAllocations: [],
        }));
        onProductItemsChange?.(clearedItems);
        onShippingChange?.([], 0);

        if (reason && !isView) {
          toast.info(reason);
        }
      },
      [isView, onProductItemsChange, onShippingChange, shippingAllocations, shippingCalculated],
    );

    useEffect(() => {
      if (isView) return;
      const currentPostalCode = normalizeAddressValue(deliveryAddress?.postalCode);
      const currentCity = normalizeAddressValue(deliveryAddress?.city);
      const currentState = normalizeAddressValue(deliveryAddress?.state);
      const currentCountry = normalizeAddressValue(deliveryAddress?.country);

      const addressActuallyChanged =
        (prevPostalCodeRef.current !== undefined &&
          currentPostalCode !== undefined &&
          prevPostalCodeRef.current !== currentPostalCode) ||
        (prevCityRef.current !== undefined &&
          currentCity !== undefined &&
          prevCityRef.current !== currentCity) ||
        (prevStateRef.current !== undefined &&
          currentState !== undefined &&
          prevStateRef.current !== currentState) ||
        (prevCountryRef.current !== undefined &&
          currentCountry !== undefined &&
          prevCountryRef.current !== currentCountry);

      if (addressActuallyChanged) {
        resetShippingAllocations(labels.deliveryAddressChangedNotice);
      }

      prevPostalCodeRef.current = currentPostalCode;
      prevCityRef.current = currentCity;
      prevStateRef.current = currentState;
      prevCountryRef.current = currentCountry;
    }, [
      deliveryAddress?.city,
      deliveryAddress?.country,
      deliveryAddress?.postalCode,
      deliveryAddress?.state,
      isView,
      labels,
      normalizeAddressValue,
      resetShippingAllocations,
    ]);

    useEffect(() => {
      if (isView) return;
      const currentIds = formProductItems
        .map((p) => `${p.productId}:${p.productVariantId ?? "legacy"}`)
        .sort()
        .join(",");

      const productListActuallyChanged =
        prevProductIdsRef.current !== "" &&
        prevProductIdsRef.current !== currentIds;

      if (productListActuallyChanged) {
        resetShippingAllocations(labels.productsChangedNotice);
      }

      prevProductCountRef.current = formProductItems.length;
      prevProductIdsRef.current = currentIds;
    }, [formProductItems, isView, labels, resetShippingAllocations]);

    const handleOpenPicker = useCallback(() => {
      if (onAddProduct) {
        onAddProduct();
      } else {
        setPickerOpen(true);
      }
    }, [onAddProduct]);

    const handleProductSelect = useCallback(
      (newProduct: unknown) => {
        const item = newProduct as PurchaseOrderProductItemForm;
        onProductItemsChange?.([...formProductItems, item]);
        setPickerOpen(false);
      },
      [formProductItems, onProductItemsChange],
    );

    const handleRemoveProduct = useCallback(
      (productId: number, productVariantId?: number) => {
        const nextItems = formProductItems.filter((item) => {
          if (productVariantId != null && item.productVariantId != null) {
            return !(
              item.productId === productId &&
              item.productVariantId === productVariantId
            );
          }
          return item.productId !== productId;
        });
        onProductItemsChange?.(nextItems);
      },
      [formProductItems, onProductItemsChange],
    );

    const handleUpdateProduct = useCallback(
      (
        productId: number,
        productVariantId: number | undefined,
        quantity: number,
        pricePerUnit: number,
      ) => {
        const nextItems = formProductItems.map((item) => {
          const isSame =
            productVariantId != null && item.productVariantId != null
              ? item.productId === productId &&
                item.productVariantId === productVariantId
              : item.productId === productId;
          return isSame ? { ...item, quantity, pricePerUnit } : item;
        });
        onProductItemsChange?.(nextItems);
      },
      [formProductItems, onProductItemsChange],
    );

    const canCalculateShipping = hasValidDeliveryAddress && formProductItems.length > 0;

    const totalShippingCost = useMemo(() => {
      if (propTotalShippingCost !== undefined && propTotalShippingCost !== null) {
        return propTotalShippingCost;
      }
      return 0;
    }, [propTotalShippingCost]);

    const handleCalculateShipping = useCallback(async () => {
      if (!canCalculateShipping) return;
      const requestId = shippingRequest.begin();
      setOptimizationResult(null);
      setShippingModalOpen(true);
      if (!calculateShippingApi) return;
      setShippingLoading(true);

      try {
        const requestData = {
          destinationAddress: deliveryAddress,
          deliveryPostcode: deliveryAddress?.postalCode || "",
          isCod: false,
          productQuantities: formProductItems.reduce<Record<number, number>>((quantities, item) => {
            quantities[item.productId] = (quantities[item.productId] ?? 0) + item.quantity;
            return quantities;
          }, {}),
          productLines: formProductItems.map((item) => ({
            productId: item.productId,
            productVariantId: item.productVariantId,
            quantity: item.quantity,
            unitWeightKgs: item.variant?.weightKgs ?? item.product?.weightKgs,
            lengthCm: item.variant?.length ?? item.product?.length,
            breadthCm: item.variant?.breadth ?? item.product?.breadth,
            heightCm: item.variant?.height ?? item.product?.height,
            packageWeightKgs: item.variant?.packageWeightKgs ?? item.product?.packageWeightKgs,
            packageLength: item.variant?.packageLength ?? item.product?.packageLength,
            packageBreadth: item.variant?.packageBreadth ?? item.product?.packageBreadth,
            packageHeight: item.variant?.packageHeight ?? item.product?.packageHeight,
          })),
          items: formProductItems.map((item) => ({
            productId: item.productId,
            productVariantId: item.productVariantId,
            quantity: item.quantity,
            title: item.productTitle ?? item.title,
            sku: item.sku,
            brand: item.brand,
            variantLabel: item.variant?.sizeLabel,
            unitWeightKgs: item.variant?.weightKgs ?? item.product?.weightKgs ?? 0,
            lengthCm: item.variant?.length ?? item.product?.length,
            breadthCm: item.variant?.breadth ?? item.product?.breadth,
            heightCm: item.variant?.height ?? item.product?.height,
            packageWeightKgs: item.variant?.packageWeightKgs ?? item.product?.packageWeightKgs,
            packageLength: item.variant?.packageLength ?? item.product?.packageLength,
            packageBreadth: item.variant?.packageBreadth ?? item.product?.packageBreadth,
            packageHeight: item.variant?.packageHeight ?? item.product?.packageHeight,
            mainImageUrl: item.images?.[0]?.url,
            product: item.product,
            variant: item.variant,
            images: item.images,
          })),
        };
        const result = (await calculateShippingApi(requestData)) as SelectedShippingResult["optimizationResult"];
        if (!shippingRequest.isLatest(requestId)) return;
        setOptimizationResult(result);
      } catch {
        if (shippingRequest.isLatest(requestId)) {
          toast.error(labels.shippingCalculationError);
        }
      } finally {
        if (shippingRequest.isLatest(requestId)) setShippingLoading(false);
      }
    }, [
      calculateShippingApi,
      canCalculateShipping,
      deliveryAddress,
      formProductItems,
      labels,
      shippingRequest,
    ]);

    const closeShippingModal = useCallback(() => {
      shippingRequest.invalidate();
      setShippingModalOpen(false);
      setOptimizationResult(null);
    }, [shippingRequest]);

    const handleShippingConfirm = useCallback(
      (result: SelectedShippingResult) => {
        if (!result.optimizationResult.shipments) {
          toast.error(labels.noShipmentsError);
          return;
        }

        const productAllocationsMap: Record<
          string,
          NonNullable<PurchaseOrderProductItemForm["pickupAllocations"]>
        > = {};

        const allocations = result.optimizationResult.shipments.map(
          (shipment, shipmentIndex) => {
            const selectedCourier = result.courierSelections.get(shipmentIndex);
            const locationId = shipment.pickupLocation?.pickupLocationId || 0;
            const locationName = shipment.pickupLocation?.addressNickName || "";

            return {
              pickupLocationId: locationId,
              locationName,
              pickupLocation: shipment.pickupLocation,
              postalCode: shipment.pickupLocation?.address?.postalCode || "",
              totalWeightKgs: shipment.totalWeightKgs,
              totalQuantity: shipment.totalQuantity,
              packagingCost: shipment.packagingCost,
              packagesUsed: shipment.packagesUsed,
              products: shipment.products,
              selectedCourier,
            };
          },
        );

        result.optimizationResult.shipments.forEach((shipment) => {
          const pickupLocation = shipment.pickupLocation;
          shipment.products.forEach((productAlloc) => {
            const lineKey = `${productAlloc.product.productId}:${productAlloc.productVariantId ?? "legacy"}`;
            if (!productAllocationsMap[lineKey]) {
              productAllocationsMap[lineKey] = [];
            }
            productAllocationsMap[lineKey].push({
              pickupLocationId: pickupLocation?.pickupLocationId || 0,
              locationName: pickupLocation?.addressNickName || "",
              allocatedQuantity: productAlloc.allocatedQuantity,
              availableStock: 0,
              totalPackagingCost: shipment.packagingCost,
            });
          });
        });

        const updatedFormItems = formProductItems.map((item) => ({
          ...item,
          pickupAllocations:
            productAllocationsMap[
              `${item.productId}:${item.productVariantId ?? "legacy"}`
            ] || [],
        }));

        onProductItemsChange?.(updatedFormItems);
        onShippingChange?.(allocations, result.totalShippingCost);
        setTotalPackagingCost(result.totalPackagingCost);
        setShippingCalculated(true);
        setShippingModalOpen(false);
        setOptimizationResult(null);
      },
      [formProductItems, labels, onProductItemsChange, onShippingChange],
    );

    const grandTotals: GrandTotals = useMemo(() => {
      return formProductItems.reduce(
        (accumulated, item) => {
          const amounts = getPurchaseOrderLineAmounts(item);
          accumulated.grossSubtotal = roundPurchaseOrderAmount(
            accumulated.grossSubtotal + amounts.grossSubtotal,
          );
          accumulated.discount = roundPurchaseOrderAmount(
            accumulated.discount + amounts.discountTotal,
          );
          accumulated.netSubtotal = roundPurchaseOrderAmount(
            accumulated.netSubtotal + amounts.netSubtotal,
          );
          accumulated.subtotal = accumulated.netSubtotal;
          accumulated.total = accumulated.netSubtotal;
          return accumulated;
        },
        {
          grossSubtotal: 0,
          subtotal: 0,
          netSubtotal: 0,
          discount: 0,
          packaging: 0,
          shipping: 0,
          total: 0,
        },
      );
    }, [formProductItems]);

    const SectionWrapper: React.ElementType = embedded ? AppBox : AppPaper;

    const summaryElement = (
      <GrandTotalSummary
                labels={grandTotalLabels}
                grandTotals={grandTotals}
                itemCount={formProductItems.length}
                taxAmount={currentSalesTax.amount}
                taxStatus={currentSalesTax.status}
                onCalculateShipping={handleCalculateShipping}
                canCalculateShipping={canCalculateShipping}
                shippingLoading={shippingLoading}
                totalPackagingCost={effectivePackagingCost}
                totalShippingCost={totalShippingCost}
                shippingCalculated={
                  shippingCalculated ||
                  packagingFee > 0 ||
                  (propTotalShippingCost !== undefined &&
                    propTotalShippingCost > 0) ||
                  Boolean(shippingAllocations && shippingAllocations.length > 0)
                }
                hasShippingData={
                  Boolean(
                    shippingAllocations && shippingAllocations.length > 0,
                  ) ||
                  packagingFee > 0 ||
                  (propTotalShippingCost !== undefined &&
                    propTotalShippingCost > 0)
                }
                serviceFee={serviceFee}
                onServiceFeeChange={onServiceFeeChange}
                currency={orderCurrency}
                isView={isView}
                disabled={disabled}
                card={!embedded && !summaryContainer}
                testId={`${testId}-totals`}
              />
    );

    return (
      <SectionWrapper
        className={embedded ? undefined : "product-items-section"}
        data-testid={testId}
        data-test-id={testId}
      >
        {!embedded && (
          <>
            <OpsText
              kind="subheader"
              label={labels.sectionTitle}
              className="product-items-section__section-title"
              data-testid={`${testId}-title`}
              data-test-id={`${testId}-title`}
            />
            <AppDivider className="product-items-section__divider" />
          </>
        )}

        {!isView &&
          (renderProductActions ? (
            renderProductActions({
              disabled,
              onAddProduct: handleOpenPicker,
              testId: `${testId}-actions`,
            })
          ) : (
            <ProductActionsSection
              disabled={disabled}
              onAddProduct={handleOpenPicker}
              label={labels.addProductLabel}
              testId={`${testId}-actions`}
            />
          ))}

        {renderProductPickerModal?.({
          open: pickerOpen,
          onClose: () => setPickerOpen(false),
          onProductSelect: handleProductSelect,
          selectedProductLines: formProductItems.map((item) => ({
            productId: item.productId,
            productVariantId: item.productVariantId,
          })),
          requiredCurrency,
          testId: `${testId}-product-picker-modal`,
        })}

        {renderShippingOptimizationModal ? renderShippingOptimizationModal({
          open: shippingModalOpen,
          onClose: closeShippingModal,
          optimizationResult,
          onConfirm: handleShippingConfirm,
          isLoading: shippingLoading,
          testId: `${testId}-shipping-allocation-modal`,
          productItems: formProductItems.map((item) => ({
            productId: item.productId,
            productVariantId: item.productVariantId,
            variantLabel: item.variant?.sizeLabel,
            title: item.productTitle ?? labels.unknownProductLabel,
            sku: item.sku,
            brand: item.brand,
            quantity: item.quantity,
            unitWeightKgs: item.variant?.weightKgs ?? item.product?.weightKgs ?? 0,
            lengthCm: item.variant?.length ?? item.product?.length,
            breadthCm: item.variant?.breadth ?? item.product?.breadth,
            heightCm: item.variant?.height ?? item.product?.height,
            packageWeightKgs: item.variant?.packageWeightKgs ?? item.product?.packageWeightKgs,
            packageLength: item.variant?.packageLength ?? item.product?.packageLength,
            packageBreadth: item.variant?.packageBreadth ?? item.product?.packageBreadth,
            packageHeight: item.variant?.packageHeight ?? item.product?.packageHeight,
            currency: item.currency,
            mainImageUrl: item.images?.[0]?.url,
            product: item.product,
            variant: item.variant,
            images: item.images,
          })),
          deliveryPostcode: deliveryAddress?.postalCode || "",
          deliveryAddress,
          isCod: false,
          onCalculateCustom: calculateShippingApi
            ? (data, carrierConfiguration) => calculateShippingApi(data, carrierConfiguration)
            : undefined,
          getAllocationInventory: getAllocationInventoryApi,
          autoFetchCarriers: true,
          currency: orderCurrency,
          serviceFee,
          onServiceFeeChange,
          orderTotals: {
            productsSubtotal: grandTotals.grossSubtotal,
            discount: grandTotals.discount,
            packaging: effectivePackagingCost,
            shipping: totalShippingCost,
            tax: currentSalesTax.amount,
            total: grandTotals.subtotal + effectivePackagingCost + totalShippingCost + serviceFee + currentSalesTax.amount,
          },
        }) : (
          <OpsModalWithTabs
            open={shippingModalOpen}
            onClose={closeShippingModal}
            labels={{
              ...(labels.productItemLabels.imageGalleryLabels ?? DEFAULT_IMAGE_GALLERY_LABELS),
              galleryTitle: "Shipping allocation",
              modalTabsAriaLabel: "Shipping allocation methods",
              closeModalLabel: "Close shipping allocation",
            }}
            title="Shipping allocation"
            subtitle="Connect shipping and allocation data to review shipment options."
            closeButtonLabel="Close shipping allocation"
            maxWidth="xl"
            tabs={[
              {
                id: "automated",
                label: <span className="product-details-gallery__variant-label"><span className="product-details-gallery__variant-preview-fallback" aria-hidden="true"><LocalShippingOutlinedIcon fontSize="small" /></span><span className="product-details-gallery__variant-text"><span className="product-details-gallery__variant-size">Automated Allocation</span></span></span>,
                content: <div style={{ padding: "20px 24px" }}><p role="status">{shippingLoading
                  ? "Calculating automated allocation…"
                  : optimizationResult?.shipments?.length
                    ? `${optimizationResult.shipments.length} automated shipment options are ready.`
                    : "Connect a shipping quote service to show automated fulfillment shipments."}</p></div>,
              },
              {
                id: "custom",
                label: <span className="product-details-gallery__variant-label"><span className="product-details-gallery__variant-preview-fallback" aria-hidden="true"><TuneOutlinedIcon fontSize="small" /></span><span className="product-details-gallery__variant-text"><span className="product-details-gallery__variant-size">Custom Allocation</span></span></span>,
                content: <div style={{ padding: "20px 24px" }}><p>Provide pickup location and package data to enable custom shipment allocation.</p></div>,
              },
            ]}
          />
        )}

        <AppBox className="product-items-section__product-list-container" data-testid={`${testId}-product-list`} data-test-id={`${testId}-product-list`}>
          {formProductItems.length === 0 ? (
            <AppBox
              className="product-items-section__empty-state"
              data-testid={`${testId}-empty-state`}
              data-test-id={`${testId}-empty-state`}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                py: 4,
                px: 2,
                width: "100%",
              }}
            >
              <ProductIcon
                className="product-items-section__empty-icon"
                sx={{ fontSize: 32, mb: 1, color: "#62756d" }}
              />
              <OpsText
                kind="body"
                align="center"
                sx={{ textAlign: "center", fontWeight: 600, color: "#192b31", mb: 0.5 }}
                data-testid={`${testId}-empty-title`}
                data-test-id={`${testId}-empty-title`}
              >
                {labels.emptyStateTitle}
              </OpsText>
              {!isView && (
                <OpsText
                  kind="secondary"
                  align="center"
                  sx={{ textAlign: "center", color: "#62756d", maxWidth: 460 }}
                  data-testid={`${testId}-empty-description`}
                  data-test-id={`${testId}-empty-description`}
                >
                  {labels.emptyStateDescription}
                </OpsText>
              )}
            </AppBox>
          ) : (
            <AppBox className="product-items-section__product-list product-items-section__product-list--spaced" data-testid={`${testId}-line-items`} data-test-id={`${testId}-line-items`}>
              <ProductItemCard
                items={formProductItems}
                testId={`${testId}-item-cards`}
                shippingAddress={deliveryAddress}
                labels={labels.productItemLabels}
                productDetailsLabels={productDetailsLabels}
                inventoryDialog={inventoryDialog}
                isView={isView}
                disabled={disabled}
                onRemoveProduct={handleRemoveProduct}
                onUpdateProduct={handleUpdateProduct}
                onTaxChange={onTaxChange}
                taxAmount={currentSalesTax.amount}
                taxPending={currentSalesTax.status === "pending"}
                taxMessage={
                  currentSalesTax.status === "needs-address"
                    ? labels.zipCodeRequiredTaxMessage
                    : currentSalesTax.status === "unsupported"
                      ? labels.unsupportedDestinationTaxMessage
                      : currentSalesTax.status === "error"
                        ? labels.taxEstimateUnavailableMessage
                        : undefined
                }
              />
            </AppBox>
          )}
          {summaryContainer !== undefined
            ? summaryContainer && createPortal(summaryElement, summaryContainer)
            : formProductItems.length > 0 && summaryElement}
        </AppBox>
      </SectionWrapper>
    );
  },
);

ProductItemsSection.displayName = "ProductItemsSection";

export default ProductItemsSection;
