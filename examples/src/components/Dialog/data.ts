export const sampleDialogConfig = {
  title: "Confirm Bulk Action",
  content: "Are you sure you want to approve and tender 12 purchase orders for freight booking?",
  confirmLabel: "Yes, approve orders",
  cancelLabel: "No, keep them",
  closeButtonLabel: "Close confirmation dialog",
  processingLabel: "Approving orders...",
  triggerLabel: "Launch confirmation dialog",
  confirmationAlert: "Purchase orders approved.",
};

export const sampleProductVariantTabs = [
  {
    id: "var-s-blk",
    title: "Small",
    subtitle: "Black",
    colorHex: "#17191b",
    previewUrl: "/products/quilted-jacket.jpg",
    images: [
      { key: "main", label: "Main", url: "/products/quilted-jacket.jpg" },
      { key: "front", label: "Front", url: "/products/outerwear-rack.jpg" },
    ],
  },
  {
    id: "var-m-grn",
    title: "Medium",
    subtitle: "Forest Green",
    colorHex: "#1f5d42",
    previewUrl: "/products/outerwear-rack.jpg",
    images: [
      { key: "main", label: "Main", url: "/products/outerwear-rack.jpg" },
      { key: "front", label: "Front", url: "/products/quilted-jacket.jpg" },
    ],
  },
  {
    id: "var-l-olv",
    title: "Large",
    subtitle: "Olive",
    colorHex: "#65745b",
    previewUrl: "/products/quilted-jacket.jpg",
    images: [
      { key: "main", label: "Main", url: "/products/quilted-jacket.jpg" },
    ],
  },
  {
    id: "var-xl-snd",
    title: "Extra Large",
    subtitle: "Sand",
    colorHex: "#c4ad8a",
    previewUrl: "/products/outerwear-rack.jpg",
    images: [
      { key: "main", label: "Main", url: "/products/outerwear-rack.jpg" },
      { key: "details", label: "Details", url: "/products/quilted-jacket.jpg" },
    ],
  },
];

const colorOptions = [
  { label: "Black", hex: "#17191b", code: "BLK" },
  { label: "Tactical Olive", hex: "#5d684f", code: "OLV" },
  { label: "Forest Green", hex: "#1f5d42", code: "FOR" },
  { label: "Midnight Navy", hex: "#263b58", code: "NVY" },
  { label: "Desert Sand", hex: "#c8b99b", code: "SND" },
  { label: "Charcoal", hex: "#45484c", code: "CHR" },
  { label: "Crimson Red", hex: "#a63d3d", code: "RED" },
  { label: "Slate Blue", hex: "#66788e", code: "SLT" },
];

const sizeOptions = [
  { label: "Extra Small", code: "XS" },
  { label: "Small", code: "S" },
  { label: "Medium", code: "M" },
  { label: "Large", code: "L" },
  { label: "Extra Large", code: "XL" },
  { label: "2X Large", code: "XXL" },
];

const packagingOptions = [
  { type: "Single Unit", qty: 1, unit: "unit", weightMult: 1, priceMult: 1 },
  { type: "6-Pack Inner Box", qty: 6, unit: "box", weightMult: 5.8, priceMult: 5.7 },
  { type: "24-Pack Master Carton", qty: 24, unit: "carton", weightMult: 23, priceMult: 21.6 },
];

const photoSets: Record<string, Array<{ url: string; label: string }>> = {
  BLK: [
    { url: "/products/quilted-jacket.jpg", label: "Midnight Black Front" },
    { url: "/products/outerwear-rack.jpg", label: "Warehouse Pallet Storage" },
    { url: "/products/field-jacket.svg", label: "Technical Blueprint" },
    { url: "/products/quilted-jacket.jpg", label: "Thermal Membrane Seam" },
  ],
  OLV: [
    { url: "/products/field-jacket.svg", label: "Tactical Olive Studio" },
    { url: "/products/outerwear-rack.jpg", label: "Inventory Hanger Rack" },
    { url: "/products/quilted-jacket.jpg", label: "Waterproof Zipper Detail" },
  ],
  FOR: [
    { url: "/products/outerwear-rack.jpg", label: "Forest Green Retail Hang" },
    { url: "/products/field-jacket.svg", label: "Draft Silhouette" },
  ],
  NVY: [
    { url: "/products/quilted-jacket.jpg", label: "Midnight Navy Studio" },
    { url: "/products/field-jacket.svg", label: "Windproof Storm Flap" },
  ],
  SND: [
    { url: "/products/outerwear-rack.jpg", label: "Desert Sand Warehouse View" },
    { url: "/products/quilted-jacket.jpg", label: "Reinforced Cuff" },
  ],
  CHR: [
    { url: "/products/field-jacket.svg", label: "Charcoal Technical Flat" },
    { url: "/products/outerwear-rack.jpg", label: "Stock Carton Placement" },
  ],
  RED: [
    { url: "/products/quilted-jacket.jpg", label: "Crimson Red Studio View" },
    { url: "/products/field-jacket.svg", label: "Seam Architecture" },
  ],
  SLT: [
    { url: "/products/outerwear-rack.jpg", label: "Slate Blue Pallet Storage" },
    { url: "/products/quilted-jacket.jpg", label: "Collar Insulation" },
  ],
};

let variantCounter = 1001;

export const sampleLargeProductVariants = colorOptions.flatMap((color) =>
  sizeOptions.flatMap((size) =>
    packagingOptions.map((pkg) => {
      const id = `var-${color.code.toLowerCase()}-${size.code.toLowerCase()}-${pkg.qty}`;
      const sku = `ARC-TS-${size.code}-${color.code}${pkg.qty > 1 ? `-${pkg.qty}PK` : ""}`;
      const upc = String(850041000000 + (variantCounter % 900000));
      const basePrice = 245;
      const price = Math.round(basePrice * pkg.priceMult);
      const discount = pkg.qty > 1 ? 15 : size.code === "S" ? 10 : 0;
      const weightKgs = Number((0.75 * pkg.weightMult).toFixed(2));
      const photos = photoSets[color.code] ?? photoSets.BLK;

      variantCounter += 1;

      return {
        id,
        sku,
        upc,
        title: "Thermal Shell Heavyweight Parka",
        sizeLabel: size.label,
        colorLabel: color.label,
        color: color.hex,
        colorHex: color.hex,
        packageType: pkg.type,
        packageQuantity: pkg.qty,
        packageUnit: pkg.unit,
        price,
        currency: "USD",
        discount,
        isDiscountPercent: true,
        condition: "NEW",
        model: "ARC-TS-089",
        certificate: "OEKO-TEX® STANDARD 100",
        weightKgs,
        dimensions: {
          length: pkg.qty > 1 ? 52 : 40,
          breadth: pkg.qty > 1 ? 40 : 30,
          height: pkg.qty > 1 ? 28 : 8,
          unit: "cm",
        },
        availableStock: 24 + ((color.code.charCodeAt(0) + size.code.charCodeAt(0) * 7) % 85),
        pickupLocations: [
          { pickupLocationId: 701, locationName: "Toronto West Logistics Hub", availableStock: 18 + (variantCounter % 30) },
          { pickupLocationId: 702, locationName: "Denver Fulfillment Hub", availableStock: 12 + (variantCounter % 20) },
          { pickupLocationId: 703, locationName: "Austin Distribution Center", availableStock: 8 + (variantCounter % 15) },
        ],
        images: photos,
        previewUrl: photos[0]?.url,
      };
    })
  )
);


