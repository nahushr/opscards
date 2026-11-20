import type { ProductCardData, ProductCardVariantData, ProductGalleryVariantSource } from "@simplishelf/opscards";

const apparelColorOptions = [
  { label: "Black", color: "#17191b" },
  { label: "White", color: "#f8f8f4" },
  { label: "Navy", color: "#1d3557" },
  { label: "Olive", color: "#65745b" },
  { label: "Sand", color: "#c4ad8a" },
  { label: "Charcoal", color: "#3f454a" },
  { label: "Burgundy", color: "#7f1d3a" },
  { label: "Forest", color: "#1f5d42" },
  { label: "Slate", color: "#64748b" },
  { label: "Rust", color: "#b45309" },
  { label: "Cobalt", color: "#2457c5" },
  { label: "Teal", color: "#0f766e" },
  { label: "Plum", color: "#6b3e75" },
  { label: "Ice blue", color: "#a8c9db" },
  { label: "Coral", color: "#ef6c62" },
  { label: "Mustard", color: "#d5a322" },
  { label: "Stone", color: "#b8b0a2" },
  { label: "Maroon", color: "#6f1d2c" },
  { label: "Sage", color: "#9aa98d" },
  { label: "Cream", color: "#f5ecd9" },
];

const apparelSizeOptions = [
  "XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL",
  "28", "30", "32", "34", "36", "38", "40", "42", "44", "46",
];

const createApparelVariants = (
  skuPrefix: string,
  imageForColor: (colorIndex: number) => string,
  price: number,
): ProductCardVariantData[] => apparelColorOptions.flatMap((color, colorIndex) =>
  apparelSizeOptions.map((sizeLabel, sizeIndex) => ({
    id: `${skuPrefix}-${color.label.toUpperCase().replaceAll(" ", "-")}-${sizeLabel}`,
    color: color.color,
    colorLabel: color.label,
    sizeLabel,
    sku: `${skuPrefix}-${colorIndex + 1}-${sizeLabel}`,
    imageUrl: imageForColor(colorIndex),
    price,
    itemsAvailable: 8 + ((colorIndex + sizeIndex) % 13),
  })),
);

