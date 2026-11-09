import type { ProductCardData } from "@simplishelf/opscards";

export const sampleProductData: ProductCardData = {
  id: "PROD-101",
  title: "Thermal Shell Heavyweight Parka",
  brand: "ARC-OPS APPAREL",
  category: "Outerwear & Insulation",
  condition: "Brand New · Grade A",
  images: [
    { src: "/products/quilted-jacket.jpg", alt: "Thermal shell parka front view" },
    { src: "/products/outerwear-rack.jpg", alt: "Hanger view in warehouse" },
  ],
  description: "Durable waterproof shell engineered for cold chain warehouse logistics and extreme weather operations.",
  sku: "ARC-TS-089-BLK",
  price: 245.0,
  compareAtPrice: 289.0,
  currency: "USD",
  locale: "en-US",
  badge: "High Velocity Stock",
  discountPercent: 15,
  specs: {
    Fabric: "3-Layer GORE-TEX Pro",
    Insulation: "850 Fill Power Down",
    Weight: "780 g",
    Rating: "-25°C Cold Rating",
  },
};

export const sampleLineItem = {
  productId: 101,
  productVariantId: 202,
  title: "Thermal Shell Heavyweight Parka",
  productTitle: "Thermal Shell Heavyweight Parka",
  variantLabel: "Midnight Black / XL",
  sku: "ARC-TS-089-XL-BLK",
  quantity: 24,
  pricePerUnit: 245.0,
  currency: "USD",
  mainImageUrl: "/products/quilted-jacket.jpg",
  productImageUrl: "/products/quilted-jacket.jpg",
  lineTotal: 5880.0,
  totalAvailableStock: 120,
  images: [
    { url: "/products/quilted-jacket.jpg", label: "Midnight Black parka" },
    { url: "/products/outerwear-rack.jpg", label: "Warehouse rack view" },
  ],
  product: {
    title: "Thermal Shell Heavyweight Parka",
    color: "#0f172a",
    countryOfManufacture: "Canada",
    warrantyInformation: "Lifetime warranty against manufacturing defects in extreme operational conditions.",
    returnPolicy: "Free warehouse exchanges within 30 days of shipment receipt.",
    currency: "USD",
  },
  variant: {
    sku: "ARC-TS-089-XL-BLK",
    sizeLabel: "Midnight Black / XL",
    color: "#0f172a",
    availableQuantity: 120,
    price: 245.0,
    weightKgs: 0.78,
    length: 42,
    breadth: 32,
    height: 8,
  },
};

export const sampleStorefrontProduct = {
  productId: 101,
  title: "AeroVent Minimalist Trench",
  brand: "ARC-OPS",
  price: 189.0,
  currency: "USD",
  discount: 20,
  isDiscountPercent: true,
  mainImageUrl: "/products/quilted-jacket.jpg",
  condition: "Brand New",
  variants: [
    { productVariantId: 201, sizeLabel: "Small", price: 189.0, availableQuantity: 12 },
    { productVariantId: 202, sizeLabel: "Medium", price: 189.0, availableQuantity: 28 },
    { productVariantId: 203, sizeLabel: "Large", price: 189.0, availableQuantity: 0 },
  ],
};

