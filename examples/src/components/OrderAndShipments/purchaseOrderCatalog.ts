import type { ProductPickerProduct } from "@simplishelf/opscards";
import { fetchProducts } from "../../mockservices/mockProductService";

/**
 * Full catalog for AddEditPurchaseOrder backed by mockProductService
 * so every product and variant carries complete details (specifications,
 * policies, dimensions, inventory locations, and discounts).
 */
export const purchaseOrderSampleCatalog: ProductPickerProduct[] = fetchProducts({
  start: 0,
  end: 300,
}).map((product) => {
  const firstVariantImages = product.variants[0]?.images;
  const imageEntries = firstVariantImages
    ? Object.entries(firstVariantImages)
        .filter(([, url]) => Boolean(url))
        .map(([label, url]) => ({ url, label }))
    : [];
  const fallbackMain = product.mainImageUrl ?? product.mainImage;
  const images =
    imageEntries.length > 0
      ? imageEntries
      : fallbackMain
        ? [{ url: fallbackMain, label: "Main photo" }]
        : [];

  return {
    ...(product as unknown as Omit<ProductPickerProduct, "images" | "variants">),
    productId: product.productId,
    title: product.title,
    currency: product.currency || product.variants[0]?.currency || "USD",
    brand: product.brand,
    images,
    variants: product.variants.map((variant) => ({
      ...(variant as unknown as ProductPickerProduct["variants"][number]),
      productVariantId: variant.productVariantId,
      sku: variant.sku,
      price: variant.price,
      currency: variant.currency || product.currency || "USD",
      availableQuantity: variant.availableQuantity ?? 0,
    })),
  };
});
