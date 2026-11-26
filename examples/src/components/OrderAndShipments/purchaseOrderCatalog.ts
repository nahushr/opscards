import type { ProductPickerProduct } from "@simplishelf/opscards";

const productNames = ["Hardshell Jacket", "Merino Base Layer", "Alpine Pants", "Down Vest", "Trail Backpack", "Hiking Boots", "Insulated Gloves", "Rain Shell", "Sleeping Bag", "Camping Tent", "Trekking Poles", "Water Bottle", "Fleece Pullover", "Climbing Helmet", "Expedition Duffel"];
const collections = ["Alpine", "Summit", "Trailhead", "Evergreen", "Glacier", "Highland", "Canyon", "Ridge", "Forest", "Pioneer", "Expedition", "Northstar", "Coastal", "Overland", "Timberline", "Horizon", "Cascade", "Lakeside", "Tundra", "Outpost"];
const colors = [{ name: "Black", value: "#202729" }, { name: "Navy", value: "#263c5b" }, { name: "Olive", value: "#65745b" }];
const sizes = ["Small", "Medium", "Large"];
const packaging = ["Single", "2-Pack", "5-Pack"];

/** Example catalog only; applications provide their own products through the catalog prop. */
export const purchaseOrderSampleCatalog: ProductPickerProduct[] = collections.flatMap((collection, collectionIndex) => productNames.map((name, nameIndex) => {
  const productId = 1000 + collectionIndex * productNames.length + nameIndex;
  const price = 24 + nameIndex * 11 + collectionIndex;
  return {
    productId, title: `${collection} ${name}`, sku: `OPS-${productId}`, brand: ["Northline Supply", "Arc Ops", "Trailworks", "Summit Outfitters"][nameIndex % 4], currency: "USD", currencyCountryCode: "US", price,
    images: [
      { url: ["/products/quilted-jacket.jpg", "/products/field-jacket.svg", "/products/outerwear-rack.jpg", "/products/packing-kit.svg"][nameIndex % 4], label: "Main photo" },
      { url: ["/products/outerwear-rack.jpg", "/products/packing-kit.svg", "/products/quilted-jacket.jpg", "/products/field-jacket.svg"][nameIndex % 4], label: "Alternate view" },
    ],
    variants: sizes.flatMap((sizeLabel, sizeIndex) => colors.flatMap((color, colorIndex) => packaging.map((packagingLabel, packagingIndex) => ({
      productVariantId: productId * 100 + sizeIndex * 9 + colorIndex * 3 + packagingIndex + 1,
      sku: `OPS-${productId}-${sizeIndex + 1}${colorIndex + 1}${packagingIndex + 1}`,
      sizeLabel, colorLabel: color.name, color: color.value, packagingLabel,
      availableQuantity: 30 + sizeIndex * 10 + colorIndex * 5 + packagingIndex,
      price: price * [1, 1.9, 4.5][packagingIndex], currency: "USD",
    })))),
  };
}));
