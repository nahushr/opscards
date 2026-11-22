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
import { GrandTotalSummary } from "../Order/GrandTotalSummary";
import type { GrandTotalSummaryLabels } from "../Order/GrandTotalSummary";
import {
  ProductItemCard,
  getPurchaseOrderLineAmounts,
  roundPurchaseOrderAmount,
  type PurchaseOrderLineItemData,
  type ProductItemCardLabels,
} from "./ProductItemCard";
import type { ProductSubDetailsComponentLabels } from "./ProductSubDetailsComponent";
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
  labels: ProductItemsSectionLabels;
  grandTotalLabels: GrandTotalSummaryLabels;
  productItems: any[];
  productDetailsLabels: ProductSubDetailsComponentLabels;
  onProductItemsChange?: (items: any[]) => void;
  embedded?: boolean;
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
  }) => ReactNode;
  renderShippingOptimizationModal?: (props: {
    open: boolean;
    onClose: () => void;
    optimizationResult: any;
    onConfirm: (result: SelectedShippingResult) => void;
    isLoading: boolean;
    productItems: Array<{
      productId: number;
      productVariantId?: number;
      variantLabel?: string;
      title: string;
      quantity: number;
      unitWeightKgs: number;
      currency?: string;
      mainImageUrl?: string;
    }>;
    deliveryPostcode: string;
    deliveryAddress?: ProductItemsDeliveryAddress;
    isCod: boolean;
    onCalculateCustom?: (data: unknown) => Promise<unknown>;
    currency?: string;
  }) => ReactNode;
  calculateShippingApi?: (data: any) => Promise<any>;
  calculateTaxApi?: (data: any) => Promise<any>;
  getCurrencyForCountry?: (country?: string) => string | undefined;
  getStateCode?: (state: string, country?: string) => string | undefined;
}

export interface ProductItemsSectionLabels {
  sectionTitle: string;
  addProductLabel: string;
  unknownProductLabel: string;
  emptyStateTitle: string;
  emptyStateDescription: string;
  deliveryAddressChangedNotice: string;
  productsChangedNotice: string;
  shippingCalculationError: string;
  noShipmentsError: string;
  zipCodeRequiredTaxMessage: string;
  unsupportedDestinationTaxMessage: string;
  taxEstimateUnavailableMessage: string;
  fallbackTaxCategory: string;
  productItemLabels: ProductItemCardLabels;
}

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
  return { begin, isLatest, invalidate };
};

