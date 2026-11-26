import type { GridChipAddressLabels, GridExternalIdentifiersCellOptions, GridIdentifierListLabels, TableAsJsonLabels } from "@simplishelf/opscards";

export const sampleGridChipAddressLabels: GridChipAddressLabels = {
  addressTitleTemplate: "Address {index}",
  triggerAriaTemplate: "Open {label}: {citySummary}",
  shippingCell: {
    addressTitle: "Shipping address",
    primary: "Primary",
    email: "Email",
    phone: "Phone",
    emptyText: "Not provided",
  },
};

export const sampleGridIdentifierListLabels: GridIdentifierListLabels = {
  titleTemplate: "{label} IDs",
  defaultSubtitle: "Identifiers attached to this record",
  emptyText: "No IDs provided.",
  totalTemplate: "{count} total",
  identifiersAriaTemplate: "{count} {label} identifiers",
  triggerAriaTemplate: "{count} {label}",
};

export const sampleGridIdentifierListContext = {
  recordId: "PO-8819",
  description: "Purchase order row · import identifiers",
};

export const sampleGridExternalIdentifierOptions: GridExternalIdentifiersCellOptions = {
  triggerLabel: "External IDs",
  title: "External location identifiers",
  subtitle: "Carrier and address platform identifiers",
  emptyText: "No external identifiers are assigned",
  listLabels: {
    titleTemplate: "{label}",
    defaultSubtitle: "Identifiers connected to this pickup location",
    emptyText: "No identifiers are available",
    totalTemplate: "{count} identifiers",
    identifiersAriaTemplate: "{count} {label}",
    triggerAriaTemplate: "Show {count} {label}",
  },
  field: "externalIds",
  sources: [
    { field: "shipRocketPickupLocationId", label: "ShipRocket" },
    { field: "shippoAddressId", label: "Shippo" },
  ],
};

export const sampleGridExternalIdentifierRows = [
  {
    locationName: "Austin Distribution Center",
    externalIds: [
      { provider: "ShipRocket", id: "sr_loc_8f43a90d2e6b4c7a" },
      { provider: "Shippo", externalId: "adr_01JX8K6M4V2N9Q7T5W3Y1Z0ABC" },
    ],
  },
  {
    locationName: "Toronto North Warehouse",
    shipRocketPickupLocationId: "SR-TOR-009873421650987234",
    shippoAddressId: "shippo_address_6d219a84-e603-4c62-a081-9ef0d51278c4",
  },
];

export const sampleTableAsJsonTitle = "Purchase order payload";

export const sampleTableAsJsonLabels: TableAsJsonLabels = {
  arrayType: "Array",
  objectType: "Object",
  emptyEntries: "No entries",
  nullValue: "null",
  undefinedValue: "undefined",
  booleanType: "boolean",
  numberType: "number",
  nullType: "null",
  undefinedType: "undefined",
  stringType: "string",
  rootLabel: "Root",
  subtitle: "Explore fields and nested values",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  copyJson: "Copy JSON",
  copied: "Copied",
  expandAllAriaLabel: "Expand all fields",
  collapseAllAriaLabel: "Collapse all fields",
};

export const sampleJsonData = {
  exportId: "exp_01JAX8M4R2K6Q9T3W7Y5Z1C0VN",
  generatedAt: "2026-11-11T14:32:08.421Z",
  environment: "production",
  dryRun: false,
  order: {
    id: "PO-8819",
    status: "partially_fulfilled",
    priority: "expedited",
    currency: "USD",
    subtotal: 10792.5,
    discount: 450,
    tax: 853.39,
    total: 11195.89,
    customerNote: null,
    supplier: {
      id: "sup_northstar_204",
      name: "Northstar Retail Group",
      email: "purchasing@northstar.example",
      phone: {
        countryCode: "+1",
        nationalNumber: "5125550194",
        verified: true,
      },
      billingAddress: {
        line1: "410 Congress Avenue",
        line2: "Floor 12",
        city: "Austin",
        region: "TX",
        postalCode: "78701",
        country: "US",
      },
    },
    lines: [
      {
        lineId: "line_001",
        sku: "ARC-TS-089-BLK-XL",
        name: "Thermal Shell Heavyweight Parka",
        quantity: 24,
        unitPrice: 245,
        lineTotal: 5880,
        backordered: false,
        variant: { color: "Midnight Black", size: "XL" },
        attributes: ["waterproof", "recycled-shell", "winter-2026"],
      },
      {
        lineId: "line_002",
        sku: "ARC-VN-102-GRY-M",
        name: "Merino Transit Vest",
        quantity: 18,
        unitPrice: 189.5,
        lineTotal: 3411,
        backordered: true,
        expectedRestock: "2026-11-18",
        variant: { color: "Graphite", size: "M" },
        attributes: ["merino-wool", "layering"],
      },
      {
        lineId: "line_003",
        sku: "OPS-PK-220-OLV",
        name: "Mobile Packing Kit",
        quantity: 15,
        unitPrice: 100.1,
        lineTotal: 1501.5,
        backordered: false,
        variant: { color: "Olive", size: null },
        attributes: [],
      },
    ],
    fulfillment: {
      status: "in_progress",
      packages: [
        {
          trackingNumber: "1Z84X20E0391457721",
          carrier: "UPS",
          shippedAt: "2026-11-10T18:05:00Z",
          deliveredAt: null,
          lineIds: ["line_001", "line_003"],
          weightKg: 42.75,
        },
        {
          trackingNumber: null,
          carrier: "DHL Express",
          shippedAt: null,
          deliveredAt: null,
          lineIds: ["line_002"],
          weightKg: 16.2,
        },
      ],
    },
    approvals: {
      required: true,
      approved: true,
      approvedBy: "alex.morgan@example.com",
      approvedAt: "2026-11-09T16:48:12Z",
    },
    tags: ["key-account", "cold-weather", "q4-restock"],
    auditTrail: [
      { at: "2026-11-09T15:12:04Z", action: "created", actor: "maya.chen@example.com" },
      { at: "2026-11-09T16:48:12Z", action: "approved", actor: "alex.morgan@example.com" },
      { at: "2026-11-10T18:05:00Z", action: "partially_shipped", actor: "system", automated: true },
    ],
  },
  pagination: { page: 1, pageSize: 50, totalRecords: 1, nextCursor: null },
};

