import type { PackageAccordionItem } from "@simplishelf/opscards";
export const samplePackageAccordionGroups: PackageAccordionItem[] = [
  {
    packageId: 14,
    packageName: "Medium corrugated carton",
    packageType: "Corrugated Box",
    boxCount: 2,
    totalCost: 6.50,
    totalUnits: 8,
    dimensions: "50 × 40 × 32 cm",
    weightLimit: "8 kg",
    packedWeight: "4.9 kg",
    products: [
      { title: "Thermal Shell Heavyweight Parka", variant: "XL / Midnight Black", sku: "ARC-TS-089-XL-BLK-1", quantity: 6 },
      { title: "Insulated alpine gloves", variant: "Large / Black", sku: "GLV-ALP-002-BLK-LG", quantity: 2 },
    ],
  },
  {
    packageId: 36,
    packageName: "Thermal accessory mailer",
    packageType: "Padded mailer",
    boxCount: 1,
    totalCost: 2.75,
    totalUnits: 6,
    dimensions: "38 × 28 × 8 cm",
    weightLimit: "5 kg",
    packedWeight: "3.6 kg",
    products: [
      { title: "Insulated alpine gloves", variant: "Large / Black", sku: "GLV-ALP-002-BLK-LG", quantity: 6 },
    ],
  },
];