export const sampleProductData: ProductCardData = {
  id: "PROD-101",
  title: "Thermal Shell Heavyweight Parka",
  brand: "ARC-OPS APPAREL",
  category: "Outerwear & Insulation",
  promoChip: { label: "Black Friday Deal", color: "#17191b" },
  imageUrl: "/products/quilted-jacket.jpg",
  images: [
    { src: "/products/quilted-jacket.jpg", alt: "Thermal shell parka front view" },
    { src: "/products/outerwear-rack.jpg", alt: "Hanger view in warehouse" },
  ],
  description: "Durable waterproof shell engineered for cold chain warehouse logistics and extreme weather operations.",
  sku: "ARC-TS-089-BLK",
  price: 245.0,
  compareAtPrice: 289.0,
  currency: "USD",
  currencyDisplay: "symbol",
  locale: "en-US",
  timeZone: "America/New_York",
  amountInMinorUnits: false,
  minorUnits: 2,
  badge: "High Velocity Stock",
  specs: {
    Fabric: "3-Layer GORE-TEX Pro",
    Insulation: "850 Fill Power Down",
    Weight: "780 g",
    Rating: "-25°C Cold Rating",
  },
  variants: [
    // Midnight Black (available in S, M, L, XL with dynamic pricing and discounts)
    { id: "blk-s", color: "#17191b", colorLabel: "Black", sizeLabel: "S", sku: "ARC-TS-089-S-BLK", imageUrl: "/products/quilted-jacket.jpg", price: 235, compareAtPrice: 289, discountPercent: 19, itemsAvailable: 8 },
    { id: "blk-m", color: "#17191b", colorLabel: "Black", sizeLabel: "M", sku: "ARC-TS-089-M-BLK", imageUrl: "/products/quilted-jacket.jpg", price: 245, compareAtPrice: 289, discountPercent: 15, itemsAvailable: 12 },
    { id: "blk-l", color: "#17191b", colorLabel: "Black", sizeLabel: "L", sku: "ARC-TS-089-L-BLK", imageUrl: "/products/quilted-jacket.jpg", price: 259, compareAtPrice: 299, discountPercent: 13, itemsAvailable: 7 },
    { id: "blk-xl", color: "#17191b", colorLabel: "Black", sizeLabel: "XL", sku: "ARC-TS-089-XL-BLK", imageUrl: "/products/quilted-jacket.jpg", price: 275, compareAtPrice: 320, discountPercent: 14, itemsAvailable: 5 },

    // Olive (only M and L; S and XL not produced -> cancel sign when Olive selected!)
    { id: "olv-m", color: "#65745b", colorLabel: "Olive", sizeLabel: "M", sku: "ARC-TS-089-M-OLV", imageUrl: "/products/outerwear-rack.jpg", price: 239, compareAtPrice: 289, discountPercent: 17, itemsAvailable: 9 },
    { id: "olv-l", color: "#65745b", colorLabel: "Olive", sizeLabel: "L", sku: "ARC-TS-089-L-OLV", imageUrl: "/products/outerwear-rack.jpg", price: 255, compareAtPrice: 299, discountPercent: 15, itemsAvailable: 6 },

    // Sand (S is available, M is OUT OF STOCK with cancel sign, L and XL not produced)
    { id: "snd-s", color: "#c4ad8a", colorLabel: "Sand", sizeLabel: "S", sku: "ARC-TS-089-S-SND", imageUrl: "/products/outerwear-rack.jpg", price: 229, compareAtPrice: 289, discountPercent: 21, itemsAvailable: 4 },
    { id: "snd-m", color: "#c4ad8a", colorLabel: "Sand", sizeLabel: "M", sku: "ARC-TS-089-M-SND", imageUrl: "/products/outerwear-rack.jpg", price: 239, compareAtPrice: 289, discountPercent: 17, itemsAvailable: 0, available: false, unavailableLabel: "Out of stock" },

    // Maroon (completely sold out -> color swatch blurred with cancel sign!)
    { id: "mrn-m", color: "#6f1d2c", colorLabel: "Maroon", sizeLabel: "M", sku: "ARC-TS-089-M-MRN", imageUrl: "/products/quilted-jacket.jpg", price: 245, compareAtPrice: 289, discountPercent: 15, itemsAvailable: 0, available: false, unavailableLabel: "Season Ended" },
  ],
};

