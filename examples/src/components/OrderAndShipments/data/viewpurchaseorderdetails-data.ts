import type { ViewPurchaseOrderData, ViewPurchaseOrderDetailsProps, ViewPurchaseOrderLabels } from "@simplishelf/opscards";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { sampleShipmentPlans } from "./fulfillmentshipmentcard-data";
import { pickupLocationInventoryProductGridOptions, pickupLocationInventoryProductRows } from "../../FulfillmentCenters/data/pickuplocationgrid-data";

export const samplePurchaseOrderAttachments = [
  {
    id: "PO-10291-Contract.pdf",
    name: "PO-10291-Contract.pdf",
    mimeType: "application/pdf",
    size: 248120,
    url: "/attachments/PO-10291-Contract.pdf",
  },
  {
    id: "PO-10291-Packing-Spec.pdf",
    name: "PO-10291-Packing-Spec.pdf",
    mimeType: "application/pdf",
    size: 118400,
    url: "/attachments/PO-10291-Packing-Spec.pdf",
  },
];

export const samplePurchaseOrderTermsHtml = `
  <p><strong>Supplier:</strong> Nike Global Supply Chain &nbsp; <strong>Effective:</strong> September 12, 2026 &nbsp; <strong>Revision:</strong> 3.2</p>
  <p>These terms govern the goods and services supplied under this purchase order. The purchase order, its approved changes, and the documents listed below form the complete agreement for this transaction.</p>
  <h4>1. Order acceptance and changes</h4>
  <ol>
    <li>Supplier must confirm quantities, unit pricing, ship dates, and delivery location within <strong>two business days</strong> of receipt.</li>
    <li>Beginning production, booking freight, or shipping goods constitutes acceptance of the purchase order.</li>
    <li>Changes to quantity, price, specifications, or delivery dates require written approval from the purchasing contact before they take effect.</li>
  </ol>
  <h4>2. Delivery and required documents</h4>
  <p>Deliveries go to Austin Regional Distribution Center, 1400 Logistics Parkway, Austin, TX 78701.</p>
`.trim();

export const samplePurchaseOrderDetailsData: ViewPurchaseOrderData = {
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
    productsSubtotal: 12450.0,
    totalDiscount: 620.0,
    packagingFee: 145.0,
    totalShipping: 480.0,
    gstAmount: 985.0,
    grandTotal: 13440.0,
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
    notes: "Evaluating warehouse management and automated packaging for three fulfillment hubs.",
  },
  products: [
    { sku: "ARC-MW-104-L-GRY-17", title: "Merino Wool Thermal Base Layer", brand: "Smartwool", category: "Apparel", variant: "Large · Heather Grey", quantity: 150, unitPrice: 38.0, lineTotal: 5700.0, status: "Allocated", taxCategory: "Standard", tags: ["Requires shipping", "Cold weather"], orderWarrantyReturns: { chips: [{ label: "Min · 1", tone: "neutral" }, { label: "Max · 24", tone: "neutral" }], policies: [{ label: "Warranty", title: "Warranty details", tone: "green" }, { label: "Return policy", title: "Return policy details", tone: "amber" }] }, createdByUserInfo: { name: "Sofia Bennett", email: "operations@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" }, image: "/products/quilted-jacket.jpg" },
    { sku: "TNF-SH-MD-BLK-08", title: "Summit Series Hardshell Jacket", brand: "The North Face", category: "Outerwear", variant: "Medium · Black", quantity: 60, unitPrice: 75.0, lineTotal: 4500.0, status: "Allocated", taxCategory: "Standard", tags: ["Requires shipping", "Waterproof"], orderWarrantyReturns: { chips: [{ label: "Min · 1", tone: "neutral" }, { label: "Max · 18", tone: "neutral" }], policies: [{ label: "Warranty", title: "Warranty details", tone: "green" }, { label: "Return policy", title: "Return policy details", tone: "amber" }] }, createdByUserInfo: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" }, image: "/products/outerwear-rack.jpg" },
  ],
  shipments: sampleShipmentPlans.map((shipment, index) => ({
    ...shipment,
    status: index === 0 ? "Dispatched" : "Planned",
    selectedCourier: shipment.availableCouriers[index === 0 ? 0 : 1],
  })),
  attachments: samplePurchaseOrderAttachments,
  payments: [
    { paymentDate: "2026-10-15", paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9921481", amount: 6720.0, status: "Completed" },
    { paymentDate: "2026-11-01", paymentMethod: "ACH Direct", referenceNumber: "ACH-3391824", amount: 6720.0, status: "Completed" },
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

export const samplePurchaseOrderDetailsLabels: ViewPurchaseOrderLabels = {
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

export const samplePurchaseOrderShipmentLabels = sampleFulfillmentShipmentLabels;

export const viewPurchaseOrderDetailsProps: ViewPurchaseOrderDetailsProps = {
  data: samplePurchaseOrderDetailsData,
  icons: {
    details: "inventory",
    delivery: "location",
    products: "sell",
    shipments: "shipping",
    financials: "payment",
    lead: "person",
    attachments: "description",
    notes: "notes",
    audit: "history",
  },
  productGrid: {
    ...pickupLocationInventoryProductGridOptions,
    rows: pickupLocationInventoryProductRows,
  },
  testId: "view-purchase-order-details-example",
};
