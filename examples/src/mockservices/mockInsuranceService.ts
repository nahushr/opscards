import {
  createInsuranceService,
  type InsuranceClaim,
  type InsuranceClaimAttachment,
  type InsuranceClaimMessage,
  type InsuranceService,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../utils/showcaseLogger";
import { searchGifs } from "../integrations/giphyService";

const sampleImage = "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80";
const sampleBoxImage = "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=400&q=80";
const sampleLabelImage = "https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=400&q=80";
const samplePaddingImage = "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=400&q=80";
const sampleInvoiceImage = "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=400&q=80";

const defaultSampleAttachments = (shipmentId: number): InsuranceClaimAttachment[] => [
  { insuranceClaimAttachmentId: `${shipmentId}-photo-1`, itemTypeKey: "item_before_packing", fileName: `shipment-${shipmentId}-prepack-1.jpg`, contentType: "image/jpeg", url: sampleImage },
  { insuranceClaimAttachmentId: `${shipmentId}-photo-2`, itemTypeKey: "item_before_packing", fileName: `shipment-${shipmentId}-prepack-2.jpg`, contentType: "image/jpeg", url: sampleImage },
  { insuranceClaimAttachmentId: `${shipmentId}-photo-3`, itemTypeKey: "packaging", fileName: `shipment-${shipmentId}-interior-cushion.jpg`, contentType: "image/jpeg", url: samplePaddingImage },
  { insuranceClaimAttachmentId: `${shipmentId}-photo-4`, itemTypeKey: "sealed_package", fileName: `shipment-${shipmentId}-sealed-carton.jpg`, contentType: "image/jpeg", url: sampleBoxImage },
  { insuranceClaimAttachmentId: `${shipmentId}-photo-5`, itemTypeKey: "shipping_label", fileName: `shipment-${shipmentId}-waybill.jpg`, contentType: "image/jpeg", url: sampleLabelImage },
  { insuranceClaimAttachmentId: `${shipmentId}-photo-6`, itemTypeKey: "other", fileName: `shipment-${shipmentId}-inspection-note.pdf`, contentType: "application/pdf", url: sampleInvoiceImage },
];

const attachments = new Map<number, InsuranceClaimAttachment[]>();

const CLAIM_TYPES: Array<"damaged" | "lost" | "theft"> = ["damaged", "lost", "theft"];
const CLAIM_STATUSES = ["Open", "Under Review", "Pending Payout"];

const ensureClaim = (shipmentId: number, parcelId?: string): InsuranceClaim => {
  const existing = claimsByShipment.get(shipmentId);
  if (existing && existing.length > 0) return existing[0];
  const claim: InsuranceClaim = {
    shipmentId,
    providerParcelId: parcelId ?? `fig_parcel_${shipmentId}`,
    claimType: CLAIM_TYPES[shipmentId % CLAIM_TYPES.length],
    status: CLAIM_STATUSES[shipmentId % CLAIM_STATUSES.length],
  };
  claimsByShipment.set(shipmentId, [claim]);
  return claim;
};

const ensureMessages = (shipmentId: number, parcelId?: string): InsuranceClaimMessage[] => {
  const existing = messagesByShipment.get(shipmentId);
  if (existing && existing.length > 0) return existing;
  const claim = ensureClaim(shipmentId, parcelId);
  const generated: InsuranceClaimMessage[] = [
    {
      id: `msg-${shipmentId}-h1`,
      message: `Parcel ${claim.providerParcelId} was registered for insured transit.`,
      author: "Figural support",
      fromUser: false,
      createdAt: "2026-11-18T09:00:00.000Z",
    },
    {
      id: `msg-${shipmentId}-h2`,
      message: `Uploaded pre-shipment inspection photos for Shipment #${shipmentId}.`,
      author: "You",
      fromUser: true,
      createdAt: "2026-11-18T11:30:00.000Z",
    },
    {
      id: `msg-${shipmentId}-h3`,
      message: `Carrier scan reported an exception on Shipment #${shipmentId}. You can attach damage photos here.`,
      author: "Figural support",
      fromUser: false,
      createdAt: "2026-11-19T16:45:00.000Z",
    },
    {
      id: `msg-${shipmentId}-h4`,
      message: `Added interior packaging and sealed carton photos to the claim folder.`,
      author: "You",
      fromUser: true,
      createdAt: "2026-11-20T09:15:00.000Z",
    },
    {
      id: `msg-${shipmentId}-1`,
      message: `Submitted ${claim.claimType} claim evidence for Shipment #${shipmentId} (Parcel ${claim.providerParcelId}).`,
      author: "You",
      fromUser: true,
      createdAt: "2026-11-20T14:12:00.000Z",
    },
    {
      id: `msg-${shipmentId}-2`,
      message: `Figural support has received your ${claim.claimType} claim for Shipment #${shipmentId} and verified all uploaded evidence photos.`,
      author: "Figural support",
      fromUser: false,
      createdAt: "2026-11-20T15:05:00.000Z",
    },
  ];
  messagesByShipment.set(shipmentId, generated);
  return generated;
};

const claimsByShipment = new Map<number, InsuranceClaim[]>([
  [902141, [{ shipmentId: 902141, providerParcelId: "fig_parcel_ord_90214_1", claimType: "damaged", status: "Under Review" }]],
  [701, [{ shipmentId: 701, providerParcelId: "fig_parcel_po_10291_1", claimType: "damaged", status: "Open" }]],
  [100101, [{ shipmentId: 100101, providerParcelId: "fig_parcel_ord_100101", claimType: "lost", status: "Open" }]],
]);

const messagesByShipment = new Map<number, InsuranceClaimMessage[]>([
  [902141, [
    { id: "msg-902141-h1", message: "Parcel fig_parcel_ord_90214_1 registered for transit insurance.", author: "Figural support", fromUser: false, createdAt: "2026-11-18T09:10:00.000Z" },
    { id: "msg-902141-h2", message: "Pre-shipment packing photos uploaded before carrier handoff.", author: "You", fromUser: true, createdAt: "2026-11-18T11:22:00.000Z" },
    { id: "msg-902141-h3", message: "UPS reported transit impact on carton #1. Please upload delivery damage photos.", author: "Figural support", fromUser: false, createdAt: "2026-11-19T15:40:00.000Z" },
    { id: "msg-902141-h4", message: "Uploaded damaged carton photos and carrier exception receipt.", author: "You", fromUser: true, createdAt: "2026-11-20T08:55:00.000Z" },
    { id: "msg-902141-1", message: "Submitted pre-shipment packing photos and carrier damage report for carton #1.", author: "You", fromUser: true, createdAt: "2026-11-20T14:12:00.000Z" },
    { id: "msg-902141-2", message: "Thanks! Our claims specialist has verified the parcel ID and is reviewing the attached evidence.", author: "Figural support", fromUser: false, createdAt: "2026-11-20T15:05:00.000Z" },
  ]],
  [701, [
    { id: "msg-701-1", message: "Outer carton arrived with corner crush near the pallet strap. Photos uploaded.", author: "You", fromUser: true, createdAt: "2026-10-29T10:20:00.000Z" },
    { id: "msg-701-2", message: "Received. Please let us know the count of affected units so we can finalize the payout assessment.", author: "Figural support", fromUser: false, createdAt: "2026-10-29T11:45:00.000Z" },
  ]],
]);
const figural = createInsuranceService({ baseUrl: "/__figural", preClaimItems: [
  { itemTypeKey: "shipping-order", itemTypeLabel: "Shipping label" },
  { itemTypeKey: "proof-of-value", itemTypeLabel: "Proof of parcel value" },
  { itemTypeKey: "carrier-claim", itemTypeLabel: "Carrier claim and responses" },
  { itemTypeKey: "repair-estimation", itemTypeLabel: "Repair invoice" },
  { itemTypeKey: "item-photo", itemTypeLabel: "Pictures of shipped items" },
  { itemTypeKey: "damaged-item-photo", itemTypeLabel: "Pictures of damaged items" },
  { itemTypeKey: "parcel-photo", itemTypeLabel: "Package with shipping label" },
  { itemTypeKey: "customer-id", itemTypeLabel: "ID proof" },
  { itemTypeKey: "packaging-photo", itemTypeLabel: "Item packaging" },
  { itemTypeKey: "custom-item", itemTypeLabel: "Other evidence" },
] });
/** Direct Figural sandbox operations used by the purchase-order showcase. */
export const figuralInsuranceService: InsuranceService = figural;
let nextAttachmentId = 1;
/** Live Figural quotes with demonstration-only parcel, claim, and photo storage. */
export const mockInsuranceService: InsuranceService = {
  demoClaimActions: true,
  quoteInsurance: async (purchaseOrderId, context) => {
    const quote = await figural.quoteInsurance(purchaseOrderId, context);
    logToShowcaseConsole(`[Insurance] Figural quote for purchase order ${purchaseOrderId}: ${quote.insuranceFee} ${quote.currency}`);
    return quote;
  },
  clearInsurance: (purchaseOrderId, context) => figural.clearInsurance(purchaseOrderId, context),
  openClaim: async (shipmentId, claimType, parcelId) => {
    if (!parcelId) throw new Error("This shipment does not have a Figural parcel ID yet.");
    const nextClaim: InsuranceClaim = { shipmentId, providerParcelId: parcelId, claimType, status: "Open" };
    claimsByShipment.set(shipmentId, [nextClaim]);
    if (!messagesByShipment.has(shipmentId)) {
      messagesByShipment.set(shipmentId, [
        { id: `msg-${shipmentId}-init`, message: `Claim (${claimType}) opened for parcel ${parcelId}.`, author: "Figural support", fromUser: false, createdAt: new Date().toISOString() },
      ]);
    }
    logToShowcaseConsole(`[Insurance demo] ${claimType} claim opened for shipment ${shipmentId}`);
  },
  getClaims: async (shipmentId, parcelId) => [ensureClaim(shipmentId, parcelId)],
  getClaimMessages: async (shipmentId, parcelId) => ensureMessages(shipmentId, parcelId).slice(-2),
  getOlderClaimMessages: async (shipmentId, beforeId, limit = 2, parcelId) => {
    await new Promise<void>((resolve) => setTimeout(resolve, 200));
    const all = ensureMessages(shipmentId, parcelId);
    const index = all.findIndex((m) => String(m.id) === String(beforeId));
    if (index <= 0) return { messages: [], hasMore: false };
    const start = Math.max(0, index - Math.max(1, limit));
    logToShowcaseConsole(`[Insurance demo] loaded ${index - start} older messages for shipment ${shipmentId}`);
    return { messages: all.slice(start, index), hasMore: start > 0 };
  },
  searchGifs,
  sendClaimMessage: async (shipmentId, message) => {
    const current = messagesByShipment.get(shipmentId) ?? [];
    messagesByShipment.set(shipmentId, [
      ...current,
      { id: `msg-${Date.now()}`, message, author: "You", fromUser: true, createdAt: new Date().toISOString() },
    ]);
    logToShowcaseConsole(`[Insurance demo] message sent on shipment ${shipmentId}: ${message}`);
  },
  registerParcel: async (shipmentId) => {
    logToShowcaseConsole(`[Insurance demo] parcel registration for shipment ${shipmentId}`);
    return `demo-parcel-${shipmentId}`;
  },
  getClaimItems: async (shipmentId, parcelId) => {
    if (!parcelId) throw new Error("This shipment does not have a Figural parcel ID yet.");
    logToShowcaseConsole(`[Insurance] load photo categories for shipment ${shipmentId}`);
    return [
      { itemTypeKey: "item_before_packing", itemTypeLabel: "Item before packing" },
      { itemTypeKey: "packaging", itemTypeLabel: "Interior packaging" },
      { itemTypeKey: "sealed_package", itemTypeLabel: "Sealed package" },
      { itemTypeKey: "shipping_label", itemTypeLabel: "Shipping label" },
      { itemTypeKey: "other", itemTypeLabel: "Other evidence" },
    ];
  },
  getClaimAttachments: async (shipmentId) => {
    if (!attachments.has(shipmentId)) {
      attachments.set(shipmentId, defaultSampleAttachments(shipmentId));
    }
    return [...(attachments.get(shipmentId) ?? [])];
  },
  uploadClaimAttachments: async (shipmentId, itemTypeKey, files, parcelId) => {
    if (!parcelId) throw new Error("This shipment does not have a Figural parcel ID yet.");
    const current = attachments.get(shipmentId) ?? [];
    attachments.set(shipmentId, [...current, ...files.map((file) => ({
      insuranceClaimAttachmentId: nextAttachmentId++, itemTypeKey, fileName: file.name, url: URL.createObjectURL(file),
    }))]);
    logToShowcaseConsole(`[Insurance] upload ${files.length} photo(s) for shipment ${shipmentId}, category ${itemTypeKey}`);
  },
  deleteClaimAttachment: async (shipmentId, attachmentId) => {
    const current = attachments.get(shipmentId) ?? [];
    const removed = current.find((attachment) => attachment.insuranceClaimAttachmentId === attachmentId);
    if (removed?.url) URL.revokeObjectURL(removed.url);
    attachments.set(shipmentId, current.filter((attachment) => attachment.insuranceClaimAttachmentId !== attachmentId));
    logToShowcaseConsole(`[Insurance] remove photo ${attachmentId} from shipment ${shipmentId}`);
  },
};

