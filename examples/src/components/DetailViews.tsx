import { ViewPackageDetails, ViewPickupLocationDetails, ViewUserDetails, ViewUserGroupDetails, ProductDetailsPhotoGallery, ViewPurchaseOrderDetails, ViewOrderDetails, ViewLeadDetails } from "@simplishelf/opscards";
import type { ComponentDoc } from "../types";
import { logToShowcaseConsole } from "../utils/showcaseLogger";
import { sampleProductImageGalleryLabels } from "./Products/data";
import { sampleInventoryLocationCardLabels, sampleProductStockLocationLabels } from "./FulfillmentCenters/data";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "./Tables/pickupLocationInventoryGridOptions";
import { sampleShipmentPlans } from "./OrderAndShipments/data";
import { sampleFulfillmentShipmentLabels } from "./OrderAndShipments/shipmentLabels";
import { tableSamples } from "./Tables/data";

const pickupLocationData = {
  pickupLocationId: 81,
  locationName: "Austin Distribution Center",
  facilityType: "Regional Fulfillment Hub",
  status: "Open",
  country: "United States",
  currency: "USD",
  shipRocketPickupLocationId: "SR-78701",
  shippoAddressId: "SHP-2026-TX",
  address: {
    nickname: "Primary Logistics Facility",
    streetAddress: "1400 Logistics Parkway",
    streetAddress2: "Receiving Dock Bays 12-18, Level 2",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
    nameOnAddress: "Elena Rostova",
    emailOnAddress: "elena.rostova@simplishelf.com",
    phoneOnAddress: "+1 (512) 555-0184",
  },
  contactName: "Elena Rostova",
  contactEmail: "elena.rostova@simplishelf.com",
  contactPhone: "+1 (512) 555-0184",
  inventory: {
    reorderPoint: 180,
    criticalStockLevel: 60,
    maxStockLevel: 420,
    restockDate: "2026-11-25T10:00:00-05:00",
    inventoryValue: 68400,
    packageReorderPoint: 100,
    packageCriticalStockLevel: 25,
    packageMaxStockLevel: 320,
    packageRestockDate: "2026-11-28T08:00:00-05:00",
    packageInventoryValue: 5320,
    ordersPendingPickup: 23,
    ordersInTransit: 64,
    returnsInTransit: 6,
    uniqueProductsCount: pickupLocationInventoryProductRows.length,
    uniquePackagesCount: pickupLocationInventoryPackageRows.length,
  },
  notes: "Standard receiving hours: Mon-Fri 06:00 - 18:00 CST. Inbound freight carriers must check in at Security Gate 4 with bill of lading and scheduled dock appointment. Temperature-controlled staging available at Bays 14-16.",
  products: [
    { sku: "ARC-MW-104-L-GRY-17", title: "Merino Wool Thermal Base Layer", brand: "Smartwool", category: "Apparel", variant: "Large · Heather Grey", quantity: 120, status: "In Stock" },
    { sku: "ARC-TP-35L-GRN-01", title: "All-Weather Technical Pack", brand: "Arc'teryx", category: "Gear", variant: "35L · Forest Green", quantity: 45, status: "In Stock" },
    { sku: "TNF-SH-MD-BLK-08", title: "Summit Series Hardshell Jacket", brand: "The North Face", category: "Outerwear", variant: "Medium · Black", quantity: 38, status: "In Stock" },
    { sku: "PAT-PF-XL-FOR-22", title: "Thermal Polar Fleece Pullover", brand: "Patagonia", category: "Fleece", variant: "XL · Deep Forest", quantity: 64, status: "In Stock" },
    { sku: "BD-HM-OS-WHT-05", title: "High-Altitude Climbing Helmet", brand: "Black Diamond", category: "Climbing", variant: "One Size · Matte White", quantity: 18, status: "Low Stock" },
  ],
  packages: [
    { name: "Heavy-Duty Insulated Shipper", type: "Fragile", dimensions: "60 × 40 × 35 cm", maxWeight: 18, quantity: 40, unitPrice: 24.95 },
    { name: "Standard Medium Corrugated Box", type: "Standard", dimensions: "45 × 30 × 25 cm", maxWeight: 12, quantity: 85, unitPrice: 8.50 },
    { name: "Large Apparel Carton", type: "Standard", dimensions: "55 × 35 × 20 cm", maxWeight: 10, quantity: 60, unitPrice: 11.20 },
    { name: "Extra Large Pallet Shipper", type: "Fragile", dimensions: "80 × 60 × 50 cm", maxWeight: 35, quantity: 25, unitPrice: 38.00 },
  ],
  createdBy: { name: "Sofia Bennett", email: "operations@simplishelf.com" },
  createdAt: "2026-08-14T09:30:00.000Z",
  modifiedBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" },
  modifiedAt: "2026-10-22T14:45:00.000Z",
};

const pickupLocationLabels = {
  title: "Location details",
  subtitle: "Specifications, facility type, status, and external carrier IDs",
  addressTitle: "Pickup location inventory",
  addressSubtitle: "Address, on-hand stock, package counts, and primary facility contact",
  productsTitle: "Products at this location",
  productsSubtitle: "Inventory SKUs, stock levels, and replenishment status currently assigned to this hub",
  packagesTitle: "Packages at this location",
  packagesSubtitle: "Available shipping cartons and protective packaging material inventory",
  inventoryLocationCard: sampleInventoryLocationCardLabels,
  notesTitle: "Operating Instructions & Notes",
  notesSubtitle: "Facility delivery windows, gate security, and dock receiving guidelines",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  locationName: "Location name",
  facilityType: "Facility type",
  status: "Status",
  shipRocketId: "ShipRocket ID",
  shippoId: "Shippo ID",
  country: "Operating country",
  currency: "Currency",
  empty: "—",
};

const pickupLocationProductGrid = {
  ...pickupLocationInventoryProductGridOptions,
  rows: pickupLocationInventoryProductRows,
};