export const sampleMultiPackProduct: ProductCardData = {
  id: "PROD-104",
  title: "Merino Wool Thermal Base Layer",
  brand: "ARC-OPS BASICS",
  category: "Performance Apparel",
  promoChip: { label: "Deal", color: "#be123c" },
  imageUrl: "/products/quilted-jacket.jpg",
  images: [
    { src: "/products/quilted-jacket.jpg", alt: "Black crew base layer" },
    { src: "/products/outerwear-rack.jpg", alt: "Multi-pack packaging view" },
  ],
  description: "Moisture-wicking, odor-resistant merino base layers available in single units and Amazon-style multi-packs with bulk volume savings.",
  sku: "ARC-BASE-PACK",
  price: 34.0,
  compareAtPrice: 40.0,
  currency: "USD",
  currencyDisplay: "symbol",
  locale: "en-US",
  badge: "Multi-Pack Savings",
  packGroupLabel: "Package Quantity",
  specs: {
    Material: "85% Merino Wool, 15% Nylon",
    Weight: "190 gsm",
    Origin: "Made in Portugal",
  },
  variants: [
    // Black combinations: 1-Pack, 2-Pack, 5-Pack across S, M, L
    { id: "blk-s-1", color: "#17191b", colorLabel: "Black", sizeLabel: "S", packLabel: "1-Pack", price: 34, compareAtPrice: 40, discountPercent: 15, itemsAvailable: 12, sku: "BASE-BLK-S-1PK", imageUrl: "/products/quilted-jacket.jpg" },
    { id: "blk-m-1", color: "#17191b", colorLabel: "Black", sizeLabel: "M", packLabel: "1-Pack", price: 34, compareAtPrice: 40, discountPercent: 15, itemsAvailable: 20, sku: "BASE-BLK-M-1PK", imageUrl: "/products/quilted-jacket.jpg" },
    { id: "blk-l-1", color: "#17191b", colorLabel: "Black", sizeLabel: "L", packLabel: "1-Pack", price: 36, compareAtPrice: 42, discountPercent: 14, itemsAvailable: 15, sku: "BASE-BLK-L-1PK", imageUrl: "/products/quilted-jacket.jpg" },
    { id: "blk-m-2", color: "#17191b", colorLabel: "Black", sizeLabel: "M", packLabel: "2-Pack", price: 58, compareAtPrice: 80, discountPercent: 28, itemsAvailable: 9, sku: "BASE-BLK-M-2PK", imageUrl: "/products/quilted-jacket.jpg" },
    { id: "blk-l-2", color: "#17191b", colorLabel: "Black", sizeLabel: "L", packLabel: "2-Pack", price: 62, compareAtPrice: 84, discountPercent: 26, itemsAvailable: 7, sku: "BASE-BLK-L-2PK", imageUrl: "/products/quilted-jacket.jpg" },
    { id: "blk-m-5", color: "#17191b", colorLabel: "Black", sizeLabel: "M", packLabel: "5-Pack", price: 129, compareAtPrice: 200, discountPercent: 36, itemsAvailable: 5, sku: "BASE-BLK-M-5PK", imageUrl: "/products/quilted-jacket.jpg" },
    { id: "blk-l-5", color: "#17191b", colorLabel: "Black", sizeLabel: "L", packLabel: "5-Pack", price: 139, compareAtPrice: 210, discountPercent: 34, itemsAvailable: 4, sku: "BASE-BLK-L-5PK", imageUrl: "/products/quilted-jacket.jpg" },

    // Heather Grey: S is 1-pack, M has 1-pack & 2-pack; L is SOLD OUT (cancel sign!)
    { id: "gry-s-1", color: "#78716c", colorLabel: "Heather Grey", sizeLabel: "S", packLabel: "1-Pack", price: 34, compareAtPrice: 40, discountPercent: 15, itemsAvailable: 8, sku: "BASE-GRY-S-1PK", imageUrl: "/products/outerwear-rack.jpg" },
    { id: "gry-m-1", color: "#78716c", colorLabel: "Heather Grey", sizeLabel: "M", packLabel: "1-Pack", price: 34, compareAtPrice: 40, discountPercent: 15, itemsAvailable: 14, sku: "BASE-GRY-M-1PK", imageUrl: "/products/outerwear-rack.jpg" },
    { id: "gry-m-2", color: "#78716c", colorLabel: "Heather Grey", sizeLabel: "M", packLabel: "2-Pack", price: 58, compareAtPrice: 80, discountPercent: 28, itemsAvailable: 6, sku: "BASE-GRY-M-2PK", imageUrl: "/products/outerwear-rack.jpg" },
    { id: "gry-l-1", color: "#78716c", colorLabel: "Heather Grey", sizeLabel: "L", packLabel: "1-Pack", price: 36, compareAtPrice: 42, discountPercent: 14, itemsAvailable: 0, available: false, unavailableLabel: "Sold Out", sku: "BASE-GRY-L-1PK", imageUrl: "/products/outerwear-rack.jpg" },

    // Olive: Only M & L (NO S), only 1-Pack & 2-Pack (NO 5-Pack) -> S and 5-Pack show cancel signs!
    { id: "olv-m-1", color: "#556b2f", colorLabel: "Olive", sizeLabel: "M", packLabel: "1-Pack", price: 36, compareAtPrice: 42, discountPercent: 14, itemsAvailable: 11, sku: "BASE-OLV-M-1PK", imageUrl: "/products/outerwear-rack.jpg" },
    { id: "olv-l-1", color: "#556b2f", colorLabel: "Olive", sizeLabel: "L", packLabel: "1-Pack", price: 38, compareAtPrice: 44, discountPercent: 14, itemsAvailable: 8, sku: "BASE-OLV-L-1PK", imageUrl: "/products/outerwear-rack.jpg" },
    { id: "olv-m-2", color: "#556b2f", colorLabel: "Olive", sizeLabel: "M", packLabel: "2-Pack", price: 64, compareAtPrice: 84, discountPercent: 24, itemsAvailable: 4, sku: "BASE-OLV-M-2PK", imageUrl: "/products/outerwear-rack.jpg" },
  ],
};

