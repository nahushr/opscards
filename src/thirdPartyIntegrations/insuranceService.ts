/** Figural's v2 parcel and claim API, independent of any application backend. */
export const FIGURAL_CONFIG = {
  baseUrl: "https://api.figural.com",
  apiIdentifier: "",
  apiSecret: "",
} as const;

export interface InsuranceQuote {
  purchaseOrderId: number;
  supported: boolean;
  selected: boolean;
  currency: string;
  parcelValue: number;
  insuranceFee: number;
  grandTotal: number;
  pendingAmount: number;
  message?: string;
}

export interface InsuranceQuoteContext {
  grandTotal: number;
  pendingAmount: number;
  insuranceFee: number;
  currency: string;
}

export interface InsuranceClaimItem { itemTypeKey: string; itemTypeLabel: string }
export type InsuranceClaimType = "damaged" | "lost" | "theft";
export interface InsuranceClaim {
  shipmentId: number;
  providerParcelId: string;
  claimType: InsuranceClaimType | "unknown";
  status?: string;
  directLink?: string;
}
export interface InsuranceClaimMessage {
  id: string;
  message: string;
  author: string;
  createdAt?: string;
  fromUser: boolean;
}
export interface InsuranceClaimAttachment {
  insuranceClaimAttachmentId: number | string;
  itemTypeKey: string;
  itemTypeLabel?: string;
  fileName?: string;
  contentType?: string;
  fileSize?: number;
  url?: string;
  cloudinaryUrl?: string;
  /** File is held in memory until Figural accepts it after claim creation. */
  pending?: boolean;
}

/** The Figural parcel request must contain actual shipment and destination details. */
export interface FiguralParcelRequest {
  parcel_value: number;
  currency: string;
  first_name: string;
  last_name: string;
  email: string;
  full_address: string;
  carrier_name: string;
  tracking_number: string;
  country_origin: string;
  country_destination: string;
  internal_reference: string;
  send_email?: boolean;
  lang?: string;
  recipient_email?: string;
  cart_data?: Array<{ product_id: string | number; title: string; quantity: number; value: number }>;
}

export interface InsuranceService {
  /** Indicates the host is simulating claims and evidence uploads. */
  demoClaimActions?: boolean;
  /** Figural uploads cannot be removed through the provider API used here. */
  attachmentRemovalIsLocal?: boolean;
  /** MIME types supported by this provider. */
  acceptedFileTypes?: string;
  quoteInsurance: (purchaseOrderId: number, context?: InsuranceQuoteContext) => Promise<InsuranceQuote>;
  clearInsurance: (purchaseOrderId: number, context?: InsuranceQuoteContext) => Promise<InsuranceQuote>;
  getClaimItems: (shipmentId: number, parcelId?: string) => Promise<InsuranceClaimItem[]>;
  getClaimAttachments: (shipmentId: number, parcelId?: string) => Promise<InsuranceClaimAttachment[]>;
  uploadClaimAttachments: (shipmentId: number, itemTypeKey: string, files: File[], parcelId?: string) => Promise<unknown>;
  deleteClaimAttachment: (shipmentId: number, attachmentId: number | string, parcelId?: string) => Promise<unknown>;
  retryPendingAttachments?: (shipmentId: number, parcelId?: string) => Promise<void>;
  openClaim?: (shipmentId: number, claimType: InsuranceClaimType, parcelId?: string) => Promise<unknown>;
  getClaims?: (shipmentId: number, parcelId?: string) => Promise<InsuranceClaim[]>;
  getClaimMessages?: (shipmentId: number, parcelId?: string) => Promise<InsuranceClaimMessage[]>;
  getOlderClaimMessages?: (shipmentId: number, beforeId: string | number, limit?: number, parcelId?: string) => Promise<{ messages: InsuranceClaimMessage[]; hasMore: boolean }>;
  sendClaimMessage?: (shipmentId: number, message: string, parcelId?: string) => Promise<unknown>;
  searchGifs?: (query: string) => Promise<Array<{ id: string; title: string; url: string; previewUrl?: string }>>;
  registerParcel?: (shipmentId: number, request: FiguralParcelRequest) => Promise<string>;
}

export interface InsuranceServiceOptions {
  /** Use a same-origin proxy when calling from a browser. */
  baseUrl?: string;
  apiIdentifier?: string;
  apiSecret?: string;
  fetch?: typeof fetch;
  /** Categories to offer while Figural has not yet opened a claim. */
  preClaimItems?: readonly InsuranceClaimItem[];
}

