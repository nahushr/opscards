import type { ProductCardData, ProductCardLabels, ProductCardVariantData } from "@simplishelf/opscards";
import { fetchProducts } from "../../../services";


/** Fetches ProductCard showcase items from mockProductService (serverProducts1000.json). */
function getSampleProductCards(): ProductCardData[] {
  const catalog = [
    ...fetchProducts({ start: 0, end: 2, multiVariantOnly: true }),
    ...fetchProducts({ start: 4, end: 7 }),
  ];

  return catalog.map((product, index): ProductCardData => ({
    id: `PROD-${product.productId}`,
    testId: `product-card-${product.productId}`,
    title: product.title,
    brand: product.brand,
    category: product.category,
    promoChip: index === 0 ? { label: "Featured", color: "#17191b" } : undefined,
    description: product.descriptionHtml?.replace(/<[^>]+>/g, "") ?? "",
    badge: index === 0 ? "High Velocity Stock" : undefined,
    variants: product.variants.map((variant): ProductCardVariantData => {
      const variantImages = Object.entries(variant.images ?? {})
        .filter(([, url]) => typeof url === "string" && Boolean(url.trim()))
        .map(([key, url]) => ({
          src: url as string,
          alt: `${product.title} · ${key}`,
        }));
      return {
        id: String(variant.productVariantId),
        testId: `product-card-variant-${variant.productVariantId}`,
        color: variant.color,
        colorLabel: variant.colorLabel,
        sizeLabel: variant.sizeLabel,
        packLabel: variant.packageType,
        sku: variant.sku,
        images: variantImages.length > 0 ? variantImages : undefined,
        price: variant.price,
        compareAtPrice: variant.discount ? Number((variant.price * 1.15).toFixed(2)) : undefined,
        currency: variant.currency,
        currencyDisplay: "symbol",
        locale: "en-US",
        timeZone: "America/New_York",
        amountInMinorUnits: false,
        minorUnits: 2,
        itemsAvailable: variant.availableQuantity,
        specs: {
          Category: product.category,
          Material: variant.material ?? "Technical blend",
          Condition: variant.condition ?? "New",
        },
      };
    }),
  }));
}

export const sampleProductCards: ProductCardData[] = getSampleProductCards();
export const sampleProductData: ProductCardData = sampleProductCards[0];
export const sampleMultiPackProduct: ProductCardData = sampleProductCards[1] ?? sampleProductCards[0];

export const sampleProductCardLabels: ProductCardLabels = {
  carouselRoleDescription: "carousel",
  addToFavoritesTemplate: "Add {productTitle} to favorites",
  removeFromFavoritesTemplate: "Remove {productTitle} from favorites",
  selectedVariantLabel: "Selected variant",
  variantLabel: "Variant",
  optionTemplate: "Option {index}",
  currencyRegionTemplate: "{countryCode} currency region",
  discountTemplate: "{percent}% off",
  colorLabel: "Color",
  chooseColorTemplate: "Choose {productTitle} color",
  selectColorTemplate: "Select {color} color for {productTitle}",
  colorUnavailableTemplate: "{color} color (Out of stock for this selection)",
  selectionUnavailableTemplate: "{value} (Out of stock for this selection)",
  unavailableTemplate: "Unavailable: {value}",
  sizeLabel: "Size",
  chooseSizeTemplate: "Choose {productTitle} size",
  selectSizeTemplate: "Select {productTitle} size {size}",
  packageQuantityLabel: "Package Quantity",
  choosePackageTemplate: "Choose {productTitle} {packageLabel}",
  selectPackageTemplate: "Select {package} for {productTitle}",
  chooseVariantTemplate: "Choose {productTitle} variant",
  removeFromCartTemplate: "Remove {productTitle} from cart",
  removeLabel: "Remove",
  viewProductTemplate: "View {productTitle}",
  discountAriaTemplate: "Discount: {discount}",
  productSpecificationsLabel: "Product specifications",
  specificationValueTemplate: "{label}: {value}",
  skuLabel: "SKU",
  quantityLabel: "Qty",
  decreaseQuantityTemplate: "Decrease {productTitle} quantity",
  increaseQuantityTemplate: "Increase {productTitle} quantity",
  productQuantityTemplate: "{productTitle} quantity",
  addToCartTemplate: "Add {productTitle}{variantLabel} to cart",
  addActionLabel: "Add to cart",
  unavailableLabel: "Out of stock",
};



export const productCardTestId = "product-card";
