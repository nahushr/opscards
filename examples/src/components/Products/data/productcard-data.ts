import type { ProductCardData, ProductCardLabels, ProductCardProps, ProductCardVariantData } from "@simplishelf/opscards";
import { fetchProducts } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";


/** Fetches ProductCard showcase items from mockProductService (serverProducts1000.json). */
function getSampleProductCards(): ProductCardData[] {
  const catalog = [
    ...fetchProducts({ start: 0, end: 2, multiVariantOnly: true }),
    ...fetchProducts({ start: 4, end: 7 }),
  ];

  const products = catalog.map((product): ProductCardData => ({
    id: `PROD-${product.productId}`,
    testId: `product-card-${product.productId}`,
    title: product.title,
    brand: product.brand,
    category: product.category,
    description: product.descriptionHtml?.replace(/<[^>]+>/g, "") ?? "",
    packGroupLabel: "Packaging",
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
        sku: variant.sku,
        images: variantImages.length > 0 ? variantImages : undefined,
        price: variant.currentPrice,
        compareAtPrice: variant.discount ? variant.price : undefined,
        currency: variant.currency,
        currencyDisplay: "symbol",
        locale: "en-US",
        timeZone: "America/New_York",
        amountInMinorUnits: false,
        minorUnits: 2,
        itemsAvailable: variant.availableQuantity,
      };
    }),
  }));

  const colorSwatches: Record<string, string> = {
    "Alpine Black": "#25292d",
    Burgundy: "#71384c",
    Charcoal: "#374151",
    "Forest Green": "#315842",
    "Glacier Blue": "#7ba7c7",
    Sandstone: "#c5a46d",
  };
  const selectorExamples = [
    [
      { size: "Standard", color: "Charcoal", packaging: "Single Unit" },
      { size: "S", color: "Forest Green", packaging: "3-Pack" },
      { size: "M", color: "Glacier Blue", packaging: "Single Unit" },
      { size: "L", color: "Charcoal", packaging: "3-Pack" },
      { size: "XL", color: "Burgundy", packaging: "Single Unit" },
    ],
    [
      { size: "One Size", color: "Alpine Black", packaging: "Single Unit" },
      { size: "One Size", color: "Alpine Black", packaging: "3-Pack" },
      { size: "One Size", color: "Glacier Blue", packaging: "Single Unit" },
      { size: "One Size", color: "Glacier Blue", packaging: "3-Pack" },
      { size: "One Size", color: "Charcoal", packaging: "Single Unit" },
      { size: "One Size", color: "Sandstone", packaging: "3-Pack" },
    ],
    [
      { size: "Small", color: "Forest Green", packaging: "Single Unit" },
      { size: "Medium", color: "Forest Green", packaging: "Single Unit" },
      { size: "Large", color: "Forest Green", packaging: "Single Unit" },
      { size: "XL", color: "Forest Green", packaging: "Single Unit" },
      { size: "2XL", color: "Forest Green", packaging: "Single Unit" },
      { size: "3XL", color: "Forest Green", packaging: "Single Unit" },
    ],
    [
      { size: "Small", color: "Alpine Black", packaging: "Single Unit" },
      { size: "Small", color: "Forest Green", packaging: "Single Unit" },
      { size: "Medium", color: "Alpine Black", packaging: "Single Unit" },
      { size: "Medium", color: "Forest Green", packaging: "Single Unit" },
      { size: "Large", color: "Alpine Black", packaging: "Single Unit" },
      { size: "Large", color: "Forest Green", packaging: "Single Unit" },
    ],
  ] as const;

  return products.map((product, productIndex) => {
    if (productIndex === 4) {
      const [variant] = product.variants ?? [];
      return {
        ...product,
        variants: variant
          ? [{
              ...variant,
              label: "Single configuration",
              sizeLabel: undefined,
              colorLabel: undefined,
              color: undefined,
              packLabel: undefined,
              pack: undefined,
            }]
          : [],
      };
    }

    const examples = selectorExamples[productIndex];
    return {
      ...product,
      variants: (product.variants ?? []).slice(0, examples.length).map((variant, variantIndex) => {
        const example = examples[variantIndex];
        return {
          ...variant,
          sizeLabel: example.size,
          colorLabel: example.color,
          color: colorSwatches[example.color],
          packLabel: example.packaging,
        };
      }),
    };
  });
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

export const productCardProps: ProductCardProps = {
  testId: productCardTestId,
  labels: sampleProductCardLabels,
  data: sampleProductCards,
  chips: [
    { label: "Black Friday deal", tone: "rose" },
    { label: "Limited time", tone: "amber" },
  ],
  onFavoriteToggle: (isFavorite, product) =>
    logToShowcaseConsole(`[ProductCard] favoriteToggle: ${product.title} -> ${isFavorite}`),
  onVariantChange: (variant, product) =>
    logToShowcaseConsole(`[ProductCard] variantChange: ${product.title} -> ${variant.sku ?? variant.label ?? "variant"}`),
  onSizeChange: (size, variant, product) =>
    logToShowcaseConsole(`[ProductCard] sizeChange: ${product.title} -> ${size} (${variant.sku ?? "variant"})`),
  onColorChange: (color, variant, product) =>
    logToShowcaseConsole(`[ProductCard] colorChange: ${product.title} -> ${color} (${variant.sku ?? "variant"})`),
  onPackageQuantityChange: (packaging, variant, product) =>
    logToShowcaseConsole(`[ProductCard] packagingChange: ${product.title} -> ${packaging} (${variant.sku ?? "variant"})`),
  onAddToCart: (product, variant) =>
    logToShowcaseConsole(`[ProductCard] addToCart: ${product.title} (${variant?.sku ?? "default"})`),
  onQuantityChange: (quantity, product, variant) =>
    logToShowcaseConsole(`[ProductCard] quantityChange: ${product.title} (${variant?.sku ?? "default"}) -> ${quantity}`),
  onClick: (product) =>
    logToShowcaseConsole(`[ProductCard] click: ${product.title}`),
  style: { width: "100%" },
};