const providerArray = (value: unknown, depth = 0): unknown[] => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object" || depth > 5) return [];
  const record = value as Record<string, unknown>;
  for (const key of ["data", "items", "messages", "results", "claim_items", "claimItems", "response"]) {
    const result = providerArray(record[key], depth + 1);
    if (result.length) return result;
  }
  return [];
};

export function normalizeInsuranceClaimItems(value: unknown): InsuranceClaimItem[] {
  const items = providerArray(value).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const key = record.item_type_key ?? record.itemTypeKey ?? record.key ?? record.type;
    if (typeof key !== "string" || !key.trim()) return [];
    const label = record.item_type_label ?? record.itemTypeLabel ?? record.label ?? record.name;
    return [{ itemTypeKey: key.trim(), itemTypeLabel: typeof label === "string" && label.trim() ? label.trim() : key.trim() }];
  });
  const unique = items.filter((item, index) => items.findIndex((candidate) => candidate.itemTypeKey === item.itemTypeKey) === index);
  if (!unique.some((item) => item.itemTypeKey.toLowerCase() === "custom-item")) unique.push({ itemTypeKey: "custom-item", itemTypeLabel: "Other evidence" });
  return unique;
}

export function normalizeInsuranceClaimMessages(value: unknown): InsuranceClaimMessage[] {
  return providerArray(value).flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const outer = item as Record<string, unknown>;
    const attributes = outer.attributes && typeof outer.attributes === "object" ? outer.attributes as Record<string, unknown> : {};
    const record = { ...outer, ...attributes };
    const message = record.message ?? record.body ?? record.content ?? record.text;
    if (typeof message !== "string" || !message.trim()) return [];
    const role = String(record.sender_type ?? record.senderType ?? record.author_type ?? record.authorType ?? record.role ?? record.direction ?? record.type ?? "").toLowerCase();
    const author = String(record.author_name ?? record.authorName ?? record.author ?? record.sender_name ?? record.sender ?? "Figural support");
    const explicitUser = record.is_from_customer === true || record.is_from_user === true || record.is_from_merchant === true || record.fromUser === true;
    const fromUser = explicitUser || /customer|user|merchant|claimant|outbound|outgoing|send|sent/.test(role);
    const createdAt = record.created_at ?? record.createdAt ?? record.date ?? record.timestamp;
    return [{ id: String(record.id ?? record.message_id ?? record.messageId ?? `message-${index + 1}`), message: message.trim(), author, fromUser, ...(typeof createdAt === "string" ? { createdAt } : {}) }];
  });
}

const roundMoney = (value: number): number => Math.round(value * 100) / 100;
const requireParcel = (parcelId?: string): string => {
  if (!parcelId?.trim()) throw new Error("This shipment does not have a Figural parcel ID yet.");
  return encodeURIComponent(parcelId.trim());
};

/**
 * The quote is fetched from Figural. The host owns order persistence and parcel IDs.
 * Attachment metadata is kept in this service instance because Figural's existing
 * integration does not provide list/delete attachment endpoints.
 */
