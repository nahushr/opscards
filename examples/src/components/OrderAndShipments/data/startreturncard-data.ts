import type { StartReturnCardProps } from "@simplishelf/opscards";
import { fetchProducts } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const sampleReturnProducts = fetchProducts({ start: 0, end: 8 });

export const startReturnCardProps: StartReturnCardProps = {
  orderNumber: "PO-1001",
  currency: "USD",
  items: sampleReturnProducts.map((product, index) => {
    const primaryVariant = product.variants[0];
    const galleryImages = Array.isArray(product.images)
      ? product.images.map((img) => ({ src: img.url, alt: img.label }))
      : [];
    return {
      key: `${product.productId}-${primaryVariant?.productVariantId ?? index}`,
      productId: product.productId,
      productVariantId: primaryVariant?.productVariantId,
      title: product.title,
      brand: product.brand,
      variantLabel: [primaryVariant?.sizeLabel, primaryVariant?.colorLabel].filter(Boolean).join(" · ") || undefined,
      sizeLabel: primaryVariant?.sizeLabel,
      colorLabel: primaryVariant?.colorLabel,
      color: primaryVariant?.color,
      packagingLabel: primaryVariant?.packagingLabel ?? product.packagingType,
      upc: primaryVariant?.upc ?? product.upc,
      sku: primaryVariant?.sku ?? product.sku,
      images: galleryImages,
      orderedQuantity: 3 + (index % 4),
      unitPrice: Number(primaryVariant?.price ?? product.price ?? 45),
    };
  }),
  onSubmit: (data) => logToShowcaseConsole(`[StartReturnCard] ${JSON.stringify(data)}`),
};