export const sampleProductCards: ProductCardData[] = [
  sampleMultiPackProduct,
  sampleProductData,
  {
    id: "PROD-102",
    title: "Field Utility Jacket",
    brand: "NORTHLINE SUPPLY",
    category: "Workwear",
    promoChip: { label: "Rollback", color: "#b45309" },
    imageUrl: "/products/field-jacket.svg",
    description: "Weather-ready canvas jacket with reinforced pockets for field teams.",
    sku: "NL-048-OLV",
    price: 148.0,
    compareAtPrice: 179.0,
    currency: "USD",
    currencyDisplay: "symbol",
    locale: "en-US",
    discountPercent: 17,
    specs: {
      Fabric: "Organic cotton canvas",
      Weight: "620 g",
      Fit: "Relaxed",
    },
    variants: [
      { id: "nl-olv-s", color: "#65745b", colorLabel: "Olive", sizeLabel: "S", sku: "NL-048-S-OLV", imageUrl: "/products/field-jacket.svg", price: 148, compareAtPrice: 179, discountPercent: 17, itemsAvailable: 14 },
      { id: "nl-olv-m", color: "#65745b", colorLabel: "Olive", sizeLabel: "M", sku: "NL-048-M-OLV", imageUrl: "/products/field-jacket.svg", price: 148, compareAtPrice: 179, discountPercent: 17, itemsAvailable: 10 },
      { id: "nl-olv-l", color: "#65745b", colorLabel: "Olive", sizeLabel: "L", sku: "NL-048-L-OLV", imageUrl: "/products/field-jacket.svg", price: 158, compareAtPrice: 189, discountPercent: 16, itemsAvailable: 0, available: false, unavailableLabel: "Out of stock" },
      { id: "nl-snd-s", color: "#c4ad8a", colorLabel: "Sand", sizeLabel: "S", sku: "NL-048-S-SND", imageUrl: "/products/outerwear-rack.jpg", price: 142, compareAtPrice: 179, discountPercent: 21, itemsAvailable: 7 },
      { id: "nl-snd-m", color: "#c4ad8a", colorLabel: "Sand", sizeLabel: "M", sku: "NL-048-M-SND", imageUrl: "/products/outerwear-rack.jpg", price: 142, compareAtPrice: 179, discountPercent: 21, itemsAvailable: 5 },
    ],
  },
  {
    id: "PROD-103",
    title: "Mobile Packing Kit",
    brand: "OPSFIELD GEAR",
    category: "Packaging",
    imageUrl: "/products/packing-kit.svg",
    description: "A durable, organized kit for mobile packing and warehouse handoffs.",
    sku: "OFG-PK-220",
    price: 86.5,
    currency: "USD",
    currencyDisplay: "symbol",
    locale: "en-US",
    badge: "Ready to ship",
    specs: {
      Material: "Recycled nylon",
      Capacity: "22 L",
      Compartments: 6,
    },
  },
];