export const sampleGridIds = [
  "8f902b10-294a-48ac-b021-9981240a1b2c",
  "a4c76c19-28bf-4cdd-9a38-11f68ac69a54",
  "3b9d5402-8df2-4a5d-b013-6c7f47e285f0",
] as const;

export const sampleGridAddresses = [
  {
    id: "addr-us-01",
    type: "Warehouse",
    nickname: "Austin Distribution Center",
    isPrimary: true,
    recipient: "Sofia Bennett",
    streetAddress: "410 Congress Avenue",
    streetAddress2: "Floor 12",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
    email: "sofia.bennett@example.com",
    phone: "+1 512 555 0194",
    color: "#0f766e",
    variant: "solid",
  },
  {
    id: "addr-gb-02",
    type: "Returns",
    nickname: "London Returns Hub",
    recipient: "Oliver Grant",
    streetAddress: "18 Finsbury Square",
    city: "London",
    postalCode: "EC2A 1AH",
    country: "United Kingdom",
    email: "oliver.grant@example.co.uk",
    phone: "+44 20 7946 0958",
    color: "#7c3aed",
    variant: "outlined",
  },
] as const;

export const sampleGridUser = {
  id: "usr_1042",
  firstName: "Sofia",
  lastName: "Bennett",
  email: "sofia.bennett@example.com",
  phone: "+1 512 555 0194",
  countryCode: "US",
  profilePicture: "/avatars/sofia-bennett.svg",
  addresses: [
    {
      id: "addr-work-austin",
      type: "Work",
      nickname: "Austin office",
      recipient: "Sofia Bennett",
      streetAddress: "410 Congress Avenue",
      streetAddress2: "Floor 12",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "United States",
      color: "#0f766e",
    },
    {
      id: "addr-home-london",
      type: "Home",
      nickname: "London home",
      recipient: "Sofia Bennett",
      streetAddress: "18 Finsbury Square",
      city: "London",
      postalCode: "EC2A 1AH",
      country: "United Kingdom",
      color: "#7c3aed",
      variant: "outlined",
    },
  ],
} as const;

export const sampleGridAudit = {
  actor: {
    name: "Sofia Bennett",
    email: "sofia.bennett@example.com",
  },
  timestamp: "2026-10-20T10:59:00.000Z",
} as const;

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
  dimensions: { length: 67, width: 19, height: 52, unit: "cm" },
};

export const sampleGridProductVariants = [
  {
    id: "variant-xl-olive",
    label: "XL · Olive",
    fallbackLabel: "O",
    images: [
      { src: "/products/field-jacket.svg", alt: "Olive jacket, front" },
      { src: "/products/quilted-jacket.jpg", alt: "Olive jacket, detail" },
      { src: "/products/outerwear-rack.jpg", alt: "Olive jacket, full profile" },
      { src: "/products/field-jacket.svg", alt: "Olive jacket, side" },
      { src: "/products/quilted-jacket.jpg", alt: "Olive jacket, lining" },
    ],
  },
  {
    id: "variant-m-black",
    label: "M · Black",
    fallbackLabel: "B",
    images: [
      { src: "/products/quilted-jacket.jpg", alt: "Black jacket, detail" },
      { src: "/products/outerwear-rack.jpg", alt: "Black jacket, studio" },
      { src: "/products/field-jacket.svg", alt: "Black jacket, front" },
      { src: "/products/quilted-jacket.jpg", alt: "Black jacket, back" },
      { src: "/products/outerwear-rack.jpg", alt: "Black jacket, packaging" },
    ],
  },
  {
    id: "variant-s-stone",
    label: "S · Stone",
    fallbackLabel: "S",
    images: [
      { src: "/products/outerwear-rack.jpg", alt: "Stone jacket, warehouse" },
      { src: "/products/field-jacket.svg", alt: "Stone jacket, flat lay" },
      { src: "/products/quilted-jacket.jpg", alt: "Stone jacket, texture" },
      { src: "/products/outerwear-rack.jpg", alt: "Stone jacket, modeled" },
      { src: "/products/field-jacket.svg", alt: "Stone jacket, tag detail" },
    ],
  },
];

