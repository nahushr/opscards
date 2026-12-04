import type { ProductPickerCardLabels, ProductPickerCardProps, ProductPickerProduct } from "@simplishelf/opscards";
import { fetchPackages, fetchProducts } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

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
  return fetchProducts({ start: 0, end: 10, multiVariantOnly: true }).map((product) => ({
    productId: product.productId,
    testId: "product-picker-card-" + product.productId,
    title: product.title,
    brand: product.brand,
    currency: product.currency,
    sku: product.sku,
    variants: product.variants.map((variant) => ({
      productVariantId: variant.productVariantId,
      testId: "product-picker-variant-" + variant.productVariantId,
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      colorLabel: variant.colorLabel,
      color: variant.color,
      price: variant.price,
      discount: variant.discount,
      isDiscountPercent: variant.isDiscountPercent,
      availableQuantity: variant.availableQuantity,
      images: variant.images,
    })),
  }));
}

export const sampleProductPickerProducts: ProductPickerProduct[] = getSampleProductPickerProducts();
export const sampleProductPickerProduct: ProductPickerProduct = sampleProductPickerProducts[0];
export const sampleProductPackagingOptions: ProductPickerCardProps["packagingOptions"] = [
  ...new Map(
    fetchPackages({ start: 0, end: 30 }).map((pack) => [
      pack.packageType,
      { value: pack.packageType, label: pack.packageName },
    ]),
  ).values(),
];

export const productPickerCardTestId = "product-picker-card";

const selectedProductLines: NonNullable<ProductPickerCardProps["selectedProductLines"]> = [];

export const productPickerCardProps: ProductPickerCardProps = {
  testId: productPickerCardTestId,
  products: sampleProductPickerProducts,
  packagingOptions: sampleProductPackagingOptions,
  labels: sampleProductPickerCardLabels,
  selectedProductLines,
  onPackagingChange: (packagingType, productId, variantId) =>
    logToShowcaseConsole(
      `[ProductPickerCard] packagingChange: ${packagingType} (product #${productId}, variant #${variantId ?? "none"})`,
    ),
  onAdd: (productId, variantId, quantity, pricePerUnit, packagingType) => {
    selectedProductLines.push({ productId, productVariantId: variantId });
    logToShowcaseConsole(
      `[ProductPickerCard] add: product #${productId}, variant #${variantId ?? "none"}, qty ${quantity}, unitPrice ${pricePerUnit}, packaging ${packagingType ?? "default"}`,
    );
  },
};