export const sampleLineItem = {
  productId: 101,
  productVariantId: 201,
  brand: "Arcteryx Pro",
  title: "Thermal Shell Heavyweight Parka",
  productTitle: "Thermal Shell Heavyweight Parka",
  variantLabel: "Small / Black",
  sku: "ARC-TS-089-S-BLK",
  quantity: 24,
  pricePerUnit: 229.5,
  discount: 15,
  isDiscountPercent: true,
  currency: "USD",
  currencyCountryCode: "US",
  locale: "en-US",
  mainImageUrl: "/products/quilted-jacket.jpg",
  productImageUrl: "/products/quilted-jacket.jpg",
  lineTotal: 5508.0,
  totalAvailableStock: 120,
  images: [
    { url: "/products/quilted-jacket.jpg", label: "Midnight Black parka" },
    { url: "/products/outerwear-rack.jpg", label: "Warehouse rack view" },
  ],
  product: {
    brand: "Arcteryx Pro",
    title: "Thermal Shell Heavyweight Parka",
    color: "#17191b",
    colorLabel: "Black",
    model: "ARC-TS-089",
    upc: "850041239817",
    countryOfManufacture: "Canada",
    length: 40,
    breadth: 30,
    height: 7,
    weightKgs: 0.74,
    warrantyInformation:
      "<h2>Lifetime limited warranty</h2><p>Coverage applies to the original purchaser and protects the parka against defects in materials and workmanship under normal use.</p><h3>What is covered</h3><ul><li>Waterproof shell delamination and seam construction defects.</li><li>Manufacturing defects in zippers, snaps, and other hardware.</li><li>Repair or replacement after the product is inspected by our service team.</li></ul><h3>How to request service</h3><ol><li>Contact support with your order number and product SKU.</li><li>Share clear photos and a description of the issue.</li><li>Follow the care and shipping instructions provided with your case.</li></ol><h3>Exclusions</h3><p>Normal wear, accidental damage, improper care, unauthorized alterations, and repairs by unauthorized service providers are not covered.</p>",
    returnPolicy:
      "<h2>30-day return and exchange policy</h2><p>Start a return or size exchange within 30 calendar days of delivery. The item must be unworn, unwashed, and returned with its original tags and packaging.</p><h3>Eligible items</h3><ul><li>Standard catalog items in original, resalable condition.</li><li>Size exchanges for the same style, subject to available inventory.</li><li>Items with a verified manufacturing defect or shipping damage.</li></ul><h3>How to start a return</h3><ol><li>Contact support with your order number and reason for return.</li><li>Wait for a return authorization and warehouse instructions.</li><li>Pack the item securely and include the authorization details.</li></ol><h3>Refunds and exchanges</h3><p>Refunds are issued to the original payment method after warehouse inspection. Approved warehouse exchanges ship at no charge. Return shipping for non-defective items may be deducted from the refund.</p><h3>Not eligible</h3><p>Worn or washed items, missing tags, customized products, and items marked final sale cannot be returned.</p>",
    returnWindowDays: 30,
    currency: "USD",
  },
  variant: {
    sku: "ARC-TS-089-S-BLK",
    certificate: "OEKO-TEX® STANDARD 100 · 23.HCA.84123",
    hsCode: "6201.40.90",
    sizeLabel: "Small",
    colorLabel: "Black",
    color: "#17191b",
    model: "ARC-TS-089",
    upc: "850041239817",
    countryOfManufacture: "Canada",
    availableQuantity: 120,
    price: 245.0,
    weightKgs: 0.74,
    length: 40,
    breadth: 30,
    height: 7,
  },
};

