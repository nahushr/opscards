import { useMemo } from "react";
import {
  OrderGrid,
  PurchaseOrderGrid,
  ViewProductDetails,
  type ViewProductDetailsData,
} from "@simplishelf/opscards";
import { mockOrderService } from "../../../mockservices/mockOrderService";
import { mockPurchaseOrderService } from "../../../mockservices/mockPurchaseOrderService";
import { viewProductDetailsProps } from "../data/viewproductdetails-data";

export default function ViewProductDetailsExample(): JSX.Element {
  const product = viewProductDetailsProps.data as ViewProductDetailsData;
  const variants = product.variants ?? [];

  const { relatedPurchaseOrders, relatedOrders } = useMemo(() => {
    const injectVariant = (row: Record<string, any>, idx: number) => {
      const variant = variants[idx % Math.max(1, variants.length)];
      if (!variant) return row;

      const variantLineItem = {
        productId: product.productId,
        productVariantId: variant.productVariantId,
        sku: variant.sku,
        title: product.title,
        productTitle: product.title,
        variantLabel: [variant.sizeLabel, variant.colorLabel].filter(Boolean).join(" · "),
        sizeLabel: variant.sizeLabel,
        colorLabel: variant.colorLabel,
        color: variant.color,
        quantity: 2 + (idx % 5),
        unitPrice: variant.price ?? 0,
        price: variant.price ?? 0,
        currency: variant.currency ?? "USD",
        imageUrl: variant.images?.[0]?.url,
      };

      const existingProducts = Array.isArray(row.products) ? row.products : [];
      const existingItems = Array.isArray(row.items) ? row.items : [];
      const hasVariant = [...existingProducts, ...existingItems].some(
        (item: any) =>
          String(item?.productVariantId ?? "") === String(variant.productVariantId ?? ""),
      );

      return {
        ...row,
        products: hasVariant ? existingProducts : [variantLineItem, ...existingProducts],
        items: hasVariant ? existingItems : [variantLineItem, ...existingItems],
      };
    };

    const poRows = mockPurchaseOrderService
      .getAllRowsSnapshot()
      .slice(0, 8)
      .map((row, idx) => injectVariant(row as Record<string, any>, idx));

    const orderRows = mockOrderService
      .getAllRowsSnapshot()
      .slice(0, 8)
      .map((row, idx) => injectVariant(row as Record<string, any>, idx));

    return { relatedPurchaseOrders: poRows, relatedOrders: orderRows };
  }, [product, variants]);

  return (
    <ViewProductDetails
      {...viewProductDetailsProps}
      purchaseOrdersContent={
        <PurchaseOrderGrid
          rows={relatedPurchaseOrders}
          showActionsColumn={false}
          checkboxSelection={false}
          embedded
          embeddedFrame={false}
          workspacePadding="none"
          columnHeaderHeight={72}
          autoSizeColumns={false}
          disableExport={false}
          disableViews={false}
          defaultViewsOpen={false}
          toolbarFeatures={["views", "filter", "columns", "density", "export", "reset"]}
          height={760}
          minHeight={680}
          gridKey="view-product-related-purchase-orders"
          dataTestId="view-product-related-purchase-orders"
        />
      }
      ordersContent={
        <OrderGrid
          rows={relatedOrders}
          showActionsColumn={false}
          checkboxSelection={false}
          embedded
          embeddedFrame={false}
          workspacePadding="none"
          columnHeaderHeight={72}
          autoSizeColumns={false}
          disableExport={false}
          disableViews={false}
          defaultViewsOpen={false}
          toolbarFeatures={["views", "filter", "columns", "density", "export", "reset"]}
          height={760}
          minHeight={680}
          gridKey="view-product-related-orders"
          dataTestId="view-product-related-orders"
        />
      }
    />
  );
}
