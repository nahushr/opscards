import type { ViewPurchaseOrderData, ViewPurchaseOrderDetailsProps, ViewPurchaseOrderLabels } from "@simplishelf/opscards";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { mockInsuranceService, validateMockPromoSync } from "../../../mockservices";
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
  {
    id: "PO-10291-Vendor-Confirmation.pdf",
    name: "PO-10291-Vendor-Confirmation.pdf",
    mimeType: "application/pdf",
    size: 186240,
    url: "/attachments/PO-10291-Vendor-Confirmation.pdf",
  },
  {
    id: "PO-10291-Commercial-Invoice.pdf",
    name: "PO-10291-Commercial-Invoice.pdf",
    mimeType: "application/pdf",
    size: 231680,
    url: "/attachments/PO-10291-Commercial-Invoice.pdf",
  },
  {
    id: "PO-10291-Quality-Inspection-Certificate.pdf",
    name: "PO-10291-Quality-Inspection-Certificate.pdf",
    mimeType: "application/pdf",
    size: 342016,
    url: "/attachments/PO-10291-Quality-Inspection-Certificate.pdf",
  },
  {
    id: "PO-10291-Advance-Shipping-Notice.csv",
    name: "PO-10291-Advance-Shipping-Notice.csv",
    mimeType: "text/csv",
    size: 28416,
    url: "/attachments/PO-10291-Advance-Shipping-Notice.csv",
  },
  {
    id: "PO-10291-Pallet-Plan.xlsx",
    name: "PO-10291-Pallet-Plan.xlsx",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size: 76384,
    url: "/attachments/PO-10291-Pallet-Plan.xlsx",
  },
  {
    id: "PO-10291-Receiving-Photos.jpg",
    name: "PO-10291-Receiving-Photos.jpg",
    mimeType: "image/jpeg",
    size: 512768,
    url: "/attachments/PO-10291-Receiving-Photos.jpg",
    thumbnailUrl: "/attachments/PO-10291-Receiving-Photos.jpg",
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

const purchaseOrderPaymentEvents = [
  { amount: 2200, paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9921481", createdAt: "2026-09-15T15:00:00.000Z", createdBy: { name: "Sofia Bennett", email: "operations@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" } },
  { amount: 1000, paymentMethod: "ACH Direct", referenceNumber: "ACH-3391824", createdAt: "2026-09-22T14:45:00.000Z", createdBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" } },
  { amount: 900, paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9922630", createdAt: "2026-09-29T13:20:00.000Z", createdBy: { name: "Maya Chen", email: "maya.chen@simplishelf.com" } },
  { amount: 1150, paymentMethod: "ACH Direct", referenceNumber: "ACH-3394071", createdAt: "2026-10-04T11:00:00.000Z", createdBy: { name: "Elena Rostova", email: "elena.rostova@simplishelf.com" } },
  { amount: 850, paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9924056", createdAt: "2026-10-09T16:30:00.000Z", createdBy: { name: "Sofia Bennett", email: "operations@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" } },
  { amount: 1200, paymentMethod: "ACH Direct", referenceNumber: "ACH-3395830", createdAt: "2026-10-14T14:05:00.000Z", createdBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" } },
  { amount: 1050, paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9926815", createdAt: "2026-10-18T10:00:00.000Z", createdBy: { name: "Maya Chen", email: "maya.chen@simplishelf.com" } },
  { amount: 950, paymentMethod: "ACH Direct", referenceNumber: "ACH-3397562", createdAt: "2026-10-23T09:20:00.000Z", createdBy: { name: "Elena Rostova", email: "elena.rostova@simplishelf.com" } },
  { amount: 800, paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9928403", createdAt: "2026-10-28T15:15:00.000Z", createdBy: { name: "Sofia Bennett", email: "operations@simplishelf.com", avatarUrl: "/avatars/sofia-bennett.svg" } },
  { amount: 1200, paymentMethod: "ACH Direct", referenceNumber: "ACH-3399147", createdAt: "2026-11-03T12:00:00.000Z", createdBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" } },
  { amount: 1000, paymentMethod: "Wire Transfer", referenceNumber: "WIRE-9930166", createdAt: "2026-11-08T10:30:00.000Z", createdBy: { name: "Maya Chen", email: "maya.chen@simplishelf.com" } },
  { amount: 1140, paymentMethod: "ACH Direct", referenceNumber: "ACH-3401259", createdAt: "2026-11-12T15:00:00.000Z", createdBy: { name: "Elena Rostova", email: "elena.rostova@simplishelf.com" } },
] as const;

const samplePurchaseOrderPayments: NonNullable<ViewPurchaseOrderData["payments"]> =
  purchaseOrderPaymentEvents.map((event, index) => ({
    paymentId: `PAY-10291-${index + 1}`,
    entityId: 10291,
    customerName: "Nike Global Supply Chain",
    customerEmail: "accounts.payable@nike.example",
    customerAvatarUrl: "/avatars/nike-global.svg",
    billingAddress: { streetAddress: "One Bowerman Drive", city: "Beaverton", state: "OR", postalCode: "97005", country: "United States" },
    paymentDate: event.createdAt.slice(0, 10),
    createdAt: event.createdAt,
    createdByUser: { ...event.createdBy, createdAt: event.createdAt },
    paymentMethod: event.paymentMethod,
    paymentType: "PAYMENT",
    entityType: "PURCHASE_ORDER",
    description: `Purchase order installment ${index + 1}`,
    referenceNumber: event.referenceNumber,
    amount: event.amount,
    currency: "USD",
    paymentGateway: event.paymentMethod === "Wire Transfer" ? "Bank transfer" : "ACH",
    status: "Completed",
  }));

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
    contactRole: "Receiving desk",
  },
  orderSummary: (() => {
    const appliedPromo = validateMockPromoSync("VIP003", {
      orderSubtotal: 12450.0 - 620.0,
      currency: "USD",
    }).promo ?? null;
    const promoDiscount = appliedPromo?.discountAmount ?? 0;
    const subtotalBeforeTax = 12497.0 - promoDiscount;
    const grandTotal = 13482.0 - promoDiscount;
    return {
      productsSubtotal: 12450.0,
      totalDiscount: 620.0,
      appliedPromo,
      packagingFee: 145.0,
      totalShipping: 480.0,
      insuranceFee: 42.0,
      gstAmount: 985.0,
      grandTotal,
      subtotalBeforeTax,
      pendingAmount: 0,
      currency: "USD",
    };
  })(),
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
      phone: "+1 (512) 555-0140",
      countryCode: "US",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    labels: [
      { label: "Enterprise Tier", color: "#087d70" },
      { label: "High Intent", color: "#6366f1" },
      { label: "Q4 Pipeline", color: "#d97706" },
    ],
    notes: "Evaluating warehouse management and automated packaging for three fulfillment hubs.",
  },
  products: pickupLocationInventoryProductRows.slice(0, 2).map((row, rowIndex) => {
    const rawVariants = Array.isArray(row.variants) ? row.variants : [];
    const poVariants = rawVariants.map((variant: Record<string, unknown>, vIdx: number) => {
      const basePrice = Number(variant.price ?? 45);
      const poUnitPrice = Number((basePrice * 0.72).toFixed(2));
      const poQty = 15 + rowIndex * 10 + vIdx * 5;
      return {
        ...variant,
        price: poUnitPrice,
        discount: 0,
        quantity: poQty,
      };
    });
    const firstVariant = poVariants[0] as Record<string, unknown> | undefined;
    const totalQty = poVariants.reduce((sum, v) => sum + Number((v as { quantity?: number }).quantity ?? 0), 0);
    const unitPrice = Number(firstVariant?.price ?? 38);
    return {
      productId: row.productId,
      sku: String(firstVariant?.sku ?? row.sku ?? `PO-ITEM-${rowIndex + 1}`),
      title: String(row.title ?? (row.productDetails as { title?: string } | undefined)?.title ?? "Product"),
      brand: row.brand as string | undefined,
      category: row.category as string | undefined,
      variant: firstVariant ? `${String(firstVariant.sizeLabel ?? "")} · ${String(firstVariant.colorLabel ?? "")}`.replace(/^ · | · $/g, "") : undefined,
      quantity: totalQty,
      unitPrice,
      lineTotal: Number((totalQty * unitPrice).toFixed(2)),
      status: "Allocated",
      taxCategory: row.taxCategory as string | undefined,
      tags: row.tags as string[] | undefined,
      orderWarrantyReturns: row.orderWarrantyReturns,
      createdByUserInfo: row.createdByUserInfo,
      createdAt: row.createdAt,
      productDetails: row.productDetails,
      variants: poVariants,
    };
  }),
  shipments: Array.from({ length: 10 }, (_, index) => {
    const base = sampleShipmentPlans[index % sampleShipmentPlans.length];
    return {
      ...base,
      shipmentId: 701 + index,
      providerParcelId: `fig_parcel_po_10291_${index + 1}`,
      trackingNumber: `FDX-10291-${701 + index}`,
      status: index < 4 ? "Delivered" : index < 8 ? "Dispatched" : "Planned",
      selectedCourier: base.availableCouriers[index % base.availableCouriers.length],
    };
  }),
  attachments: samplePurchaseOrderAttachments,
  payments: samplePurchaseOrderPayments,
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
  financialBreakdown: {
    productsSubtotal: "Products subtotal",
    totalDiscount: "Discount",
    packagingFee: "Packaging",
    shipping: "Shipping",
    serviceFee: "Service fee",
    subtotalBeforeTax: "Subtotal before tax",
    tax: "GST",
    taxWithRateTemplate: "GST ({rate}%)",
    grandTotal: "Grand total",
    pendingPaymentTemplate: "{amount} pending",
  },
  costBreakdownHeading: "Cost breakdown",
  productCountSingular: "product",
  productCountPlural: "products",
  savingsPrefix: "You saved ",
  leadTitle: "Assigned lead & contact",
  leadSubtitle: "Lead contact, company profile, and qualification details",
  leadDetails: {
    leadId: "Lead ID",
    jobTitle: "Job title",
    stage: "Stage",
    source: "Source",
    company: "Company",
    companySize: "Company size",
    employeeCountTemplate: "{count} employees",
    annualRevenue: "Annual revenue",
    website: "Website",
    fax: "Fax",
    address: "Business address",
    assignedAgent: "Assigned agent",
    assignedAgentPhone: "Phone",
    notes: "Lead notes",
    labels: "Lead labels",
    empty: "—",
  },
  assignedToLabel: "Assigned to",
  approvedByLabel: "Approved by",
  rejectedByLabel: "Rejected by",
  deliveryContactTitle: "Receiving contact",
  emailLinkTemplate: "Email {email}",
  callPhoneTemplate: "Call {phone}",
  phoneFlagTemplate: "{countryCode} flag",
  statusTemplate: "{label}: {value}",
  priorityTemplate: "{label}: {value}",
  locale: "en-US",
  attachmentsTitle: "Attachments",
  attachmentsSubtitle: "Purchase contracts, vendor confirmations, and inspection certificates",
  attachmentFallbackName: "Purchase order attachment",
  downloadAttachment: "Download",
  notesTitle: "Operating instructions & notes",
  notesSubtitle: "Dock appointment protocol and pallet delivery requirements",
  paymentsTitle: "Payment history",
  paymentsSubtitle: "Recorded deposits and settlement activity",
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
  labels: samplePurchaseOrderDetailsLabels,
  shipmentLabels: samplePurchaseOrderShipmentLabels,
  insuranceService: mockInsuranceService,
  icons: {
    details: "inventory",
    poNumber: "order",
    vendorNumber: "metadata",
    vendorName: "person",
    expectedDelivery: "availability",
    currency: "financials",
    paymentTerms: "payment",
    termsConditions: "description",
    delivery: "location",
    deliveryContact: "person",
    deliveryEmail: "email",
    deliveryPhone: "phone",
    leadEmail: "email",
    leadPhone: "phone",
    phoneFlags: { US: "🇺🇸" },
    products: "sell",
    shipments: "shipping",
    financials: "payment",
    financialLineIcons: {
      productsSubtotal: "items",
      totalDiscount: "sell",
      packagingFee: "package",
      shipping: "shipping",
      serviceFee: "pricing",
      subtotalBeforeTax: "financials",
      tax: "financials",
    },
    financialTotalIcon: "financials",
    lead: "person",
    leadId: "metadata",
    jobTitle: "person",
    source: "order",
    company: "warehouse",
    companySize: "person",
    annualRevenue: "financials",
    website: "description",
    fax: "phone",
    address: "location",
    attachments: "description",
    notes: "notes",
    audit: "history",
  },
  productGrid: {
    ...pickupLocationInventoryProductGridOptions,
  },
  testId: "view-purchase-order-details-example",
};