export const sampleGridProductDetails = {
  productId: 2048,
  title: "Thermal Shell Heavyweight Parka",
  brand: "Arc-Ops Apparel",
  categories: ["Apparel", "Outerwear", "Insulated Jackets"],
  images: sampleGridProductVariants[0].images,
};

export const sampleGridProductItem = {
  productId: 2048,
  productVariantId: 9021,
  sku: "ARC-TS-089-XL-OLV",
  sizeLabel: "XL",
  colorLabel: "Olive",
  color: "#526348",
  upc: "850041239817",
  hsCode: "6201.40.90",
  price: 245,
  currency: "USD",
  discount: 15,
  isDiscountPercent: true,
  length: 42,
  breadth: 32,
  height: 8,
  weightKgs: 0.78,
  condition: "NEW_WITH_TAGS",
  itemAvailableFrom: "2026-11-17T15:30:00Z",
  expiryDate: "2027-12-14",
  images: sampleGridProductVariants[0].images,
  pickupLocations: [
    { pickupLocationId: 104, locationName: "Austin Distribution Center", availableStock: 42 },
    { pickupLocationId: 208, locationName: "Denver Fulfillment Hub", availableStock: 18 },
    { pickupLocationId: 315, locationName: "Toronto North Warehouse", availableStock: 7 },
  ],
};

export const sampleGridPurchaseOrder = {
  purchaseOrderNumber: "PO-10291",
  vendor: "Nike Global Supply Chain",
  vendorNumber: "VEND-8842",
  status: "APPROVED",
  priority: "High",
  expectedDelivery: "2026-11-28T12:00:00",
  currency: "USD",
  grandTotal: 13440,
  pendingAmount: 0,
};

export const sampleGridShippingAddress = {
  nameOnAddress: "Avery Chen",
  emailOnAddress: "avery.chen@example.com",
  phoneOnAddress: "+1 (415) 555-2671",
  phoneCountryCode: "US",
  streetAddress: "1 Microsoft Way",
  streetAddress2: "Receiving Suite",
  city: "Redmond",
  state: "WA",
  postalCode: "98052",
  country: "United States",
};

export const sampleGridAssignedCreated = {
  assignedTo: {
    firstName: "Sofia",
    lastName: "Bennett",
    email: "sofia.bennett@simplishelf.com",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdBy: {
    firstName: "Jordan",
    lastName: "Rivera",
    email: "jordan.rivera@simplishelf.com",
    createdAt: "2026-10-29T14:16:00Z",
  },
};

export const sampleGridResources = [
  { key: "products", kind: "products" as const, label: "Products", ariaLabel: "Products: 3 items", count: 3, color: "#2563eb", title: "View ordered products" },
  { key: "shipments", kind: "shipments" as const, label: "Shipment plans", ariaLabel: "Shipment plans: 1 shipment", count: 1, color: "#0f766e", title: "View shipment plans" },
  { key: "financials", kind: "financials" as const, label: "Financials", ariaLabel: "Open financials", color: "#15803d", title: "View financials" },
  { key: "payments", kind: "payments" as const, label: "Payments", ariaLabel: "Payments: 0 payments", count: 0, color: "#7c3aed", title: "View payments" },
  { key: "attachments", kind: "attachments" as const, label: "Attachments", ariaLabel: "Attachments: 2 files", count: 2, color: "#475569", title: "Download purchase order attachments" },
];

export const sampleGridCompany = {
  company: "Juniper Works",
  title: "Product Manager",
  companySize: 42,
  annualRevenue: 1450000,
};

export const sampleGridMetrics = [
  { label: "Open purchase orders", value: "28", icon: "↗", tone: "blue" },
  { label: "Items awaiting receipt", value: "1,248", icon: "▦", tone: "green" },
  { label: "On-time fulfillment", value: "96.4%", icon: "✓", tone: "teal" },
  { label: "At-risk shipments", value: "7", icon: "!", tone: "amber" },
] as const;