const pickupLocationPackageGrid = {
  ...pickupLocationInventoryPackageGridOptions,
  rows: pickupLocationInventoryPackageRows,
};

export const pickupLocationDetailsDoc: ComponentDoc = {
  id: "view-pickup-location-details",
  name: "ViewPickupLocationDetails",
  category: "FulfillmentCenters",
  description: "Read-only pickup location specifications, horizontal inventory summary, stocked products and packaging, operating notes, and audit history.",
  tags: ["Fulfillment", "Locations", "Details", "Read-only"],
  props: [
    { name: "data", type: "ViewPickupLocationData", required: true, description: "Location specifications, address, facility contacts, stocked products and packages, plus optional inventory thresholds, capacity, valuations, restock dates, and logistics counts for the horizontal inventory card." },
    { name: "labels", type: "ViewPickupLocationLabels", required: true, description: "Master card titles, field captions, the nested InventoryLocationCard labels, and audit copy." },
    { name: "productGrid", type: "ViewPickupLocationProductGridOptions", required: true, description: "Props for the shared ProductGrid, including complete grid labels, image gallery labels, columns, and cell options. The view maps data.products into grid rows unless rows are supplied. Views, Add/Import actions, and selectors are always disabled." },
    { name: "packageGrid", type: "ViewPickupLocationPackageGridOptions", required: true, description: "Props for the shared PackageGrid, including complete grid labels, image gallery labels, columns, and cell options. The view maps data.packages and location quantities into grid rows unless rows are supplied. Views, Add/Import actions, and selectors are always disabled." },
    { name: "className", type: "string", required: false, description: "Optional root container styling class." },
  ],
  code: `import { ViewPickupLocationDetails, type ViewPickupLocationData, type ViewPickupLocationLabels, type ViewPickupLocationProductGridOptions, type ViewPickupLocationPackageGridOptions } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data: ViewPickupLocationData = ${JSON.stringify(pickupLocationData, null, 2)};
const labels: ViewPickupLocationLabels = ${JSON.stringify(pickupLocationLabels, null, 2)};
const productGrid: ViewPickupLocationProductGridOptions = ${JSON.stringify(pickupLocationProductGrid, null, 2)};
const packageGrid: ViewPickupLocationPackageGridOptions = ${JSON.stringify(pickupLocationPackageGrid, null, 2)};

export default function Example() {
  return <ViewPickupLocationDetails data={data} labels={labels} productGrid={productGrid} packageGrid={packageGrid} />;
}`,
  render: () => <ViewPickupLocationDetails data={pickupLocationData} labels={pickupLocationLabels} productGrid={pickupLocationProductGrid} packageGrid={pickupLocationPackageGrid} />,
};