export const sampleStorefrontProduct = {
  productId: 101,
  title: "AeroVent Minimalist Trench",
  brand: "ARC-OPS",
  price: 189.0,
  currency: "USD",
  sku: "ARC-AV-204-OLV",
  certificate: "OEKO-TEX® STANDARD 100 · 23.HCA.84123",
  hsCode: "6202.30.00",
  countryOfManufacture: "Canada",
  sizeLabel: "Large",
  color: "#5d684f",
  colorLabel: "Olive",
  model: "AV-204",
  upc: "850041239817",
  length: 40,
  breadth: 30,
  height: 7,
  weightKgs: 0.74,
  warrantyInformation:
    "<h2>Two-year limited warranty</h2><p>Covers manufacturing defects in materials and workmanship for two years from the date of purchase.</p><h3>How to request service</h3><p>Contact support with your order number and product SKU. Normal wear, accidental damage, and improper care are excluded.</p>",
  returnPolicy:
    "<h2>30-day return policy</h2><p>Start a return within 30 days of delivery. Items must be unworn, unwashed, and returned with original tags and packaging.</p><h3>Refunds</h3><p>Refunds are issued to the original payment method after the returned item is inspected.</p>",
  returnWindowDays: 30,
  discount: 20,
  isDiscountPercent: true,
  mainImageUrl: "/products/quilted-jacket.jpg",
  images: [
    { src: "/products/quilted-jacket.jpg", alt: "AeroVent trench front profile" },
    { src: "/products/outerwear-rack.jpg", alt: "Warehouse outerwear rack" },
    { src: "/products/field-jacket.svg", alt: "Fabric structure diagram" },
    { src: "/products/quilted-jacket.jpg", alt: "Water-repellent finish detail" },
    { src: "/products/outerwear-rack.jpg", alt: "Folded packaged view" },
  ],
  imageVariants: [
    {
      id: "201",
      sizeLabel: "Small",
      colorLabel: "Black",
      color: "#17191b",
      colorHex: "#17191b",
      label: "Small · Black",
      previewUrl: "/products/quilted-jacket.jpg",
      images: [
        { src: "/products/quilted-jacket.jpg", alt: "Black trench front profile" },
        { src: "/products/outerwear-rack.jpg", alt: "Black trench hanger view" },
        { src: "/products/field-jacket.svg", alt: "Black trench flat diagram" },
        { src: "/products/quilted-jacket.jpg", alt: "Black trench material finish" },
        { src: "/products/outerwear-rack.jpg", alt: "Black trench warehouse packing" },
      ],
    },
    {
      id: "202",
      sizeLabel: "Medium",
      colorLabel: "Olive",
      color: "#5d684f",
      colorHex: "#5d684f",
      label: "Medium · Olive",
      previewUrl: "/products/field-jacket.svg",
      images: [
        { src: "/products/field-jacket.svg", alt: "Olive trench flat lay" },
        { src: "/products/quilted-jacket.jpg", alt: "Olive trench detail" },
        { src: "/products/outerwear-rack.jpg", alt: "Olive trench studio display" },
        { src: "/products/field-jacket.svg", alt: "Olive trench lining" },
        { src: "/products/outerwear-rack.jpg", alt: "Olive trench packaged box" },
      ],
    },
    {
      id: "203",
      sizeLabel: "Large",
      colorLabel: "Olive",
      color: "#5d684f",
      colorHex: "#5d684f",
      label: "Large · Olive",
      previewUrl: "/products/outerwear-rack.jpg",
      images: [
        { src: "/products/outerwear-rack.jpg", alt: "Large olive trench warehouse" },
        { src: "/products/field-jacket.svg", alt: "Large olive trench macro texture" },
        { src: "/products/quilted-jacket.jpg", alt: "Large olive trench front view" },
        { src: "/products/outerwear-rack.jpg", alt: "Large olive trench packaging" },
        { src: "/products/field-jacket.svg", alt: "Large olive trench spec sheet" },
      ],
    },
  ],
  variants: [
    { productVariantId: 201, sizeLabel: "Small", colorLabel: "Black", color: "#17191b", price: 189.0, availableQuantity: 12 },
    { productVariantId: 202, sizeLabel: "Medium", colorLabel: "Olive", color: "#5d684f", price: 189.0, availableQuantity: 28 },
    { productVariantId: 203, sizeLabel: "Large", colorLabel: "Olive", color: "#5d684f", price: 189.0, availableQuantity: 0 },
  ],
};

