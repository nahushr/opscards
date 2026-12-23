import type {
  ProductStockLocationListLabels,
  ProductSubDetailsComponentLabels,
  StorefrontFavouriteProductCardProps,
  StorefrontFavouriteProductCardLabels,
  StorefrontFavouriteProductItem,
} from "@simplishelf/opscards";
import { fetchProducts } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

const favouriteStockLocationLabels: ProductStockLocationListLabels = {
  title: "Inventory",
  locationSingular: "location",
  locationPlural: "locations",
  productSingular: "product",
  productPlural: "products",
  packageSingular: "package",
  packagePlural: "packages",
  productsLabel: "Products",
  packagesLabel: "Packages",
  unavailableProductSummary: "Product count unavailable",
  incompletePackageSummary: "Package count incomplete",
  unknownCount: "—",
  emptyText: "No locations assigned",
  summarySeparator: " · ",
  inventoryAriaLabel: "Inventory",
  dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
  productCountAtLocationAriaLabel: "{count} products at {location}",
  unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
  packageCountAtLocationAriaLabel: "{count} packages at {location}",
};

export const sampleFavouriteProductSubDetailsLabels: ProductSubDetailsComponentLabels = {
  productInformationTitle: "Product Information",
  specificationsTitle: "Specifications",
  inventoryTitle: "Fulfillment inventory",
  variantDescriptionTitle: "Description",
  modificationDetailsTitle: "Modification Details",
  variantNotesTitle: "Product notes",
  policiesGroupLabel: "Policies",
  warrantyLabel: "Warranty",
  warrantyTitle: "Warranty information",
  warrantySubtitle: "Official manufacturer coverage",
  returnPolicyLabel: "Return policy",
  returnPolicyLabelWithDays: "Return policy · {days} days",
  returnPolicyTitle: "Return policy",
  returnPolicySubtitle: "Eligible return window and condition requirements",
  returnWindowSubtitle: "Eligible for return within {days} days of delivery",
  returnsUnavailableSubtitle: "Final sale — non-returnable item",
  openPolicyAriaLabel: "Open policy details",
  closePolicyAriaLabel: "Close policy details",
  fallbackPolicyTitle: "Policy details",
  descriptionTitle: "Product description",
  variantDiscountAriaLabel: "Variant discount",
  discountPercentTemplate: "{discount}% off",
  discountAmountTemplate: "{discount} off",
  countryFlagAriaLabel: "Country of manufacture",
  inventoryListLabels: favouriteStockLocationLabels,
  booleanTrueLabel: "Yes",
  booleanFalseLabel: "No",
};

/** Fetches storefront favourite items from mockProductService (serverProducts.json). */
function getSampleStorefrontFavouriteItems(): StorefrontFavouriteProductItem[] {
  return fetchProducts({ start: 0, end: 2, multiVariantOnly: true }).map((product) => {
    const firstVariant = product.variants[0];
    const variantImages = Object.entries(firstVariant.images ?? {})
      .filter(([, url]) => typeof url === "string" && Boolean(url.trim()))
      .map(([key, url]) => ({
        src: url as string,
        alt: `${product.title} · ${key}`,
      }));
    const compareAt = firstVariant.discount ? firstVariant.price.toFixed(2) : undefined;

    return {
      testId: `storefront-favourite-product-card-${product.productId}`,
      product: {
        productId: product.productId,
        title: product.title,
        brand: product.brand,
        price: firstVariant.currentPrice,
        currency: firstVariant.currency ?? product.currency,
        sku: firstVariant.sku,
        certificate: firstVariant.certificate,
        hsCode: firstVariant.hsCode,
        countryOfManufacture: firstVariant.countryOfManufacture,
        sizeLabel: firstVariant.sizeLabel,
        color: firstVariant.color,
        colorLabel: firstVariant.colorLabel,
        packageType: firstVariant.packageType ?? (product.productId === 1000 ? "Standard carton" : "Protective mailer"),
        condition: firstVariant.condition,
        model: firstVariant.model,
        upc: firstVariant.upc,
        length: firstVariant.length,
        breadth: firstVariant.breadth,
        height: firstVariant.height,
        weightKgs: firstVariant.weightKgs,
        itemModified: firstVariant.itemModified,
        dateOfManufacture: firstVariant.dateOfManufacture,
        expiryDate: firstVariant.expiryDate,
        itemAvailableFrom: firstVariant.itemAvailableFrom,
        itemAvailableFromTimezone: firstVariant.itemAvailableFromTimezone,
        availableQuantity: firstVariant.availableQuantity,
        descriptionHtml: firstVariant.descriptionHtml ?? product.descriptionHtml,
        modificationHtml: firstVariant.modificationHtml,
        notes: firstVariant.notes ?? product.notes,
        pickupLocations: firstVariant.pickupLocations as unknown as never,
        warrantyInformation: product.warrantyInformation,
        returnPolicy: product.returnPolicy,
        returnWindowDays: product.returnWindowDays,
        discount: firstVariant.discount,
        isDiscountPercent: firstVariant.isDiscountPercent,
        isFragile: product.isFragile,
        requiresShipping: product.requiresShipping,
        isHazardous: product.isHazardous,
        isAlcohol: product.isAlcohol,
        taxCategory: product.taxCategoryLabel ?? product.taxCategory,
        minOrderQuantity: product.minOrderQuantity,
        maxOrderQuantity: product.maxOrderQuantity,
      } as unknown as StorefrontFavouriteProductItem["product"],
      images: variantImages.length > 0 ? variantImages : product.images.map((img) => ({ src: img.url, alt: img.label })),
      priceLabel: new Intl.NumberFormat("en-US", { style: "currency", currency: firstVariant.currency ?? product.currency }).format(firstVariant.currentPrice ?? firstVariant.price),
      originalPriceLabel: compareAt,
      stockState: firstVariant.availableQuantity > 0 ? "in-stock" : "out-of-stock",
      currentInCart: 0,
      maxQuantity: firstVariant.availableQuantity,
    };
  });
}