const packageData = { name:"Heavy-duty insulated shipper", type:"Fragile", length:60, breadth:40, height:35, maxWeight:18, capacity:24, packingWeightLimit:15, currency:"USD", pricePerUnit:24.95, notes:"Keep dry and handle with care.", createdBy:{name:"Sofia Bennett",email:"catalog@example.com"}, createdAt:"2026-09-18T13:45:00.000Z", modifiedBy:{name:"Maya Chen",email:"maya.chen@example.com"}, modifiedAt:"2026-10-29T17:20:00.000Z", images:{main:"/products/packing-kit.svg", front:"/products/outerwear-rack.jpg"}, locations:[{id:1,name:"Austin Distribution Center",packageQuantity:40},{id:2,name:"Toronto North Warehouse",packageQuantity:25}] };
const packageLabels = {
  title: "Package details",
  packageSubtitle: "Specifications, dimensions, weight capacity, and unit pricing",
  notesTitle: "Package notes",
  notesSubtitle: "Storage, packing, and handling notes",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  images: "Package images",
  imagesSubtitle: "Visual angles and product packaging photos",
  locations: "Pickup locations & inventory",
  locationsSubtitle: "Available box quantities across distribution centers and regional hubs",
  name: "Package name",
  type: "Package type",
  length: "Length (cm)",
  breadth: "Breadth (cm)",
  height: "Height (cm)",
  maxWeight: "Max weight (kg)",
  capacity: "Capacity (items)",
  packingWeightLimit: "Packing weight limit (kg)",
  currency: "Currency",
  pricePerUnit: "Price per unit",
  empty: "—",
};
const userData = {
  userId: 1042,
  firstName: "Alex",
  lastName: "Vance",
  fullName: "Alex Vance",
  email: "alex.vance@blackmesa-logistics.example",
  phone: "+1 (512) 555-0194",
  role: "Store Operations Manager",
  accountStatus: "Active",
  status: "Active",
  dateOfBirth: "1990-01-15",
  lastLogin: "2026-11-20T14:32:00Z",
  securityBadges: ["2FA Verified", "Hardware FIDO2", "PCI Compliant", "SSO Linked"],
  address: {
    nickname: "Regional Headquarters",
    streetAddress: "400 Congress Avenue, Suite 1800",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
  groups: [
    {
      id: 101,
      name: "Store Managers",
      description: "Regional store branch operations, inventory oversight, and employee scheduling across Texas facilities.",
      memberCount: 14,
    },
    {
      id: 105,
      name: "Warehouse Logistics Team",
      description: "Inbound stock receiving, cross-dock logistics routing, and regional depot shipment dispatches.",
      memberCount: 28,
    },
    {
      id: 112,
      name: "Procurement Committee",
      description: "Quarterly supplier purchase order approval and vendor SLA contract governance.",
      memberCount: 6,
    },
  ],
  permissions: [
    {
      id: 201,
      code: "PRODUCT_CATALOG_WRITE",
      name: "Manage Product Catalog",
      category: "Product Management",
      description: "Create, update, archive, and manage product specifications, media assets, SKU hierarchies, and pricing rules.",
    },
    {
      id: 204,
      code: "ORDER_FULFILLMENT_EXECUTE",
      name: "Authorize Order Dispatch",
      category: "Logistics",
      description: "Authorize customer order fulfillment routing, generate shipping labels, and assign pickup facilities.",
    },
    {
      id: 208,
      code: "INVENTORY_ALLOCATION_READ",
      name: "Audit Stock Allocations",
      category: "Logistics",
      description: "Review real-time bin storage quantities, reserved inventory counts, and safety threshold alerts.",
    },
    {
      id: 215,
      code: "USER_GROUP_ASSIGN",
      name: "Manage Group Memberships",
      category: "User Management",
      description: "Assign store associate personnel to verified functional working groups and manage departmental access.",
    },
  ],
  notes: "Assigned primary keycard access for Austin Distribution Center Hub 01. Certified for high-value inventory release and courier dispatch authorization. Annual security training completed on October 14, 2026.",
  createdBy: {
    name: "Elena Rostova",
    email: "elena.rostova@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdAt: "2026-01-12T09:00:00Z",
  modifiedBy: {
    name: "Marcus Vance",
    email: "marcus.vance@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  modifiedAt: "2026-11-20T14:32:00Z",
};

const userGroupData = {
  id: 101,
  groupId: 101,
  name: "Store Operations & Regional Managers",
  description: "Executive branch managers and regional supervisors with direct oversight of store point-of-sale, inventory receiving, staff allocation, and local customer escalations.",
  status: "Active",
  memberCount: 14,
  notes: "Members of this group undergo semi-annual PCI-DSS audits and high-value shipment verification training. All members are required to enforce 2-person authorization for manual inventory adjustments exceeding $1,000.",
  members: [
    {
      id: 1001,
      name: "Alex Vance",
      email: "alex.vance@example.com",
      role: "Regional Store Manager",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    {
      id: 1002,
      name: "Sofia Bennett",
      email: "sofia.bennett@example.com",
      role: "Operations Supervisor",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    {
      id: 1003,
      name: "Jordan Rivera",
      email: "jordan.rivera@example.com",
      role: "Fulfillment Lead",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    {
      id: 1004,
      name: "Maya Chen",
      email: "maya.chen@example.com",
      role: "Inventory Controller",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
  ],
  permissions: [
    {
      id: 301,
      code: "STOREFRONT_CATALOG_EDIT",
      name: "Manage In-Store Merchandising",
      category: "Product Management",
      description: "Control digital shelf displays, promotional pricing overrides, and featured product assortments.",
    },
    {
      id: 302,
      code: "INVENTORY_ADJUST_WRITE",
      name: "Cycle Count & Stock Adjustments",
      category: "Logistics",
      description: "Log physical stock discrepancies, damage write-offs, and store transfer acknowledgments.",
    },
    {
      id: 305,
      code: "CUSTOMER_REFUND_APPROVE",
      name: "Approve In-Store Returns & Exchanges",
      category: "Payment Management",
      description: "Authorize immediate POS returns, store credit issuances, and receipt-verified card refunds up to $500.",
    },
    {
      id: 309,
      code: "STAFF_SHIFT_SCHEDULE",
      name: "Employee Shift & Task Delegation",
      category: "User Management",
      description: "Assign daily store operations checklists, fulfillment pick runs, and cashier terminal rotations.",
    },
  ],
  createdBy: {
    name: "System Administrator",
    email: "sysadmin@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdAt: "2026-02-01T08:00:00Z",
  modifiedBy: {
    name: "Alex Vance",
    email: "alex.vance@example.com",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  modifiedAt: "2026-11-18T16:45:00Z",
};

const userViewLabels = {
  title: "Alex Vance",
  subtitle: "Store Operations Manager · Austin Distribution Center · ID #1042",
  description: "Comprehensive identity record, primary address, security credentials, assigned groups, and active permissions.",
  information: "Identity & Personal Details",
  addressTitle: "Primary Address & Location",
  addressSubtitle: "Verified billing and operational headquarters address",
  groupsTitle: "Assigned User Groups",
  groupsSubtitle: "Active departmental groups and team access boundaries",
  permissionsTitle: "Permissions Matrix",
  permissionsSubtitle: "Granular administrative capabilities and role-inherited authorities",
  notesTitle: "Notes & Security Comments",
  notesSubtitle: "Internal administrative remarks, physical provisioning, and hardware access credentials",
  userId: "User ID",
  role: "Role",
  status: "Account status",
  lastLogin: "Last login",
  audit: {
    title: "Audit Trail & Record History",
    createdBy: "Created by",
    modifiedBy: "Last modified by",
    emptyValue: "—",
    locale: "en-US",
    timeZone: "UTC",
  },
  empty: "—",
};

const groupViewLabels = {
  title: "Store Operations & Regional Managers",
  subtitle: "Operations Group · ID #GRP-101 · 14 Members",
  description: "Enterprise group policy specifications, member roster, role permissions matrix, and compliance guidelines.",
  information: "Group Profile & Scope",
  membersTitle: "Assigned Group Members",
  membersSubtitle: "Verified team members currently inheriting this group's permissions",
  permissionsTitle: "Group Permissions Matrix",
  permissionsSubtitle: "Capabilities granted automatically to all assigned group members",
  notesTitle: "Operational Guidelines & Security Policies",
  notesSubtitle: "Compliance requirements, escalation protocols, and dual-authorization rules",
  audit: {
    title: "Audit Trail & Policy Revisions",
    createdBy: "Created by",
    modifiedBy: "Last modified by",
    emptyValue: "—",
    locale: "en-US",
    timeZone: "UTC",
  },
  empty: "—",
};

export const packageDetailsDoc: ComponentDoc = {id:"view-package-details", name:"ViewPackageDetails", category:"Product", description:"Read-only package specifications, images, location inventory, notes, and created/modified user audit details.", tags:["Packages", "Details"], props:[{name:"data",type:"ViewPackageDetailsData",required:true,description:"Package specifications, image sources, location inventory, notes, creator/modifier identity, and timestamps."},{name:"labels / audit / imageGalleryLabels / locationLabels",type:"ViewPackageDetailsLabels / AuditTrailCardLabels / ProductImageGalleryLabels / ProductStockLocationListLabels",required:true,description:"All caller-supplied display copy, audit labels, gallery labels, and location labels."}], code:`import { ViewPackageDetails } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\nconst data = ${JSON.stringify(packageData,null,2)};\nconst labels = ${JSON.stringify(packageLabels,null,2)};\nconst imageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels,null,2)};\nconst locationLabels = ${JSON.stringify(sampleProductStockLocationLabels,null,2)};\nexport default function Example() { return <ViewPackageDetails data={data} labels={labels} imageGalleryLabels={imageGalleryLabels} locationLabels={locationLabels} />; }`, render:()=> <ViewPackageDetails data={packageData} labels={packageLabels} imageGalleryLabels={sampleProductImageGalleryLabels} locationLabels={sampleProductStockLocationLabels} />};
export const identityDetailsDocs: ComponentDoc[] = [
  {
    id: "view-user-details",
    name: "ViewUserDetails",
    category: "User",
    description: "Enterprise master-card user identity view matching SimpliShelf-Admin standards, with profile details, status chips, primary address, assigned groups, permissions matrix, administrative notes, and audit trail.",
    tags: ["Users", "Details", "Master Cards", "Identity"],
    props: [
      { name: "data", type: "ViewUserData", required: true, description: "Caller-owned rich user data including profile, address, groups, permissions, notes, and audit." },
      { name: "labels", type: "ViewIdentityLabels", required: true, description: "Master card titles, subtitles, section headers, and audit labels." },
    ],
    code: `import { ViewUserDetails } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nconst data = ${JSON.stringify(userData, null, 2)};\nconst labels = ${JSON.stringify(userViewLabels, null, 2)};\n\nexport default function Example() {\n  return <ViewUserDetails data={data} labels={labels} />;\n}`,
    render: () => <ViewUserDetails data={userData} labels={userViewLabels} />,
  },
  {
    id: "view-user-group-details",
    name: "ViewUserGroupDetails",
    category: "User",
    description: "Enterprise master-card user group view matching SimpliShelf-Admin standards, with group profile, member roster cards, permissions matrix, operational guidelines, and audit trail.",
    tags: ["Groups", "Details", "Master Cards", "Permissions"],
    props: [
      { name: "data", type: "ViewUserGroupDetailsData", required: true, description: "Caller-owned group data including profile, members, permissions, notes, and audit." },
      { name: "labels", type: "ViewIdentityLabels", required: true, description: "Master card titles, subtitles, section headers, and audit labels." },
    ],
    code: `import { ViewUserGroupDetails } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nconst data = ${JSON.stringify(userGroupData, null, 2)};\nconst labels = ${JSON.stringify(groupViewLabels, null, 2)};\n\nexport default function Example() {\n  return <ViewUserGroupDetails data={data} labels={labels} />;\n}`,
    render: () => <ViewUserGroupDetails data={userGroupData} labels={groupViewLabels} />,
  },
];
const photoUrls = [
  "/products/quilted-jacket.jpg",
  "/products/outerwear-rack.jpg",
  "/products/field-jacket.svg",
  "/products/quilted-jacket.jpg",
  "/products/outerwear-rack.jpg",
  "/products/field-jacket.svg",
];
const photoTitle = "Thermal Shell Heavyweight Parka";
const photoSectionTitle = "Images";
export const photoGalleryDoc: ComponentDoc = {
  id: "product-details-photo-gallery",
  name: "ProductDetailsPhotoGallery",
  category: "Product",
  description: "Product image section styled to match the expanded variant card in ViewProductDetails, with simple URL array support and click console logging.",
  tags: ["Images", "Gallery"],
  props: [
    { name: "images", type: "ProductGalleryImageSource (string[] | Record | Input[])", required: true, description: "Image URLs or gallery image records for the product or variant." },
    { name: "labels", type: "ProductImageGalleryLabels", required: true, description: "Gallery title, image names, accessibility copy, and fallback labels." },
    { name: "sectionTitle", type: "string", required: false, description: "Optional heading for the bordered image section. Defaults to labels.galleryTitle." },
    { name: "icon", type: "ReactNode", required: false, description: "Optional custom icon for the section heading." },
    { name: "onImageClick", type: "(image) => void", required: false, description: "Callback fired when any gallery thumbnail is clicked." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives click events." },
  ],
  dataPreview: { title: photoTitle, sectionTitle: photoSectionTitle, images: photoUrls },
  code: `import { ProductDetailsPhotoGallery } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const images = ${JSON.stringify(photoUrls, null, 2)};

export default function Example() {
  return (
    <ProductDetailsPhotoGallery
      images={images}
      labels={imageGalleryLabels}
      title=${JSON.stringify(photoTitle)}
      sectionTitle=${JSON.stringify(photoSectionTitle)}
      onImageClick={(img) => console.log("[ProductDetailsPhotoGallery] imageClick", img)}
      onCustomConsoleLog={(event, payload) => console.log("[ProductDetailsPhotoGallery]", event, payload)}
    />
  );
}`,
  render: () => (
    <ProductDetailsPhotoGallery
      images={photoUrls}
      labels={sampleProductImageGalleryLabels}
      title={photoTitle}
      sectionTitle={photoSectionTitle}
      onCustomConsoleLog={(event, payload) => logToShowcaseConsole(`[ProductDetailsPhotoGallery] ${event}: ${JSON.stringify(payload)}`)}
    />
  ),
};

const samplePurchaseOrderAttachments = tableSamples.purchaseOrders[0].attachments.map((attachment) => ({
  id: attachment.key,
  name: String(attachment.key).replace(/PO-1001/gu, "PO-10291"),
  mimeType: attachment.mimeType,
  size: attachment.size,
  url: String(attachment.value).replace(/PO-1001/gu, "PO-10291"),
}));

const samplePurchaseOrderTermsHtml = `
  <p><strong>Supplier:</strong> Nike Global Supply Chain &nbsp; <strong>Effective:</strong> September 12, 2026 &nbsp; <strong>Revision:</strong> 3.2</p>
  <p>These terms govern the goods and services supplied under this purchase order. The purchase order, its approved changes, and the documents listed below form the complete agreement for this transaction.</p>

  <h4>1. Order acceptance and changes</h4>
  <ol>
    <li>Supplier must confirm quantities, unit pricing, ship dates, and delivery location within <strong>two business days</strong> of receipt.</li>
    <li>Beginning production, booking freight, or shipping goods constitutes acceptance of the purchase order.</li>
    <li>Changes to quantity, price, specifications, or delivery dates require written approval from the purchasing contact before they take effect.</li>
  </ol>

  <h4>2. Delivery and required documents</h4>
  <p>Deliveries go to Austin Regional Distribution Center, 1400 Logistics Parkway, Austin, TX 78701. The receiving dock accepts scheduled freight Monday through Friday, 6:00 AM–6:00 PM Central Time.</p>
  <table>
    <thead><tr><th>Requirement</th><th>Supplier responsibility</th><th>Timing</th></tr></thead>
    <tbody>
      <tr><td>Dock appointment</td><td>Book with the receiving team and include the purchase order number.</td><td>At least 24 hours before arrival</td></tr>
      <tr><td>Advance shipment notice</td><td>Send carrier, tracking, carton count, and estimated arrival details.</td><td>Within 4 hours of dispatch</td></tr>
      <tr><td>Delivery paperwork</td><td>Provide a packing list, commercial invoice, and country-of-origin declaration.</td><td>Attach one copy to the lead carton</td></tr>
    </tbody>
  </table>
  <ul>
    <li>Each carton must show the purchase order number and scannable GS1-128 labels on two adjacent sides.</li>
    <li>Pallets must be stable, stretch-wrapped, and labeled by SKU and quantity.</li>
    <li>Supplier must notify the buyer promptly if a shipment may arrive late or incomplete.</li>
  </ul>

  <h4>3. Product quality and inspection</h4>
  <p>Goods must be new, authentic, free from defects, and consistent with the approved product specifications, samples, and applicable safety requirements. Substitutions require prior written approval.</p>
  <table>
    <thead><tr><th>Issue</th><th>Notice period</th><th>Resolution</th></tr></thead>
    <tbody>
      <tr><td>Visible transit damage or shortage</td><td>Within 5 business days of receipt</td><td>Replacement, credit, or agreed return</td></tr>
      <tr><td>Latent defect or specification mismatch</td><td>Within 30 calendar days of discovery</td><td>Repair, replacement, or refund at buyer’s election</td></tr>
    </tbody>
  </table>
  <p>Inspection, payment, or receipt does not waive the buyer’s right to report a concealed defect or a quantity discrepancy discovered during normal receiving checks.</p>

  <h4>4. Pricing, invoicing, and payment</h4>
  <dl>
    <div><dt>Payment terms</dt><dd>Net 30 days from receipt of a valid invoice and accepted goods</dd></div>
    <div><dt>Invoice reference</dt><dd>Purchase order number and supplier invoice number required</dd></div>
    <div><dt>Freight and packaging</dt><dd>As itemized on this purchase order; no unapproved surcharges</dd></div>
  </dl>
  <p>Invoices must itemize SKU, shipped quantity, unit price, discounts, taxes, and freight. Disputed amounts may be held while the parties reconcile the discrepancy; undisputed amounts remain payable under the stated terms.</p>

  <h4>5. Compliance and records</h4>
  <ul>
    <li>Supplier will comply with applicable labor, trade, product-safety, and environmental laws.</li>
    <li>Supplier will maintain shipment, inspection, and origin records for at least three years and provide copies on reasonable request.</li>
    <li>Supplier must protect confidential pricing, product specifications, and business information received in connection with this order.</li>
  </ul>
  <blockquote><strong>Receiving note:</strong> Check in at Security Gate 4 and include the purchase order number on all delivery and invoice correspondence.</blockquote>
  <hr />
  <p><small>If a term in a supplier document conflicts with these purchase order terms, these terms control unless an authorized buyer approves the change in writing.</small></p>
`.trim();

const samplePurchaseOrderDetailsData = {
  purchaseOrderId: 10291,
  purchaseOrderNumber: "PO-10291",
  vendorNumber: "VEND-8842",
  vendorName: "Nike Global Supply Chain",
  purchaseOrderStatus: "Approved",
  priority: "High",
  currency: "USD",
  expectedDeliveryDate: "Nov 28, 2026, 12:00 PM",
  paymentTerms: "Net 30 Days",
  termsConditionsHtml: samplePurchaseOrderTermsHtml,
  notes: "Dock Gate 4 check-in required. Pallets must be shrink-wrapped with GS1-128 barcode labels visible on two sides.",
  deliveryAddress: {
    nickname: "Austin Regional Distribution Center",
    nameOnAddress: "Elena Rostova",
    streetAddress: "1400 Logistics Parkway, Dock Bays 14-18",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
    emailOnAddress: "receiving.austin@simplishelf.com",
    phoneOnAddress: "+1 (512) 555-0184",
  },
  orderSummary: {
    productsSubtotal: 12450.00,
    totalDiscount: 620.00,
    packagingFee: 145.00,
    totalShipping: 480.00,
    gstAmount: 985.00,
    grandTotal: 13440.00,
    pendingAmount: 0,
    currency: "USD",
  },
  lead: {
    leadId: 2401,
    firstName: "Marcus",
    lastName: "Vance",
    name: "Marcus Vance",
    email: "marcus.vance@simplishelf.com",
    phone: "+1 (415) 555-0198",
    role: "Senior Procurement Specialist",
    title: "VP of Global Retail Operations",
    avatarUrl: "/avatars/jordan-rivera.svg",
    stage: "Qualified",
    source: "Trade show",
    company: "Apex Retail US",
    companySize: "150–250 employees",
    annualRevenue: "$18.5 million",
    website: "apexretail.example",
    fax: "+1 (415) 555-0199",
    address: {
      streetAddress: "450 Mission Street, Floor 18",
      streetAddress2: "Executive Suite 1800",
      city: "San Francisco",
      state: "CA",
      postalCode: "94105",
      country: "United States",
    },
    assignedAgent: {
      name: "Sofia Bennett",
      email: "sofia.bennett@simplishelf.com",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    labels: [
      { label: "Enterprise Tier", color: "#087d70" },
      { label: "High Intent", color: "#6366f1" },
      { label: "Q4 Pipeline", color: "#d97706" },
    ],
    notes: "Evaluating warehouse management and automated packaging for three fulfillment hubs. Interested in ERP integration and multi-carrier rate optimization; target rollout is Q1 2027.",
  },
  products: [
    { sku: "ARC-MW-104-L-GRY-17", title: "Merino Wool Thermal Base Layer", brand: "Smartwool", category: "Apparel", variant: "Large · Heather Grey", quantity: 150, unitPrice: 38.00, lineTotal: 5700.00, status: "Allocated", taxCategory: "Standard", tags: ["Requires shipping", "Cold weather"], orderWarrantyReturns: { chips: [{ label: "Min · 1", tone: "neutral" }, { label: "Max · 24", tone: "neutral" }], policies: [{ label: "Warranty", title: "Warranty details", tone: "green" }, { label: "Return policy", title: "Return policy details", tone: "amber" }] }, createdByUserInfo: { name: "Sofia Bennett", email: "operations@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" }, image: "/products/quilted-jacket.jpg" },
    { sku: "TNF-SH-MD-BLK-08", title: "Summit Series Hardshell Jacket", brand: "The North Face", category: "Outerwear", variant: "Medium · Black", quantity: 60, unitPrice: 75.00, lineTotal: 4500.00, status: "Allocated", taxCategory: "Standard", tags: ["Requires shipping", "Waterproof"], orderWarrantyReturns: { chips: [{ label: "Min · 1", tone: "neutral" }, { label: "Max · 18", tone: "neutral" }], policies: [{ label: "Warranty", title: "Warranty details", tone: "green" }, { label: "Return policy", title: "Return policy details", tone: "amber" }] }, createdByUserInfo: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" }, image: "/products/outerwear-rack.jpg" },
    { sku: "PAT-PF-XL-FOR-22", title: "Thermal Polar Fleece Pullover", brand: "Patagonia", category: "Fleece", variant: "XL · Deep Forest", quantity: 50, unitPrice: 45.00, lineTotal: 2250.00, status: "Allocated", taxCategory: "Reduced rate", tags: ["Requires shipping", "Softshell"], orderWarrantyReturns: { chips: [{ label: "Min · 1", tone: "neutral" }, { label: "Max · 20", tone: "neutral" }], policies: [{ label: "Warranty", title: "Warranty details", tone: "green" }, { label: "Return policy", title: "Return policy details", tone: "amber" }] }, createdByUserInfo: { name: "Avery Chen", email: "avery.chen@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" }, image: "/products/field-jacket.svg" },
  ],
  shipments: sampleShipmentPlans.map((shipment, index) => ({
    ...shipment,
    status: index === 0 ? "Dispatched" : "Planned",
    selectedCourier: shipment.availableCouriers[index === 0 ? 0 : 1],
  })),
  attachments: samplePurchaseOrderAttachments,
  payments: [
    { paymentDate: "2026-10-15", paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9921481", amount: 6720.00, status: "Completed" },
    { paymentDate: "2026-11-01", paymentMethod: "ACH Direct", referenceNumber: "ACH-3391824", amount: 6720.00, status: "Completed" },
  ],
  createdBy: { name: "Sofia Bennett", email: "operations@simplishelf.com" },
  createdAt: "2026-09-12T08:30:00.000Z",
  modifiedBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" },
  modifiedAt: "2026-10-28T16:15:00.000Z",
  assignedTo: { name: "Maya Chen", email: "maya.chen@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" },
  assignedAt: "2026-09-12T09:15:00.000Z",
  approvedBy: { name: "Elena Rostova", email: "elena.rostova@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" },
  approvedAt: "2026-09-13T11:45:00.000Z",
  rejectedBy: null,
  rejectedAt: null,
};

const samplePurchaseOrderDetailsLabels = {
  title: "Purchase order details",
  subtitle: "Vendor specifications, status, priority, and commercial terms",
  termsConditionsTitle: "Terms & Conditions",
  termsConditionsSubtitle: "Commercial, receiving, and quality requirements",
  deliveryTitle: "Delivery destination",
  deliverySubtitle: "Receiving facility dock and supervisor contact",
  productsTitle: "Products & items",
  productsSubtitle: "Allocated merchandise lines, quantities, and pricing breakdown",
  shipmentsTitle: "Shipment allocations",
  shipmentsSubtitle: "Fulfillment center source, carton packaging, and assigned carriers",
  financialsTitle: "Financial summary",
  financialsSubtitle: "Subtotal, volume discounts, packaging, carrier charges, and grand total",
  leadTitle: "Assigned lead & contact",
  leadSubtitle: "Lead contact, company profile, and qualification details",
  leadDetails: {
    leadId: "Lead ID",
    jobTitle: "Job title",
    stage: "Stage",
    source: "Source",
    company: "Company",
    companySize: "Company size",
    annualRevenue: "Annual revenue",
    website: "Website",
    fax: "Fax",
    address: "Business address",
    assignedAgent: "Assigned agent",
    notes: "Lead notes",
    labels: "Lead labels",
    empty: "—",
  },
  assignedToLabel: "Assigned to",
  approvedByLabel: "Approved by",
  rejectedByLabel: "Rejected by",
  attachmentsTitle: "Attachments",
  attachmentsSubtitle: "Purchase contracts, vendor confirmations, and inspection certificates",
  attachmentFallbackName: "Purchase order attachment",
  downloadAttachment: "Download",
  notesTitle: "Operating instructions & notes",
  notesSubtitle: "Dock appointment protocol and pallet delivery requirements",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  poNumber: "PO Number",
  vendorNumber: "Vendor Number",
  vendorName: "Vendor Name",
  status: "Status",
  priority: "Priority",
  expectedDelivery: "Expected Delivery",
  currency: "Currency",
  paymentTerms: "Payment Terms",
  empty: "—",
};

export const purchaseOrderDetailsDoc: ComponentDoc = {
  id: "view-purchase-order-details",
  name: "ViewPurchaseOrderDetails",
  category: "Order",
  description: "Read-only enterprise purchase order view with master cards for PO details, destination address, products & items, shipment allocations, financial summary, assignee and decision history, attachments, notes, payments, and audit history.",
  tags: ["Orders", "Purchase Orders", "Details", "Procurement"],
  props: [
    { name: "data", type: "ViewPurchaseOrderData", required: true, description: "Purchase order specifications, delivery address, products, shipments, financials, assignee, approver or rejector with timestamps, lead, attachments, payments, and audit trail." },
    { name: "labels", type: "ViewPurchaseOrderLabels", required: true, description: "Master card titles, field captions, and audit copy." },
    { name: "productGrid", type: "ViewPurchaseOrderProductGridOptions", required: true, description: "Shared ProductGrid labels, cell options, and optional full rows. Use the same rows and options as pickup location details for identical product grid data and presentation. Selectors, Views, and action columns are disabled." },
    { name: "shipmentLabels", type: "FulfillmentShipmentCardLabels", required: true, description: "Labels for the reusable fulfillment shipment cards, including package allocations and courier details." },
    { name: "className", type: "string", required: false, description: "Optional root container styling class." },
  ],
  code: `import { ViewPurchaseOrderDetails, type ViewPurchaseOrderData, type ViewPurchaseOrderLabels, type ViewPurchaseOrderProductGridOptions } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data: ViewPurchaseOrderData = ${JSON.stringify(samplePurchaseOrderDetailsData, null, 2)};
const labels: ViewPurchaseOrderLabels = ${JSON.stringify(samplePurchaseOrderDetailsLabels, null, 2)};
const productGrid: ViewPurchaseOrderProductGridOptions = ${JSON.stringify(pickupLocationProductGrid, null, 2)};
const shipmentLabels = ${JSON.stringify(sampleFulfillmentShipmentLabels, null, 2)};

export default function Example() {
  return <ViewPurchaseOrderDetails data={data} labels={labels} productGrid={productGrid} shipmentLabels={shipmentLabels} />;
}`,
  render: () => <ViewPurchaseOrderDetails data={samplePurchaseOrderDetailsData as never} labels={samplePurchaseOrderDetailsLabels} productGrid={pickupLocationProductGrid} shipmentLabels={sampleFulfillmentShipmentLabels} />,
};

const sampleOrderDetailsData = {
  storefrontOrderId: 90214,
  clientId: 12,
  clientName: "Apex Retail US",
  webTemplateId: 1,
  webTemplateName: "US Online Storefront",
  orderStatus: "PAID",
  currency: "USD",
  productsSubtotal: 285.00,
  totalDiscount: 20.00,
  packagingFee: 4.50,
  totalShipping: 15.00,
  salesTax: 21.00,
  grandTotal: 305.50,
  customerFirstName: "Samantha",
  customerLastName: "Reed",
  customerName: "Samantha Reed",
  customerEmail: "samantha.reed@example.com",
  customerPhone: "+1 (555) 234-8910",
  shippingAddress: {
    nameOnAddress: "Samantha Reed",
    streetAddress: "742 Evergreen Terrace, Apt 4B",
    city: "Seattle",
    state: "WA",
    postalCode: "98101",
    country: "United States",
  },
  lines: [
    { sku: "ARC-MW-104-L-GRY-17", title: "Merino Wool Thermal Base Layer", brand: "Smartwool", variant: "Large · Heather Grey", quantity: 2, unitPrice: 65.00, lineTotal: 130.00 },
    { sku: "TNF-SH-MD-BLK-08", title: "Summit Series Hardshell Jacket", brand: "The North Face", variant: "Medium · Black", quantity: 1, unitPrice: 155.00, lineTotal: 155.00 },
  ],
  shipments: [
    {
      fulfillmentLocationName: "Seattle Regional Depot",
      packageName: "Standard Corrugated Shipper",
      courierName: "FedEx",
      serviceName: "Home Delivery",
      trackingNumber: "FX-902148810-US",
      trackingUrl: "https://www.fedex.com",
      status: "Dispatched",
      estimatedDeliveryDate: "Nov 25, 2026",
    },
  ],
  paymentMethod: {
    brand: "Visa",
    last4: "4242",
    cardholderName: "Samantha Reed",
    status: "Captured & Settled",
    transactionId: "TXN-884920194",
  },
  notes: "Leave package with doorman if resident is unavailable.",
  createdBy: { name: "Storefront Checkout", email: "checkout@simplishelf.com" },
  createdAt: "2026-11-18T10:14:00.000Z",
  modifiedBy: { name: "System Automation", email: "fulfillment-bot@simplishelf.com" },
  modifiedAt: "2026-11-18T11:05:00.000Z",
};

const sampleOrderDetailsLabels = {
  title: "Customer order details",
  subtitle: "Storefront checkout reference, sales channel, and order timeline",
  customerTitle: "Customer & delivery destination",
  customerSubtitle: "Customer contact profile and shipping delivery address",
  itemsTitle: "Ordered products & items",
  itemsSubtitle: "Customer line items, ordered quantities, unit rates, and totals",
  shipmentsTitle: "Shipment fulfillment",
  shipmentsSubtitle: "Fulfillment center source, carton packaging, and carrier dispatch",
  financialsTitle: "Financial summary & payment method",
  financialsSubtitle: "Items subtotal, discounts, freight charges, sales tax, and card wallet authorization",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  orderId: "Order ID",
  client: "Client",
  storefront: "Sales Channel",
  status: "Status",
  currency: "Currency",
  placedAt: "Order Date",
  empty: "—",
};

export const orderDetailsDoc: ComponentDoc = {
  id: "view-order-details",
  name: "ViewOrderDetails",
  category: "Order",
  description: "Read-only enterprise customer storefront order view with master cards for order specifications, customer contact, delivery destination, ordered items, shipment tracking, payment authorization, and audit history.",
  tags: ["Orders", "Checkout", "Details", "Storefront"],
  props: [
    { name: "data", type: "ViewOrderData", required: true, description: "Customer order specifications, destination address, line items, shipment fulfillment status, financial summary, and audit trail." },
    { name: "labels", type: "ViewOrderLabels", required: true, description: "Master card titles, field captions, and audit copy." },
    { name: "className", type: "string", required: false, description: "Optional root container styling class." },
  ],
  code: `import { ViewOrderDetails, type ViewOrderData, type ViewOrderLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data: ViewOrderData = ${JSON.stringify(sampleOrderDetailsData, null, 2)};
const labels: ViewOrderLabels = ${JSON.stringify(sampleOrderDetailsLabels, null, 2)};

export default function Example() {
  return <ViewOrderDetails data={data} labels={labels} />;
}`,
  render: () => <ViewOrderDetails data={sampleOrderDetailsData} labels={sampleOrderDetailsLabels} />,
};

const sampleLeadDetailsData = {
  leadId: 2401,
  firstName: "Marcus",
  lastName: "Vance",
  fullName: "Marcus Vance",
  title: "VP of Global Retail Operations",
  email: "marcus.vance@apexretail.example",
  phone: "+1 (415) 555-0198",
  stage: "Qualified",
  source: "Trade show",
  company: "Apex Retail US",
  companySize: "150-250 employees",
  annualRevenue: "$18,500,000",
  website: "https://apexretail.example",
  fax: "+1 (415) 555-0199",
  labels: [
    { label: "Enterprise Tier", color: "#087d70" },
    { label: "High Intent", color: "#6366f1" },
    { label: "Q4 Pipeline", color: "#f59e0b" },
  ],
  assignedAgent: {
    name: "Sofia Bennett",
    firstName: "Sofia",
    lastName: "Bennett",
    email: "sofia.bennett@simplishelf.com",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  address: {
    nickname: "Corporate Headquarters",
    streetAddress: "450 Mission Street, Floor 18",
    streetAddress2: "Executive Suite 1800",
    city: "San Francisco",
    state: "CA",
    postalCode: "94105",
    country: "United States",
  },
  notes: "Met during the Outdoor Retailer Winter Expo 2026. Marcus is evaluating warehouse management and automated packaging options across 3 fulfillment hubs (Austin, Denver, Seattle). Interested in full API integration with current ERP and multi-carrier rate optimization. Target rollout: Q1 2027.",
  createdBy: { name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com" },
  createdAt: "2026-10-15T14:22:00.000Z",
  modifiedBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" },
  modifiedAt: "2026-11-20T16:45:00.000Z",
};

const sampleLeadDetailsLabels = {
  title: "Lead identity & contact",
  subtitle: "Personal contact profile, communication channels, and sales pipeline stage",
  leadId: "Lead ID",
  contactName: "Contact Name",
  jobTitle: "Job Title",
  email: "Email Address",
  phone: "Direct Phone",
  stage: "Lead Stage",
  source: "Acquisition Source",
  assignedAgent: "Assigned Representative",
  labels: "Labels & Tags",
  companyTitle: "Company profile",
  companySubtitle: "Corporate entity, organization scale, and revenue metrics",
  companyName: "Company Name",
  companySize: "Organization Size",
  annualRevenue: "Annual Revenue",
  website: "Corporate Website",
  fax: "Fax Number",
  addressTitle: "Primary business address",
  addressSubtitle: "Headquarters location and regional operations",
  streetAddress: "Street Address",
  city: "City",
  state: "State / Province",
  postalCode: "Postal Code",
  country: "Country",
  notesTitle: "Qualification notes & discovery discussion",
  notesSubtitle: "Meeting summaries, procurement requirements, and next milestones",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  empty: "—",
};

export const leadDetailsDoc: ComponentDoc = {
  id: "view-lead-details",
  name: "ViewLeadDetails",
  category: "Customer",
  description: "Read-only enterprise B2B lead profile with master cards for contact details, pipeline stage, company profile, headquarters address, discovery notes, and audit history.",
  tags: ["CRM", "Leads", "Details", "Pipeline", "Contacts"],
  props: [
    { name: "data", type: "ViewLeadData", required: true, description: "Lead identity, contact information, company metrics, office location, discovery notes, and audit history." },
    { name: "labels", type: "ViewLeadLabels", required: true, description: "Master card titles, field captions, and audit copy." },
    { name: "className", type: "string", required: false, description: "Optional root container styling class." },
  ],
  code: `import { ViewLeadDetails, type ViewLeadData, type ViewLeadLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data: ViewLeadData = ${JSON.stringify(sampleLeadDetailsData, null, 2)};
const labels: ViewLeadLabels = ${JSON.stringify(sampleLeadDetailsLabels, null, 2)};

export default function Example() {
  return <ViewLeadDetails data={data} labels={labels} />;
}`,
  render: () => <ViewLeadDetails data={sampleLeadDetailsData} labels={sampleLeadDetailsLabels} />,
};
