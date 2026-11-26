const productVariantImageTypes = [
  "main", "top", "bottom", "front", "back", "right", "left", "details",
  "defect", "additional1", "additional2", "additional3",
] as const;

const productTestImageIds = [
  "photo-1523275335684-37898b6baf30",
  "photo-1542291026-7eec264c27ff",
  "photo-1526170375885-4d8ecf77b99f",
  "photo-1505740420928-5e560c06d30e",
  "photo-1511707171634-5f897ff02aa9",
  "photo-1546435770-a3e426bf472b",
  "photo-1585386959984-a4155224a1ad",
  "photo-1572635196237-14b3f281503f",
  "photo-1602143407151-7111542de6e8",
  "photo-1593305841991-05c297ba4575",
  "photo-1512499617640-c74ae3a79d37",
  "photo-1520004434532-668416a08753",
] as const;

const makeProductVariantTestImages = (variantIndex: number): Record<string, string> =>
  Object.fromEntries(productVariantImageTypes.map((imageType, slotIndex) => {
    const imageId = productTestImageIds[(slotIndex + variantIndex) % productTestImageIds.length];
    return [imageType, `https://images.unsplash.com/${imageId}?fit=crop&w=400&h=400&q=75&fm=jpg`];
  }));

const productVariantTestOptions = [
  { sizeLabel: "Extra Small", colorLabel: "Glacier Blue", color: "#7BA7C7", sku: "NSO-ML-204-XS-GLB", price: 84.5, availableQuantity: 18, countryOfManufacture: "Canada", condition: "New", material: "100% merino wool" },
  { sizeLabel: "Small", colorLabel: "Forest Green", color: "#315842", sku: "NSO-ML-204-S-FGR", price: 87, availableQuantity: 26, countryOfManufacture: "Canada", condition: "New", material: "100% merino wool" },
  { sizeLabel: "Medium", colorLabel: "Forest Green", color: "#315842", sku: "NSO-ML-204-M-FGR", price: 89.5, availableQuantity: 36, countryOfManufacture: "Canada", condition: "New", material: "100% merino wool" },
  { sizeLabel: "Large", colorLabel: "Charcoal", color: "#45484C", sku: "NSO-ML-204-L-CHR", price: 92, availableQuantity: 22, countryOfManufacture: "Canada", condition: "New", material: "100% merino wool" },
  { sizeLabel: "Extra Large", colorLabel: "Burgundy", color: "#71384C", sku: "NSO-ML-204-XL-BRG", price: 96, availableQuantity: 14, countryOfManufacture: "Portugal", condition: "Like New", material: "Merino wool with recycled nylon trim" },
  { sizeLabel: "2X Large", colorLabel: "Sandstone", color: "#C8B99B", sku: "NSO-ML-204-2XL-SND", price: 99.5, availableQuantity: 9, countryOfManufacture: "Portugal", condition: "New", material: "Merino wool with recycled nylon trim" },
  { sizeLabel: "Small", colorLabel: "Slate Blue", color: "#66788E", sku: "NSO-ML-204-S-SLT", price: 88, availableQuantity: 31, countryOfManufacture: "Canada", condition: "Refurbished", material: "100% merino wool" },
  { sizeLabel: "Medium", colorLabel: "Rust Red", color: "#A64B3C", sku: "NSO-ML-204-M-RST", price: 91, availableQuantity: 17, countryOfManufacture: "United States", condition: "New", material: "Merino wool with naturally dyed fibers" },
  { sizeLabel: "Large", colorLabel: "Pine", color: "#456A50", sku: "NSO-ML-204-L-PNE", price: 94, availableQuantity: 20, countryOfManufacture: "Canada", condition: "Like New", material: "100% merino wool" },
  { sizeLabel: "Extra Large", colorLabel: "Midnight Navy", color: "#263B58", sku: "NSO-ML-204-XL-NVY", price: 98, availableQuantity: 12, countryOfManufacture: "Portugal", condition: "New", material: "Merino wool with recycled nylon trim" },
] as const;