export const sampleStorefrontFavouriteItems: StorefrontFavouriteProductItem[] = getSampleStorefrontFavouriteItems();
export const sampleStorefrontProduct = sampleStorefrontFavouriteItems[0].product;

export const sampleStorefrontFavouriteProductCardLabels: StorefrontFavouriteProductCardLabels = {
  fallbackProductTitleTemplate: "Product #{productId}",
  fallbackImageInitial: "Saved product",
  savedImageCaption: "Saved for later",
  inStockLabel: "In stock",
  lowStockLabel: "Low stock",
  outOfStockLabel: "Out of stock",
  onlyLeftTemplate: "Only {quantity} left",
  discountPercentTemplate: "{discount}% off",
  discountAmountTemplate: "{discount} off",
  discountAriaLabelTemplate: "Discount: {discountLabel}",
  mainImageLabel: "Main",
  imageNumberTemplate: "Image {index}",
  variantFallbackTemplate: "Variant {variantId}",
  pickupLocationIndexTemplate: "Pickup location {index}",
  pickupLocationIdTemplate: "Pickup location {id}",
  variantInformationLabel: "Variant",
  skuLabel: "SKU",
  certificateLabel: "Certificate",
  hsCodeLabel: "HS code",
  countryLabel: "Country",
  conditionLabel: "Condition",
  conditionLabels: {
    NEW_WITH_TAGS: "New with tags",
    NEW_WITHOUT_TAGS: "New without tags",
    NEW_WITH_DEFECTS: "New with defects",
    PRE_OWNED: "Pre-owned",
    PRE_OWNED_WITH_DEFECTS: "Pre-owned with defects",
  },
  dateOfManufactureLabel: "Date of manufacture",
  expiryDateLabel: "Expiry date",
  availableFromLabel: "Available from",
  availableQuantityLabel: "Available quantity",
  dimensionsLabel: "Dimensions",
  weightLabel: "Weight",
  colorValueLabel: "Color value",
  modelAndUpcLabel: "Model / UPC",
  modifiedLabel: "Modified",
  alcoholLabel: "Alcohol",
  hazardousMaterialLabel: "Hazardous material",
  dimensionUnit: "cm",
  weightUnit: "kg",
  booleanTrueLabel: "Yes",
  booleanFalseLabel: "No",
  variantValuesSeparator: " / ",
  modelAndUpcSeparator: " / ",
  outOfStockActionLabel: "Out of stock",
  maximumInCartActionLabel: "Max in cart",
  moveToCartActionLabel: "Move to cart",
  maximumQuantityAriaLabel: "Maximum quantity in cart",
  detailsExpandedAriaLabel: "Hide product details",
  detailsCollapsedAriaLabel: "Show product details",
  detailsExpandedLabel: "Hide details",
  detailsCollapsedLabel: "Product details",
  removeFromFavouritesAriaLabel: "Delete from favourites",
  removeLabel: "Remove",
  formatLocale: "en-US",
};

export const storefrontFavouriteProductCardTestId = "storefront-favourite-product-card";

export const storefrontFavouriteProductCardProps: StorefrontFavouriteProductCardProps = {
  testId: storefrontFavouriteProductCardTestId,
  items: sampleStorefrontFavouriteItems,
  labels: sampleStorefrontFavouriteProductCardLabels,
  productDetailsLabels: sampleFavouriteProductSubDetailsLabels,
  inventoryDialog: pickupLocationInventoryDialog,
  onMoveToCart: (item) =>
    logToShowcaseConsole(`[StorefrontFavouriteProductCard] moveToCart: ${item?.product?.title ?? "item"}`),
  onRemove: (item) =>
    logToShowcaseConsole(`[StorefrontFavouriteProductCard] remove: ${item?.product?.title ?? "item"}`),
  onQuantityChange: (quantity, item) =>
    logToShowcaseConsole(
      `[StorefrontFavouriteProductCard] quantityChange: ${item?.product?.title ?? "item"} -> ${quantity}`,
    ),
  onImageClick: (image, item) =>
    logToShowcaseConsole(
      `[StorefrontFavouriteProductCard] imageClick: ${item?.product?.title ?? "item"} (${image.label})`,
    ),
  onWarrantyClick: (_warranty, item) =>
    logToShowcaseConsole(`[StorefrontFavouriteProductCard] warrantyClick: ${item?.product?.title ?? "item"}`),
  onReturnPolicyClick: (_policy, days, item) =>
    logToShowcaseConsole(
      `[StorefrontFavouriteProductCard] returnPolicyClick: ${item?.product?.title ?? "item"} (${days}d)`,
    ),
};