export const ProductItemsSection = memo(
  ({
    labels,
    grandTotalLabels,
    productItems = [],
    productDetailsLabels,
    onProductItemsChange,
    embedded = false,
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
    calculateTaxApi,
    getCurrencyForCountry,
    getStateCode,
  }: ProductItemsSectionProps): JSX.Element => {
    const normalizeAddressValue = useCallback((value?: string) => {
      const trimmed = value?.trim();
      return trimmed ? trimmed : undefined;
    }, []);

    const [pickerOpen, setPickerOpen] = useState(false);
    const [expandedProductId, setExpandedProductId] = useState<string | null>(
      null,
    );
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
      formProductItems.find((item) => item.currency)?.currency;

    const taxLines = useMemo(() => {
      return formProductItems.map((item) => ({
        id: `purchase-order-${item.productId}-${item.productVariantId ?? "legacy"}`,
        amount: Math.max(
          0,
          Math.round(item.quantity * item.pricePerUnit * 100) / 100,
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
        setSalesTax({ rateByLine: {}, status: "needs-address" });
        return;
      }

      if (!calculateTaxApi) {
        setSalesTax({ rateByLine: {}, status: "ready" });
        return;
      }

      const country = taxAddress.country?.trim().toUpperCase();
      const isUS = country === "US" || country === "USA" || country === "UNITED STATES";
      if (!isUS) {
        setSalesTax({ rateByLine: {}, status: "unsupported" });
        return;
      }

      const postalCode = taxAddress.postalCode?.trim();
      const state = taxAddress.state?.trim();
      const city = taxAddress.city?.trim();
      if (!postalCode || !state || !city) {
        setSalesTax({ rateByLine: {}, status: "needs-address" });
        return;
      }

      const requestId = taxCalculationRequest.begin();
      setSalesTax({ rateByLine: {}, status: "pending" });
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
      taxAddress,
      taxCalculationRequest,
      taxRateLineKey,
    ]);

    const currentSalesTax = useMemo<{
      amount: number;
      byLine: Record<string, number>;
      status: typeof salesTax.status;
    }>(() => {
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
    }, [salesTax, taxLines]);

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

    const canCalculateShipping =
      hasValidDeliveryAddress && formProductItems.length > 0;

    const totalShippingCost = useMemo(() => {
      if (propTotalShippingCost !== undefined && propTotalShippingCost !== null) {
        return propTotalShippingCost;
      }
      return 0;
    }, [propTotalShippingCost]);

    const handleCalculateShipping = useCallback(async () => {
      if (!canCalculateShipping || !calculateShippingApi) return;
      const requestId = shippingRequest.begin();
      setShippingLoading(true);

      try {
        const requestData = {
          destinationAddress: deliveryAddress,
          items: formProductItems.map((item) => ({
            productId: item.productId,
            productVariantId: item.productVariantId,
            quantity: item.quantity,
          })),
        };
        const result = (await calculateShippingApi(requestData)) as SelectedShippingResult["optimizationResult"];
        if (!shippingRequest.isLatest(requestId)) return;
        setOptimizationResult(result);
        setShippingModalOpen(true);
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
              postalCode: shipment.pickupLocation?.address?.postalCode || "",
              totalWeightKgs: shipment.totalWeightKgs,
              totalQuantity: shipment.totalQuantity,
              packagingCost: shipment.packagingCost,
              packagesUsed: shipment.packagesUsed,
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

    return (
      <SectionWrapper
        className={embedded ? undefined : "product-items-section"}
      >
        {!embedded && (
          <>
            <OpsText
              kind="subheader"
              label={labels.sectionTitle}
              className="product-items-section__section-title"
            />
            <AppDivider className="product-items-section__divider" />
          </>
        )}

        {!isView &&
          (renderProductActions ? (
            renderProductActions({
              disabled,
              onAddProduct: handleOpenPicker,
            })
          ) : (
            <ProductActionsSection
              disabled={disabled}
              onAddProduct={handleOpenPicker}
              label={labels.addProductLabel}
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
        })}

        {renderShippingOptimizationModal?.({
          open: shippingModalOpen,
          onClose: () => {
            shippingRequest.invalidate();
            setShippingModalOpen(false);
            setOptimizationResult(null);
          },
          optimizationResult,
          onConfirm: handleShippingConfirm,
          isLoading: shippingLoading,
          productItems: formProductItems.map((item) => ({
            productId: item.productId,
            productVariantId: item.productVariantId,
            variantLabel: item.variant?.sizeLabel,
            title: item.productTitle ?? labels.unknownProductLabel,
            quantity: item.quantity,
            unitWeightKgs: item.variant?.weightKgs ?? item.product?.weightKgs ?? 0,
            currency: item.currency,
            mainImageUrl: item.images?.[0]?.url,
          })),
          deliveryPostcode: deliveryAddress?.postalCode || "",
          deliveryAddress,
          isCod: false,
          currency: orderCurrency,
        })}

        <AppBox className="product-items-section__product-list-container">
          {formProductItems.length === 0 ? (
            <AppBox className="product-items-section__empty-state">
              <ProductIcon className="product-items-section__empty-icon" />
              <OpsText kind="body">{labels.emptyStateTitle}</OpsText>
              {!isView && (
                <OpsText kind="secondary">
                  {labels.emptyStateDescription}
                </OpsText>
              )}
            </AppBox>
          ) : (
            <AppBox className="product-items-section__product-list product-items-section__product-list--spaced">
              {formProductItems.map((item) => {
                const lineKey = `${item.productId}:${item.productVariantId ?? "legacy"}`;
                const isExpanded = expandedProductId === lineKey;

                return (
                  <ProductItemCard
                    key={lineKey}
                    item={item}
                    labels={labels.productItemLabels}
                    productDetailsLabels={productDetailsLabels}
                    isExpanded={isExpanded}
                    isView={isView}
                    disabled={disabled}
                    onToggleExpand={() =>
                      setExpandedProductId(isExpanded ? null : lineKey)
                    }
                    onRemove={() =>
                      handleRemoveProduct(item.productId, item.productVariantId)
                    }
                    onUpdateProduct={handleUpdateProduct}
                    taxAmount={
                      currentSalesTax.byLine[
                        `purchase-order-${item.productId}-${item.productVariantId ?? "legacy"}`
                      ]
                    }
                    taxRatePercent={
                      salesTax.rateByLine[
                        `purchase-order-${item.productId}-${item.productVariantId ?? "legacy"}`
                      ]
                    }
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
                );
              })}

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
              />
            </AppBox>
          )}
        </AppBox>
      </SectionWrapper>
    );
  },
);

ProductItemsSection.displayName = "ProductItemsSection";

export default ProductItemsSection;
