import type { PackageAccordionItem, PackageAccordionListProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const productGallerySources = [
  "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1520004434532-668416a08753?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80",
];

const productGalleryImages = (primaryImage: string, offset: number): string[] => [
  primaryImage,
  ...Array.from({ length: 11 }, (_, index) => productGallerySources[(offset + index) % productGallerySources.length]),
];

const packageProducts = [
  {
    productId: 101,
    productVariantId: 202,
    product: { productId: 101, title: "Thermal Shell Heavyweight Parka", mainImageUrl: "/products/quilted-jacket.jpg", images: productGalleryImages("/products/quilted-jacket.jpg", 0) },
    variant: { productVariantId: 202, sizeLabel: "XL / Midnight Black", color: "#111827", colorLabel: "Midnight Black", sku: "ARC-TS-089-XL-BLK", weightKgs: 0.62 },
  },
  {
    productId: 102,
    productVariantId: 203,
    product: { productId: 102, title: "Insulated alpine gloves", mainImageUrl: "/products/alpine-gloves.svg", images: productGalleryImages("/products/alpine-gloves.svg", 5) },
    variant: { productVariantId: 203, sizeLabel: "Large / Black", color: "#172033", colorLabel: "Black", sku: "ARC-IG-032-L-BLK", weightKgs: 0.18 },
  },
  {
    productId: 103,
    productVariantId: 204,
    product: { productId: 103, title: "Merino wool thermal base layer", mainImageUrl: "/products/field-jacket.svg", images: productGalleryImages("/products/field-jacket.svg", 10) },
    variant: { productVariantId: 204, sizeLabel: "Medium / Heather Grey", color: "#64748b", colorLabel: "Heather Grey", sku: "ARC-MW-014-M-GRY", weightKgs: 0.34 },
  },
];

export const packageAccordionListData: PackageAccordionItem[] = [
  {
    packageId: 34,
    quantityUsed: 1,
    totalUnits: 10,
    totalCost: 9.25,
    totalWeightKgs: 5.32,
    packageInfo: { packageId: 34, packageName: "Insulated shipping carton", packageType: "Fragile", pricePerUnit: 9.25, length: 60, breadth: 40, height: 35, maxWeight: 10 },
    productDetails: [{ productId: 101, productVariantId: 202, quantity: 8 }, { productId: 102, productVariantId: 203, quantity: 2 }],
  },
  {
    packageId: 35,
    quantityUsed: 1,
    totalUnits: 8,
    totalCost: 6.5,
    totalWeightKgs: 4.08,
    packageInfo: { packageId: 35, packageName: "Reinforced apparel carton", packageType: "Double-wall carton", pricePerUnit: 6.5, length: 50, breadth: 40, height: 32, maxWeight: 8 },
    productDetails: [{ productId: 101, productVariantId: 202, quantity: 6 }, { productId: 102, productVariantId: 203, quantity: 2 }],
  },
  {
    packageId: 36,
    quantityUsed: 1,
    totalUnits: 6,
    totalCost: 2.75,
    totalWeightKgs: 1.08,
    packageInfo: { packageId: 36, packageName: "Thermal accessory mailer", packageType: "Padded mailer", pricePerUnit: 2.75, length: 38, breadth: 28, height: 8, maxWeight: 5 },
    productDetails: [{ productId: 102, productVariantId: 203, quantity: 6 }],
  },
  {
    packageId: 37,
    quantityUsed: 1,
    totalUnits: 7,
    totalCost: 5.8,
    totalWeightKgs: 3.02,
    packageInfo: { packageId: 37, packageName: "Weatherproof gear carton", packageType: "Water-resistant", pricePerUnit: 5.8, length: 48, breadth: 36, height: 28, maxWeight: 9 },
    productDetails: [{ productId: 101, productVariantId: 202, quantity: 4 }, { productId: 102, productVariantId: 203, quantity: 1 }, { productId: 103, productVariantId: 204, quantity: 2 }],
  },
  {
    packageId: 38,
    quantityUsed: 1,
    totalUnits: 5,
    totalCost: 4.4,
    totalWeightKgs: 2.28,
    packageInfo: { packageId: 38, packageName: "Thermal apparel carton", packageType: "Recyclable carton", pricePerUnit: 4.4, length: 44, breadth: 34, height: 24, maxWeight: 7 },
    productDetails: [{ productId: 101, productVariantId: 202, quantity: 2 }, { productId: 102, productVariantId: 203, quantity: 1 }, { productId: 103, productVariantId: 204, quantity: 2 }],
  },
];

export const packageAccordionListProps: PackageAccordionListProps = {
  packages: packageAccordionListData,
  productsLookup: packageProducts,
  currency: "USD",
  defaultExpanded: 0,
  accordionMode: true,
  testId: "shipment-package-contents-example",
  onToggle: (item, index, isOpen) => logToShowcaseConsole(
    `[PackageAccordionList] ${isOpen ? "expanded" : "collapsed"} ${item.packageInfo?.packageName ?? `package ${index + 1}`}`,
  ),
};