export function createInsuranceService(options: InsuranceServiceOptions = {}): InsuranceService {
  const baseUrl = (options.baseUrl ?? FIGURAL_CONFIG.baseUrl).replace(/\/$/, "");
  const identifier = options.apiIdentifier ?? FIGURAL_CONFIG.apiIdentifier;
  const secret = options.apiSecret ?? FIGURAL_CONFIG.apiSecret;
  const localAttachments = new Map<number, InsuranceClaimAttachment[]>();
  const pendingFiles = new Map<number | string, File>();
  const localClaims = new Map<string, InsuranceClaim>();
  let nextAttachmentId = 1;
  const request = async (path: string, init: RequestInit = {}): Promise<Record<string, any>> => {
    if (!identifier || !secret) throw new Error("Figural test credentials are not configured.");
    const token = btoa(unescape(encodeURIComponent(`${identifier}:${secret}`)));
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Basic ${token}`);
    headers.set("Accept", "application/json");
    const response = await (options.fetch ?? fetch)(`${baseUrl}${path}`, { ...init, headers });
    const body = await response.json().catch(() => ({})) as Record<string, any>;
    if (!response.ok || body.success === false || body.response?.success === false) {
      throw new Error(body.message || body.error?.message || body.response?.detail || `Figural request failed (${response.status}).`);
    }
    return body;
  };
  const totals = (purchaseOrderId: number, context: InsuranceQuoteContext | undefined, insuranceFee: number, selected: boolean): InsuranceQuote => {
    if (!context || ![context.grandTotal, context.pendingAmount, context.insuranceFee].every(Number.isFinite)) throw new Error("Order totals are required to calculate insurance.");
    const parcelValue = roundMoney(Math.max(0, context.grandTotal - context.insuranceFee));
    const paid = Math.max(0, context.grandTotal - context.pendingAmount);
    const grandTotal = roundMoney(parcelValue + insuranceFee);
    return { purchaseOrderId, supported: true, selected, currency: context.currency, parcelValue, insuranceFee, grandTotal, pendingAmount: roundMoney(Math.max(0, grandTotal - paid)) };
  };
  const getProviderItems = (parcelId?: string) => request(`/v2/claim/items/${requireParcel(parcelId)}`);
  const providerHasClaim = (body: Record<string, any>): boolean => !/no claims for the current access/i.test(String(body.response?.detail ?? ""));
  const sendAttachment = async (parcelId: string, itemTypeKey: string, file: File) => {
    const response = await request(`/v2/claim/attachments/${requireParcel(parcelId)}/${encodeURIComponent(itemTypeKey)}/upload`, { method: "POST", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file });
    if (response.data?.attachment_id == null && response.data?.id == null && !response.data?.url) {
      throw new Error(response.response?.detail || "Figural did not confirm the file upload.");
    }
    return response.data;
  };
  const flushPending = async (shipmentId: number, parcelId: string): Promise<string[]> => {
    const errors: string[] = [];
    for (const attachment of localAttachments.get(shipmentId) ?? []) {
      const file = pendingFiles.get(attachment.insuranceClaimAttachmentId);
      if (!attachment.pending || !file) continue;
      try {
        const data = await sendAttachment(parcelId, attachment.itemTypeKey, file);
        pendingFiles.delete(attachment.insuranceClaimAttachmentId);
        if (attachment.url?.startsWith("blob:")) URL.revokeObjectURL(attachment.url);
        attachment.insuranceClaimAttachmentId = data.attachment_id ?? data.id ?? attachment.insuranceClaimAttachmentId;
        attachment.url = data.url;
        attachment.pending = false;
      } catch (reason) { errors.push(reason instanceof Error ? reason.message : "File upload failed."); }
    }
    return errors;
  };
  return {
    acceptedFileTypes: "application/pdf,image/jpeg,image/png",
    quoteInsurance: async (purchaseOrderId, context) => {
      if (!context) throw new Error("Order totals are required to request a Figural quote.");
      const base = totals(purchaseOrderId, context, 0, false);
      const response = await request("/v2/parcel/get_price", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ parcel_value: Math.round(base.parcelValue * 100), currency: context.currency.toLowerCase() }) });
      const cents = Number(response.data?.value);
      if (!Number.isFinite(cents) || cents <= 0) throw new Error("Figural did not return an insurance fee.");
      return totals(purchaseOrderId, context, roundMoney(cents / 100), true);
    },
    clearInsurance: async (purchaseOrderId, context) => totals(purchaseOrderId, context, 0, false),
    registerParcel: async (_shipmentId, payload) => {
      const response = await request("/v2/parcel/create", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const id = response.data?.id ?? response.data?.attributes?.id;
      if (typeof id !== "string" && typeof id !== "number") throw new Error("Figural did not return a parcel ID.");
      return String(id);
    },
    openClaim: async (shipmentId, claimType, parcelId) => {
      const parcel = requireParcel(parcelId);
      const response = await request(`/v2/claim/${parcel}/open`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ claim_type_key: claimType }) });
      if (!response.data) throw new Error(response.response?.detail || "Figural did not confirm the claim.");
      const attributes = response.data?.attributes ?? response.data ?? {};
      localClaims.set(parcelId!, { shipmentId, providerParcelId: parcelId!, claimType, status: attributes.status ?? "Open", directLink: attributes.direct_link ?? attributes.directLink });
      const pendingUploadErrors = await flushPending(shipmentId, parcelId!);
      return { ...response, pendingUploadErrors };
    },
    getClaims: async (shipmentId, parcelId) => {
      if (!parcelId) return [];
      const response = await request(`/v2/claim/${requireParcel(parcelId)}`);
      if (!response.data) return localClaims.has(parcelId) ? [localClaims.get(parcelId)!] : [];
      const attributes = response.data.attributes ?? response.data;
      const type = String(attributes.type ?? "").toLowerCase();
      const claimType: InsuranceClaim["claimType"] = type.includes("damage") ? "damaged" : type.includes("theft") ? "theft" : /lost|non-delivery/.test(type) ? "lost" : "unknown";
      return [{ shipmentId, providerParcelId: parcelId, claimType, status: attributes.status, directLink: attributes.direct_link ?? attributes.directLink }];
    },
    getClaimMessages: async (_shipmentId, parcelId) => normalizeInsuranceClaimMessages(await request(`/v2/claim/messages/${requireParcel(parcelId)}`)),
    sendClaimMessage: async (_shipmentId, message, parcelId) => {
      if (!message.trim()) throw new Error("Enter a message before sending.");
      return request(`/v2/claim/messages/${requireParcel(parcelId)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: message.trim() }) });
    },
    getClaimItems: async (_shipmentId, parcelId) => {
      const response = await getProviderItems(parcelId);
      return providerHasClaim(response) ? normalizeInsuranceClaimItems(response) : [...(options.preClaimItems ?? [{ itemTypeKey: "custom-item", itemTypeLabel: "Other evidence" }])];
    },
    getClaimAttachments: async (shipmentId, parcelId) => {
      const response = await getProviderItems(parcelId);
      const local = localAttachments.get(shipmentId) ?? [];
      const remote = providerArray(response).flatMap((value) => {
        if (!value || typeof value !== "object") return [];
        const item = value as Record<string, any>;
        if (!Array.isArray(item.attachments)) return [];
        return item.attachments.flatMap((entry: Record<string, unknown>) => {
          const id = entry.attachment_id ?? entry.id;
          if (typeof id !== "string" && typeof id !== "number") return [];
          const existing = local.find((candidate) => candidate.insuranceClaimAttachmentId === id);
          const url = typeof entry.url === "string" ? entry.url : existing?.url;
          const fileName = existing?.fileName ?? (url ? decodeURIComponent(url.split("/").pop()?.split("?")[0] ?? "") : "Attachment");
          return [{ ...existing, insuranceClaimAttachmentId: id, itemTypeKey: String(item.item_type_key ?? item.itemTypeKey ?? "other"), itemTypeLabel: String(item.item_type_label ?? item.itemTypeLabel ?? ""), fileName, url }];
        });
      });
      const remoteIds = new Set(remote.map((item) => item.insuranceClaimAttachmentId));
      return [...remote, ...local.filter((item) => item.pending || !remoteIds.has(item.insuranceClaimAttachmentId))];
    },
    uploadClaimAttachments: async (shipmentId, itemTypeKey, files, parcelId) => {
      requireParcel(parcelId);
      const hasClaim = providerHasClaim(await getProviderItems(parcelId));
      for (const file of files) {
        const data = hasClaim ? await sendAttachment(parcelId!, itemTypeKey, file) : undefined;
        const id = data?.attachment_id ?? data?.id ?? `pending-${nextAttachmentId++}`;
        const item: InsuranceClaimAttachment = { insuranceClaimAttachmentId: id, itemTypeKey, fileName: file.name, contentType: file.type, fileSize: file.size, url: data?.url ?? URL.createObjectURL(file), pending: !hasClaim };
        if (!hasClaim) pendingFiles.set(id, file);
        localAttachments.set(shipmentId, [...(localAttachments.get(shipmentId) ?? []), item]);
      }
    },
    deleteClaimAttachment: async (shipmentId, attachmentId, parcelId) => {
      const current = localAttachments.get(shipmentId) ?? [];
      const removed = current.find((item) => item.insuranceClaimAttachmentId === attachmentId);
      if (!removed?.pending) {
        const response = await request(`/v2/claim/attachments/${requireParcel(parcelId)}/${encodeURIComponent(String(attachmentId))}/delete`, { method: "DELETE" });
        if (!providerHasClaim(response)) throw new Error(response.response?.detail || "Figural did not confirm the deletion.");
      }
      if (removed?.url?.startsWith("blob:")) URL.revokeObjectURL(removed.url);
      pendingFiles.delete(attachmentId);
      localAttachments.set(shipmentId, current.filter((item) => item.insuranceClaimAttachmentId !== attachmentId));
    },
    retryPendingAttachments: async (shipmentId, parcelId) => {
      requireParcel(parcelId);
      if (!providerHasClaim(await getProviderItems(parcelId))) throw new Error("Open a claim before sending pending files to Figural.");
      const errors = await flushPending(shipmentId, parcelId!);
      if (errors.length) throw new Error(errors.join(" "));
    },
  };
}
