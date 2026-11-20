import type { ProductCardData, ProductCardVariantData } from "@simplishelf/opscards";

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
  condition: "Brand New · Grade A",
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
  discountPercent: 15,
  specs: {
    Fabric: "3-Layer GORE-TEX Pro",
    Insulation: "850 Fill Power Down",
    Weight: "780 g",
    Rating: "-25°C Cold Rating",
  },
  variants: createApparelVariants("ARC-TS-089", (colorIndex) =>
    colorIndex % 2 === 0 ? "/products/quilted-jacket.jpg" : "/products/outerwear-rack.jpg", 245),
};

export const sampleProductCards: ProductCardData[] = [
  sampleProductData,
  {
    id: "PROD-102",
    title: "Field Utility Jacket",
    brand: "NORTHLINE SUPPLY",
    category: "Workwear",
    condition: "New · Grade A",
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
    variants: createApparelVariants("NL-048", (colorIndex) =>
      colorIndex % 2 === 0 ? "/products/field-jacket.svg" : "/products/outerwear-rack.jpg", 148),
  },
  {
    id: "PROD-103",
    title: "Mobile Packing Kit",
    brand: "OPSFIELD GEAR",
    category: "Packaging",
    condition: "New",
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
  variants: [
    { productVariantId: 201, sizeLabel: "Small", price: 189.0, availableQuantity: 12 },
    { productVariantId: 202, sizeLabel: "Medium", price: 189.0, availableQuantity: 28 },
    { productVariantId: 203, sizeLabel: "Large", price: 189.0, availableQuantity: 0 },
  ],
};

export const sampleGridPackageDetails = {
  title: "Heavy-Duty Insulated Shipper · PKG-2048",
  type: "Fragile",
  typeColor: "#e11d48",
  typeVariant: "solid" as const,
  images: [
    { src: "/products/packing-kit.svg", alt: "Insulated shipping box" },
  ],
  dimensions: { length: 67, width: 19, height: 52, unit: "cm" },
};

export const sampleGridProductVariants = [
  {
    id: "variant-xl-olive",
    label: "XL · Olive",
    fallbackLabel: "O",
    images: [{ src: "/products/field-jacket.svg", alt: "Olive jacket, front" }],
  },
  {
    id: "variant-m-black",
    label: "M · Black",
    fallbackLabel: "B",
    images: [{ src: "/products/quilted-jacket.jpg", alt: "Black jacket, detail" }],
  },
  {
    id: "variant-s-stone",
    label: "S · Stone",
    fallbackLabel: "S",
    images: [{ src: "/products/outerwear-rack.jpg", alt: "Stone jacket, warehouse" }],
  },
];

export const sampleGridProductDetails = {
  productId: 2048,
  title: "Thermal Shell Heavyweight Parka",
  brand: "Arc-Ops Apparel",
  categories: ["Apparel", "Outerwear", "Insulated Jackets"],
  images: sampleGridProductVariants[0].images,
  imageVariants: sampleGridProductVariants,
};

export const sampleInventoryHub = {
  id: "loc-toronto-west",
  name: "Toronto West Logistics Hub",
  code: "YYZ · WAREHOUSE 04",
  address: "88 Sterling Road, Building B",
  city: "Toronto",
  country: "Canada",
  onHand: 412,
  reorderPoint: 150,
  maxStockLevel: 800,
  unitLabel: "units",
  restockDate: "2026-10-18T09:00:00-04:00",
  inventoryValue: 58940.0,
  currency: "USD",
  locale: "en-CA",
  contactName: "Elena Rostova",
  contactPhone: "+1 (416) 555-0184",
  contactCountryCode: "CA",
  contactEmail: "elena.rostova@simplishelf.com",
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
  totalProducts: 412,
  totalPackages: 50,
};

export const samplePickupLocation = {
  id: "pickup-chi-01",
  name: "Chicago Central Hub",
  address: "1400 Logistics Way, Joliet, IL 60431",
  hours: "Mon - Fri: 8:00 AM - 6:00 PM",
  phone: "+1 (312) 555-0199",
  isDefault: true,
};