export const sampleGridPackageDetails = {
  title: "Heavy-Duty Insulated Shipper",
  type: "Fragile",
  typeColor: "#e11d48",
  typeVariant: "solid" as const,
  price: 24.95,
  currency: "USD",
  weight: 18.5,
  weightUnit: "kg",
  capacity: 24,
  capacityUnit: "products",
  images: [
    { src: "/products/packing-kit.svg", alt: "Insulated shipping box, front" },
    { src: "/products/quilted-jacket.jpg", alt: "Insulated thermal liner" },
    { src: "/products/outerwear-rack.jpg", alt: "Warehouse pallet storage" },
    { src: "/products/field-jacket.svg", alt: "Reinforced structural edge" },
    { src: "/products/packing-kit.svg", alt: "Barcoded label detail" },
  ],
  imageVariants: [
    {
      id: "pkg-insulated",
      label: "Insulated Shipper",
      images: [
        { src: "/products/packing-kit.svg", alt: "Insulated shipping box, front" },
        { src: "/products/quilted-jacket.jpg", alt: "Insulated thermal liner" },
        { src: "/products/outerwear-rack.jpg", alt: "Warehouse pallet storage" },
        { src: "/products/field-jacket.svg", alt: "Reinforced structural edge" },
        { src: "/products/packing-kit.svg", alt: "Barcoded label detail" },
      ],
    },
    {
      id: "pkg-corrugated",
      label: "Standard Shipper",
      images: [
        { src: "/products/packing-kit.svg", alt: "Standard corrugated carton" },
        { src: "/products/field-jacket.svg", alt: "Box dimensions diagram" },
      ],
    },
  ],
  dimensions: { length: 67, width: 19, height: 52, unit: "cm" },
};

export const sampleGridProductVariants = [
  {
    id: "variant-l-olive",
    label: "Large · Olive",
    fallbackLabel: "O",
    images: [
      { src: "/products/outerwear-rack.jpg", alt: "Olive jacket, warehouse" },
      { src: "/products/field-jacket.svg", alt: "Olive jacket, front" },
    ],
  },
  {
    id: "variant-m-black",
    label: "M · Black",
    fallbackLabel: "B",
    images: [
      { src: "/products/quilted-jacket.jpg", alt: "Black jacket, detail" },
      { src: "/products/outerwear-rack.jpg", alt: "Black jacket, studio" },
    ],
  },
  {
    id: "variant-s-stone",
    label: "S · Stone",
    fallbackLabel: "S",
    images: [
      { src: "/products/outerwear-rack.jpg", alt: "Stone jacket, warehouse" },
      { src: "/products/field-jacket.svg", alt: "Stone jacket, flat lay" },
    ],
  },
];

export const sampleGridProductDetails = {
  productId: 2048,
  title: "AeroVent Minimalist Trench",
  brand: "ARC-OPS",
  sizeLabel: "Large",
  colorLabel: "Olive",
  color: "#5d684f",
  images: sampleGridProductVariants[0].images,
  imageVariants: sampleGridProductVariants,
};

export const sampleInventoryHub = {
  id: "loc-toronto-west",
  name: "Toronto West Logistics Hub",
  address: "88 Sterling Road, Building B",
  city: "Toronto",
  country: "Canada",
  onHand: 412,
  reorderPoint: 150,
  maxStockLevel: 800,
  restockDate: "2026-10-18T09:00:00-04:00",
  inventoryValue: 58940.0,
  currency: "USD",
  locale: "en-CA",
  contactName: "Elena Rostova",
  contactPhone: "+1 (416) 555-0184",
  contactCountryCode: "CA",
  contactEmail: "elena.rostova@simplishelf.com",

  // Packaging units on-hand & packaging inventory value
  packageOnHand: 185,
  packageReorderPoint: 80,
  packageMaxStockLevel: 300,
  packageInventoryValue: 4320.0,

  // Unique products and packaging types held
  uniqueProductsCount: 142,
  uniquePackagesCount: 38,

  // Operational throughput: orders pending pickup, in transit, returns in transit
  ordersPendingPickup: 24,
  ordersInTransit: 68,
  returnsInTransit: 12,
};