export const productVariantTestData = productVariantTestOptions.map((variant, index) => ({
  ...variant,
  descriptionHtml: `<h3>${variant.colorLabel} · ${variant.sizeLabel}</h3><p>A close-fitting base layer with <strong>temperature-regulating merino fibers</strong> and flat seams for comfortable layering. The fabric is naturally breathable and helps manage moisture on long days outside.</p><ul><li><strong>Fit:</strong> ${variant.sizeLabel} with four-way stretch</li><li><strong>Color:</strong> ${variant.colorLabel}, garment-dyed for a rich finish</li><li><strong>Care:</strong> Machine wash cold on a gentle cycle; lay flat to dry</li></ul><p><em>Every piece is inspected before packing.</em></p>`,
  discount: index === 4 ? 5 : 0,
  isDiscountPercent: true,
  currency: "USD",
  weightKgs: 0.3 + index * 0.025,
  length: 27 + index,
  breadth: 21 + index,
  height: 3,
  packageWeightKgs: 0.4 + index * 0.025,
  packageLength: 32 + index,
  packageBreadth: 25,
  packageHeight: 5,
  images: makeProductVariantTestImages(index),
}));

export const productFormTestData = {
  title: "Alpine Merino Base Layer",
  brand: "Northstar Outfitters",
  taxCategory: "clothing",
  categoryId: 0,
  categoryFullPath: "Apparel / Base Layers / Thermal Tops",
  descriptionHtml: `<h2>Alpine warmth, made for movement</h2><p>The <strong>Alpine Merino Base Layer</strong> is a lightweight foundation for cold-weather travel, everyday layering, and long days on the trail. Fine merino fibers help balance warmth and breathability, while a touch of stretch keeps the fit comfortable from the first mile to the last.</p><h3>Designed for changing conditions</h3><ul><li><strong>Natural temperature control:</strong> Merino wool helps keep you warm when the air is cold and comfortable when the pace picks up.</li><li><strong>Soft next-to-skin feel:</strong> Smooth flatlock seams reduce friction beneath packs and outer layers.</li><li><strong>Travel-ready care:</strong> Naturally odor-resistant fibers make this an easy piece to wear more than once between washes.</li><li><strong>Lower-impact materials:</strong> Responsibly sourced wool and recycled trim support a longer-wearing wardrobe.</li></ul><h3>Materials &amp; construction</h3><table><tbody><tr><th>Shell</th><td>100% responsibly sourced merino wool</td></tr><tr><th>Trim</th><td>Recycled nylon with elastane</td></tr><tr><th>Weight</th><td>Lightweight, four-season layering</td></tr><tr><th>Origin</th><td>Made in Canada</td></tr></tbody></table><blockquote><p>Layer it under a shell for alpine starts, or wear it on its own around camp. Built to be reached for season after season.</p></blockquote><p><a href="https://northstar.example/materials-and-care">Read the materials and care guide</a> before washing to help preserve the fit and softness.</p>`,
  isFragile: false,
  requiresShipping: true,
  isHazardous: false,
  isAlcohol: false,
  minOrderQuantity: 1,
  maxOrderQuantity: 48,
  returnWindowDays: 30,
  warrantyInformation: "<h2>One-year limited warranty</h2><p>Northstar Outfitters covers this product against defects in materials and workmanship for <strong>one year from the date of purchase</strong>.</p><ul><li>Keep your order confirmation as proof of purchase.</li><li>Contact support with the order number and clear photos of the issue.</li><li>Approved claims may be repaired, replaced, or refunded at our discretion.</li></ul><p><em>Normal wear, accidental damage, and improper care are not covered.</em></p>",
  returnPolicy: "<h2>Returns &amp; exchanges</h2><p>Unworn items with original tags may be returned within <strong>30 days of delivery</strong>. Items must be clean and packed securely.</p><ol><li>Start a return from your order history.</li><li>Choose a refund or available size exchange.</li><li>Attach the prepaid label and hand the parcel to the carrier within seven days.</li></ol><p><strong>Final-sale items</strong> and products showing wear cannot be returned. Refunds are issued to the original payment method after inspection.</p>",
  notes: "Seasonal catalog sample. Confirm size run before publishing.",
  variants: productVariantTestData,
};
