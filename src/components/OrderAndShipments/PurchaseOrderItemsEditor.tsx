import { useCallback, useEffect, useMemo } from "react";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { OpsModal } from "../Dialog/OpsModal";
import type { ProductPickerProduct } from "../Products/ProductPickerCard";
import { ProductSearchCard } from "../Products/ProductSearchCard";
import { ProductItemsSection, type ProductItemsSectionProps, type PurchaseOrderProductItemForm } from "../Products/ProductItemsSection";
import { getPurchaseOrderLineAmounts, roundPurchaseOrderAmount } from "../Products/ProductItemCard";
import { purchaseOrderItemsLabels, purchaseOrderTotalLabels, sampleProductSubDetailsLabels } from "./utils/purchaseOrderItemLabels";
import { defaultCalculateTaxApi } from "./utils/orderSummaryHelper";
import type { AddEditPurchaseOrderValues, AddEditPurchaseOrderProduct } from "./AddEditPurchaseOrder";

export type PurchaseOrderItemsIntegration = Pick<ProductItemsSectionProps, "calculateShippingApi" | "calculateTaxApi" | "renderShippingOptimizationModal" | "getAllocationInventoryApi" | "getCurrencyForCountry" | "getStateCode" | "renderProductPickerModal">;

export function PurchaseOrderItemsEditor({ form, disabled, catalog, integration, summaryContainer }: { summaryContainer: HTMLElement | null; form: UseFormReturn<AddEditPurchaseOrderValues>; disabled: boolean; catalog: readonly ProductPickerProduct[]; integration?: PurchaseOrderItemsIntegration }): JSX.Element {
  const currency = useWatch({ control: form.control, name: "currency" });
  const address = useWatch({ control: form.control, name: "deliveryAddress" });
  const summary = useWatch({ control: form.control, name: "orderSummary" });
  const products = useWatch({ control: form.control, name: "products" }) ?? [];
  const items = useMemo(() => products.map((p): PurchaseOrderProductItemForm => ({
    ...p.itemDetails,
    productId: p.productId ?? 0,
    productTitle: p.title,
    title: p.title,
    brand: p.brand,
    sku: p.sku,
    variantLabel: p.variant,
    quantity: p.quantity,
    pricePerUnit: p.unitPrice,
    currency: p.itemDetails?.currency ?? currency,
    images: (p as any).images ?? p.itemDetails?.images,
    product: (p as any).product ?? p.itemDetails?.product,
    variant: (p as any).variantDetails ?? (typeof (p as any).variant === "object" ? (p as any).variant : undefined) ?? p.itemDetails?.variant,
  })), [products, currency]);
  const update = useCallback((next: PurchaseOrderProductItemForm[]) => {
    const values: AddEditPurchaseOrderProduct[] = next.map(item => ({
      productId: item.productId,
      title: item.productTitle ?? item.title ?? "",
      sku: item.sku ?? item.variant?.sku ?? "",
      brand: item.brand,
      variant: item.variantLabel ?? [item.variant?.sizeLabel, item.variant?.colorLabel].filter(Boolean).join(" / "),
      quantity: item.quantity,
      unitPrice: item.pricing?.pricePerUnit ?? item.pricePerUnit ?? 0,
      lineTotal: roundPurchaseOrderAmount(getPurchaseOrderLineAmounts(item).netSubtotal),
      images: item.images,
      itemDetails: item,
      product: (item as any).product,
    }));
    form.setValue("products", values, { shouldDirty: true, shouldValidate: true });
  }, [form]);
  const onShippingChange = useCallback((allocations: any, cost: any) => {
    form.setValue("shippingAllocations", allocations, { shouldDirty: true });
    form.setValue("orderSummary.packagingFee", roundPurchaseOrderAmount((allocations ?? []).reduce((sum: number, allocation: { packagingCost?: number }) => sum + (allocation.packagingCost ?? 0), 0)), { shouldDirty: true });
    form.setValue("orderSummary.totalShipping", cost ?? 0, { shouldDirty: true });
  }, [form]);
  const onServiceFeeChange = useCallback((fee: number) => {
    form.setValue("orderSummary.serviceFee", fee, { shouldDirty: true });
  }, [form]);
  const setTax = useCallback((amount: number, status: string) => {
    if (status === "ready") {
      const current = form.getValues("orderSummary.gstAmount");
      if (current !== amount) {
        form.setValue("orderSummary.gstAmount", amount, { shouldDirty: true });
      }
    }
  }, [form]);
  const shippingAllocations = useWatch({ control: form.control, name: "shippingAllocations" });

  const packagingFee = summary?.packagingFee ?? 0;
  const totalShipping = summary?.totalShipping ?? 0;
  const serviceFee = summary?.serviceFee ?? 0;
  const gstAmount = summary?.gstAmount ?? 0;
  const productsSubtotal = summary?.productsSubtotal ?? 0;
  const totalDiscount = summary?.totalDiscount ?? 0;
  const grandTotal = summary?.grandTotal ?? 0;
  const pendingAmount = summary?.pendingAmount ?? 0;

  useEffect(() => {
    const amounts = items.map(getPurchaseOrderLineAmounts);
    const subtotal = roundPurchaseOrderAmount(amounts.reduce((sum, line) => sum + line.grossSubtotal, 0));
    const discount = roundPurchaseOrderAmount(amounts.reduce((sum, line) => sum + line.discountTotal, 0));
    const total = roundPurchaseOrderAmount(subtotal - discount + packagingFee + totalShipping + serviceFee + gstAmount);

    const hasChanges =
      productsSubtotal !== subtotal ||
      totalDiscount !== discount ||
      grandTotal !== total ||
      summary?.currency !== currency;

    if (hasChanges) {
      const alreadyPaid = Math.max(0, grandTotal - pendingAmount);
      const newPending = Math.max(0, roundPurchaseOrderAmount(total - alreadyPaid));
      form.setValue("orderSummary", {
        ...summary,
        productsSubtotal: subtotal,
        totalDiscount: discount,
        packagingFee,
        totalShipping,
        serviceFee,
        gstAmount,
        grandTotal: total,
        pendingAmount: newPending,
        currency: currency ?? "USD",
      }, { shouldDirty: false });
    }
  }, [items, packagingFee, totalShipping, serviceFee, gstAmount, productsSubtotal, totalDiscount, grandTotal, pendingAmount, currency, form]);
  const resolvedCalculateTaxApi = integration?.calculateTaxApi ?? defaultCalculateTaxApi;

  return <Controller name="products" control={form.control} render={({ fieldState }) => <>
    <ProductItemsSection currency={currency} summaryContainer={summaryContainer} labels={purchaseOrderItemsLabels} grandTotalLabels={purchaseOrderTotalLabels} productDetailsLabels={sampleProductSubDetailsLabels} embedded disabled={disabled} productItems={items} onProductItemsChange={update} deliveryAddress={address} shippingAllocations={shippingAllocations} onShippingChange={onShippingChange} onTaxChange={setTax} calculateTaxApi={resolvedCalculateTaxApi} packagingFee={summary?.packagingFee} totalShippingCost={summary?.totalShipping} serviceFee={summary?.serviceFee} onServiceFeeChange={onServiceFeeChange} {...integration}
      renderProductPickerModal={integration?.renderProductPickerModal ?? (({ open, onClose, onProductSelect, selectedProductLines, requiredCurrency }) => {
        const currencyCatalog = requiredCurrency
          ? catalog.filter((p) => p.currency === requiredCurrency)
          : [...catalog];

        const searchCatalogApi = async (
          query: string,
          options?: { page?: number; limit?: number },
        ) => {
          const normalizedSearch = query.trim().toLocaleLowerCase();
          const page = Math.max(1, options?.page ?? 1);
          const limit = Math.max(1, options?.limit ?? 12);
          const matchingProducts = normalizedSearch
            ? currencyCatalog.filter((product) => {
                const variantSkus = Array.isArray(product.variants)
                  ? product.variants.map((variant) => variant?.sku)
                  : [];
                return [product.title, product.brand, product.sku, ...variantSkus]
                  .some((value) => String(value ?? "").toLocaleLowerCase().includes(normalizedSearch));
              })
            : currencyCatalog;
          const offset = (page - 1) * limit;
          return {
            products: matchingProducts.slice(offset, offset + limit),
            total: matchingProducts.length,
          };
        };

        const suggestionsCatalogApi = async (query: string) => {
          const normalized = query.trim().toLocaleLowerCase();
          if (!normalized) {
            return { query, queries: [], products: [], categories: [] };
          }
          const matched = currencyCatalog.filter((product) => {
            const variantSkus = Array.isArray(product.variants)
              ? product.variants.map((variant) => variant?.sku)
              : [];
            return [product.title, product.brand, product.sku, ...variantSkus]
              .some((value) => String(value ?? "").toLocaleLowerCase().includes(normalized));
          });
          return {
            query,
            queries: Array.from(new Set(matched.map((p) => p.title))).slice(0, 5),
            products: matched.slice(0, 3).map((p) => ({
              productId: p.productId,
              title: p.title,
              brand: p.brand,
              price: p.price,
              currency: p.currency,
              thumbnail: p.images?.[0]?.url,
            })),
            categories: [],
          };
        };

        return <OpsModal open={open} onClose={onClose} title="Add products" closeButtonLabel="Close product picker" maxWidth={false} fullWidth PaperProps={{ style: { width: "90vw", maxWidth: "90vw", height: "90vh", maxHeight: "90vh" } }}>
          <div style={{ padding: 24, height: "100%", overflowY: "auto", boxSizing: "border-box" }}>
            {open && (
              <ProductSearchCard
                key={requiredCurrency ?? "all"}
                variant="card"
                disabledBgCard
                testId="purchase-order-product-search"
                pageSize={12}
                placeholder="Search by product name, brand, or SKU… (press Enter ↵ or click Search)"
                searchApi={searchCatalogApi}
                suggestionsApi={suggestionsCatalogApi}
                selectedProductLines={selectedProductLines}
                onAddProduct={(product, variantId, quantity, price) => {
                  const variant = product.variants.find((v) => v.productVariantId === variantId);
                  onProductSelect({
                    productId: product.productId,
                    productVariantId: variantId,
                    productTitle: product.title,
                    title: product.title,
                    variantLabel: [variant?.sizeLabel, variant?.colorLabel, variant?.packagingLabel].filter(Boolean).join(" / "),
                    sku: variant?.sku ?? product.sku ?? "",
                    brand: product.brand,
                    currency: variant?.currency ?? product.currency,
                    quantity: quantity ?? 1,
                    pricePerUnit: price ?? 0,
                    discount: variant?.discount ?? product.discount ?? 0,
                    isDiscountPercent: variant?.isDiscountPercent ?? product.isDiscountPercent ?? false,
                    images: product.images,
                    product,
                    variant,
                  });
                }}
              />
            )}
          </div>
        </OpsModal>;
      })} />
    {fieldState.error?.message && <p role="alert">{fieldState.error.message}</p>}
  </>} />;
}