export const samplePackage = {
  id: "PKG-ECO-02",
  name: "Heavy-Duty Recycled Shipper",
  code: "BOX · MEDIUM · 32 ECT",
  quantity: 50,
  dimensions: { length: 36, width: 28, height: 18, unit: "cm" },
  weight: 0.55,
  weightUnit: "kg",
  capacity: 4,
  capacityUnit: "items",
  price: 32.5,
  currency: "USD",
  locale: "en-US",
  featured: true,
  locationName: "Toronto West Logistics Hub",
  streetAddress: "88 Sterling Road, Building B",
  city: "Toronto",
  state: "ON",
  postalCode: "M6R 2B7",
  country: "Canada",
  contactName: "Elena Rostova",
  contactPhone: "+1 (416) 555-0184",
  contactCountryCode: "CA",
  contactEmail: "elena.rostova@simplishelf.com",
  totalProducts: 604,
  totalPackages: 125,
  locations: [
    { id: "loc-toronto", name: "Toronto West Logistics Hub", quantity: 412, packageQuantity: 50 },
    { id: "loc-austin", name: "Austin Distribution Center", quantity: 72, packageQuantity: 35 },
    { id: "loc-denver", name: "Denver Fulfillment Hub", quantity: 120, packageQuantity: 40 },
  ],
};

export const sampleGalleryImages = [
  { src: "/products/quilted-jacket.jpg", alt: "Thermal shell parka front view" },
  { src: "/products/outerwear-rack.jpg", alt: "Warehouse hanger storage" },
  { src: "/products/field-jacket.svg", alt: "Technical blueprint and seams" },
  { src: "/products/quilted-jacket.jpg", alt: "Waterproof membrane close-up" },
  { src: "/products/outerwear-rack.jpg", alt: "Packaged retail presentation" },
];

export const sampleGalleryImageVariants: ProductGalleryVariantSource[] = [
  {
    id: "blk-s",
    sizeLabel: "Small",
    colorLabel: "Black",
    color: "#17191b",
    colorHex: "#17191b",
    label: "Small · Black",
    previewUrl: "/products/quilted-jacket.jpg",
    images: [
      { src: "/products/quilted-jacket.jpg", alt: "Midnight black parka front view" },
      { src: "/products/outerwear-rack.jpg", alt: "Midnight black parka warehouse hanger" },
      { src: "/products/field-jacket.svg", alt: "Midnight black parka blueprint" },
      { src: "/products/quilted-jacket.jpg", alt: "Midnight black parka storm flap" },
      { src: "/products/outerwear-rack.jpg", alt: "Midnight black parka folded inventory" },
    ],
  },
  {
    id: "olv-m",
    sizeLabel: "Medium",
    colorLabel: "Olive",
    color: "#5d684f",
    colorHex: "#5d684f",
    label: "Medium · Olive",
    previewUrl: "/products/field-jacket.svg",
    images: [
      { src: "/products/field-jacket.svg", alt: "Tactical olive parka studio flat lay" },
      { src: "/products/quilted-jacket.jpg", alt: "Tactical olive parka thermal down fill" },
      { src: "/products/outerwear-rack.jpg", alt: "Tactical olive parka hanger display" },
      { src: "/products/field-jacket.svg", alt: "Tactical olive parka seam sealing" },
      { src: "/products/outerwear-rack.jpg", alt: "Tactical olive parka storage box" },
    ],
  },
  {
    id: "snd-l",
    sizeLabel: "Large",
    colorLabel: "Sand",
    color: "#c8b99b",
    colorHex: "#c8b99b",
    label: "Large · Sand",
    previewUrl: "/products/outerwear-rack.jpg",
    images: [
      { src: "/products/outerwear-rack.jpg", alt: "Desert sand parka warehouse display" },
      { src: "/products/quilted-jacket.jpg", alt: "Desert sand parka reinforced zipper" },
      { src: "/products/field-jacket.svg", alt: "Desert sand parka pocket architecture" },
      { src: "/products/quilted-jacket.jpg", alt: "Desert sand parka internal harness" },
      { src: "/products/outerwear-rack.jpg", alt: "Desert sand parka shipment pallet" },
    ],
  },
];




