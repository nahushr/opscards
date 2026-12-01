import type { ProductPickerCardLabels, ProductPickerProduct } from "@simplishelf/opscards";
import { fetchProducts } from "../../../services";

const pickerVariantImageLabels: ProductPickerCardLabels["variantImageLabels"] = {
  main: "Main image", top: "Top", bottom: "Bottom", front: "Front", back: "Back",
  right: "Right", left: "Left", details: "Details", defect: "Defect",
  additional1: "Additional 1", additional2: "Additional 2", additional3: "Additional 3",
};

export const sampleProductPickerCardLabels: ProductPickerCardLabels = {
  variantImageLabels: pickerVariantImageLabels,
  variantLabelTemplate: "Variant #{variantId}",
  outOfStock: "Out of stock",
  onlyCountLeftTemplate: "Only {count} left",
  inStock: "In stock",
  stockUnavailable: "Stock unavailable",
  availableTemplate: "{count} available",
  sku: "SKU",
  model: "Model",
  availability: "Availability",
  productImageFallback: "No image",
  percentOffTemplate: "{percent}% OFF",
  amountOffTemplate: "{amount} OFF",
  sizing: "Size",
  color: "Color",
  packaging: "Packaging type",
  unspecifiedOption: "Standard",
  variantSelectorAriaTemplate: "Select {dimension} for {title}",
  quantityAndPricing: "Quantity and pricing",
  quantity: "Quantity",
  decreaseQuantity: "Decrease quantity",
  increaseQuantity: "Increase quantity",
  pricePerUnit: "Price per unit",
  lineTotal: "Line total",
  productQuantityAriaTemplate: "Order quantity for {title}",
  productPriceAriaTemplate: "Unit price for {title}",
  addedToOrder: "Added to order",
  addToOrder: "Add to order",
};

/** Fetches sample picker products from mockProductService (serverProducts1000.json). */
function getSampleProductPickerProducts(): ProductPickerProduct[] {
  return fetchProducts({ start: 0, end: 10, multiVariantOnly: true }).map((product, productIdx) => {
    const baseVariants = product.variants.map((variant) => ({
      productVariantId: variant.productVariantId,
      testId: `product-picker-variant-${variant.productVariantId}`,
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      colorLabel: variant.colorLabel,
      color: variant.color,
      packageType: variant.packageType ?? variant.packagingLabel,
      price: variant.price,
      discount: variant.discount,
      isDiscountPercent: variant.isDiscountPercent,
      availableQuantity: variant.availableQuantity,
      images: variant.images,
    }));

    if (productIdx === 0 && baseVariants.length >= 2) {
      const v0 = baseVariants[0];
      const v1 = baseVariants[1] ?? v0;
      return {
        productId: product.productId,
        testId: `product-picker-card-${product.productId}`,
        title: product.title,
        brand: product.brand,
        currency: product.currency,
        sku: product.sku,
        variants: [
          { ...v0, productVariantId: v0.productVariantId, sku: `${product.sku}-S-GLB-1`, sizeLabel: "S", colorLabel: "Glacier Blue", color: "#2563EB", packageType: "Single Unit" },
          { ...v0, productVariantId: v0.productVariantId + 100, sku: `${product.sku}-S-GLB-6`, sizeLabel: "S", colorLabel: "Glacier Blue", color: "#2563EB", packageType: "6-Pack Box", price: Number((v0.price * 5.5).toFixed(2)) },
          { ...v1, productVariantId: v0.productVariantId + 101, sku: `${product.sku}-S-CHR-1`, sizeLabel: "S", colorLabel: "Charcoal", color: "#374151", packageType: "Single Unit" },
          { ...v0, productVariantId: v0.productVariantId + 102, sku: `${product.sku}-M-FGR-6`, sizeLabel: "M", colorLabel: "Forest Green", color: "#15803D", packageType: "6-Pack Box", price: Number((v0.price * 5.5).toFixed(2)) },
          { ...v1, productVariantId: v0.productVariantId + 103, sku: `${product.sku}-M-CHR-1`, sizeLabel: "M", colorLabel: "Charcoal", color: "#374151", packageType: "Single Unit" },
          { ...v1, productVariantId: v0.productVariantId + 104, sku: `${product.sku}-M-CHR-24`, sizeLabel: "M", colorLabel: "Charcoal", color: "#374151", packageType: "24-Pack Master Carton", price: Number((v1.price * 20).toFixed(2)) },
          { ...v0, productVariantId: v0.productVariantId + 105, sku: `${product.sku}-M-SND`, sizeLabel: "M", colorLabel: "Sandstone", color: "#C2A378", packageType: undefined },
          { ...v1, productVariantId: v0.productVariantId + 106, sku: `${product.sku}-XL`, sizeLabel: "XL", colorLabel: undefined, color: undefined, packageType: undefined },
        ],
      };
    }

    return {
      productId: product.productId,
      testId: `product-picker-card-${product.productId}`,
      title: product.title,
      brand: product.brand,
      currency: product.currency,
      sku: product.sku,
      variants: baseVariants,
    };
  });
}

export const sampleProductPickerProducts: ProductPickerProduct[] = getSampleProductPickerProducts();
export const sampleProductPickerProduct: ProductPickerProduct = sampleProductPickerProducts[0];

export const productPickerCardTestId = "product-picker-card";
