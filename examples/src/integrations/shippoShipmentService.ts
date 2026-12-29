import {
  buildShippoShipmentRequest,
  getShippoApiBaseUrl,
  type ShippoAddressInput,
  type ShippoConfiguration,
  type ShippoParcelInput,
} from "@simplishelf/opscards";
import type { AddressPoint, CustomShipmentAllocationRequest, FulfillmentCourier } from "@simplishelf/opscards";
import secrets from "./exampleIntegrationDefaults";

// Credentials can be supplied through the host configuration.
const SHIPPO_API_TOKEN = secrets.shippo.apiToken;
const SHIPPO_API_VERSION = "2018-02-08";

type AddressSource = {
  streetAddress?: string;
  streetAddress2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  nameOnAddress?: string;
  phoneOnAddress?: string;
  emailOnAddress?: string;
};

interface ShippoRate {
  object_id?: string;
  provider?: string;
  servicelevel?: { name?: string; token?: string };
  amount?: string;
  currency?: string;
  estimated_days?: number | null;
  estimated_delivery_date?: string | null;
  arrives_by?: string | null;
  duration_terms?: string | null;
  provider_image_75?: string;
  provider_image_200?: string;
  [key: string]: unknown;
}

interface ShippoEstimatePrediction {
  servicelevel?: { token?: string };
  estimated_delivery_date_utc?: string;
}

interface ShippoEstimateResponse {
  predictions?: ShippoEstimatePrediction[];
}

const countryCode = (country?: string): string => {
  const normalized = country?.trim().toLowerCase();
  if (!normalized) return "US";
  if (normalized === "united states" || normalized === "united states of america") return "US";
  if (normalized === "canada") return "CA";
  if (normalized === "united kingdom" || normalized === "great britain") return "GB";
  return country!.trim().toUpperCase();
};

function parseDestination(value: AddressPoint | string | undefined): AddressSource | undefined {
  if (!value) return undefined;
  if (typeof value !== "string") return value;

  const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
  const regionIndex = parts.findIndex((part) => /\b[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/i.test(part));
  if (regionIndex < 0) return { streetAddress: value, country: "US" };
  const region = /\b([A-Z]{2})\s+(\d{5}(?:-\d{4})?)\b/i.exec(parts[regionIndex]);
  return {
    streetAddress: parts.slice(0, Math.max(1, regionIndex - 1)).join(", "),
    city: parts[regionIndex - 1],
    state: region?.[1]?.toUpperCase(),
    postalCode: region?.[2],
    country: countryCode(parts[regionIndex + 1]),
  };
}

function toShippoAddress(source: AddressSource | undefined, role: string): ShippoAddressInput {
  const address: ShippoAddressInput = {
    name: source?.nameOnAddress,
    street1: source?.streetAddress ?? "",
    street2: source?.streetAddress2,
    city: source?.city ?? "",
    state: source?.state ?? "",
    zip: source?.postalCode ?? "",
    country: countryCode(source?.country),
    phone: source?.phoneOnAddress,
    email: source?.emailOnAddress,
  };
  const missing = [
    ["street address", address.street1],
    ["city", address.city],
    ["state or province", address.state],
    ["postal code", address.zip],
  ].filter(([, value]) => !value).map(([label]) => label);
  if (missing.length) throw new Error(`Shippo needs a ${role} ${missing.join(", ")}.`);
  return address;
}

function makeParcels(request: CustomShipmentAllocationRequest): ShippoParcelInput[] {
  return request.packages.flatMap((packedPackage) => {
    const info = packedPackage.packageOption.packageInfo;
    const length = Number(info.length);
    const width = Number(info.breadth);
    const height = Number(info.height);
    const contentsWeight = (packedPackage.contents ?? []).reduce((sum, content) => {
      const product = request.products.find((entry) => String(entry.lineId) === content.lineId);
      return sum + (product?.unitWeightKgs ?? 0) * content.quantity;
    }, 0);
    const rawWeight = Number(packedPackage.totalWeightKgs ?? contentsWeight + packedPackage.packageOption.tareWeightKgs);
    // Allocation sums can contain IEEE-754 tails (for example, 27.970000000000006).
    // Shippo validates the serialized decimal digit count, so send package weights
    // at the precision supported by the showcase's kilogram data.
    const weight = Math.round(rawWeight * 1000) / 1000;
    if (![length, width, height, weight].every((value) => Number.isFinite(value) && value > 0)) {
      throw new Error(`Package ${info.packageName ?? info.packageId} needs valid dimensions and a positive packed weight.`);
    }

    const quantity = Math.max(1, Math.floor(packedPackage.quantityUsed || 1));
    return Array.from({ length: quantity }, () => ({
      length,
      width,
      height,
      distance_unit: "cm" as const,
      weight,
      mass_unit: "kg" as const,
    }));
  });
}

function shippoError(payload: unknown, status: number): string {
  if (typeof payload === "string" && payload.trim()) return payload.trim().slice(0, 1000);
  if (payload && typeof payload === "object") {
    const record = payload as { detail?: unknown; message?: unknown; error?: unknown; errors?: unknown; messages?: unknown };
    if (typeof record.detail === "string") return record.detail;
    for (const value of [record.message, record.error]) {
      if (typeof value === "string" && value.trim()) return value.trim().slice(0, 1000);
    }
    for (const value of [record.messages, record.errors]) {
      if (Array.isArray(value)) {
        const messages = value.map((message) => {
        if (typeof message === "string") return message;
        if (message && typeof message === "object") {
          const item = message as { text?: unknown; message?: unknown; detail?: unknown; code?: unknown };
          const description = item.text ?? item.message ?? item.detail;
          if (description != null) return [item.code, description].filter(Boolean).join(": ");
        }
        return JSON.stringify(message);
        }).filter(Boolean);
        if (messages.length) return messages.join(" ").slice(0, 1000);
      }
    }
  }
  return `Shippo rate request failed with HTTP ${status}.`;
}

function shippoResponseDiagnostics(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as Record<string, unknown>;
  const details: string[] = [];
  if (typeof record.status === "string") details.push(`status=${record.status}`);
  if (typeof record.object_state === "string") details.push(`state=${record.object_state}`);
  if (Array.isArray(record.messages) && record.messages.length) {
    details.push(shippoError({ messages: record.messages }, 200));
  }
  if (record.validation_results && typeof record.validation_results === "object") {
    details.push(`validation=${JSON.stringify(record.validation_results)}`);
  }
  return details.length ? details.join("; ") : undefined;
}

function packageSignature(parcel: ShippoParcelInput): string {
  return [parcel.length, parcel.width, parcel.height, parcel.distance_unit, parcel.weight, parcel.mass_unit].join("|");
}

async function mapWithConcurrency<T>(
  items: readonly T[],
  concurrency: number,
  callback: (item: T) => Promise<void>,
): Promise<void> {
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      await callback(items[index]);
    }
  });
  await Promise.all(workers);
}

/** Gets Shippo's per-package delivery estimates and combines them by service. */
async function fetchEstimatedDeliveryByService(
  token: string,
  origin: ShippoAddressInput,
  destination: ShippoAddressInput,
  parcels: readonly ShippoParcelInput[],
  configuration?: Partial<ShippoConfiguration>,
): Promise<Map<string, string>> {
  const isDomesticUsLane = origin.country === "US"
    && destination.country === "US"
    && /^\d{5}$/.test(origin.zip)
    && /^\d{5}$/.test(destination.zip);
  if (!isDomesticUsLane || parcels.length === 0) return new Map();

  // Shippo's Estimate API accepts one parcel per call. Deduplicate identical
  // parcel shapes and combine each service's dates by taking the latest parcel ETA.
  const uniqueParcels = [...new Map(parcels.map((parcel) => [packageSignature(parcel), parcel])).values()];
  const datesByService = new Map<string, string>();
  const plannedShipDate = new Date().toISOString();
  // Shippo does not allow browser CORS requests to the estimates endpoint.
  // The showcase Vite server proxies this same-origin route to Shippo.
  const endpoint = configuration?.apiBaseUrl?.trim()
    ? `${getShippoApiBaseUrl(configuration)}/v2/estimates`
    : "/__shippo_estimates";

  await mapWithConcurrency(uniqueParcels, 4, async (parcel) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `ShippoToken ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          origin: { zip: origin.zip },
          destination: { zip: destination.zip },
          parcel,
          planned_ship_date: plannedShipDate,
          confidence_level: "DEFAULT",
        }),
        signal: controller.signal,
      });
      if (!response.ok) return;
      const estimate = await response.json() as ShippoEstimateResponse;
      for (const prediction of estimate.predictions ?? []) {
        const serviceToken = prediction.servicelevel?.token?.trim().toLowerCase();
        const deliveryDate = prediction.estimated_delivery_date_utc;
        if (!serviceToken || !deliveryDate || Number.isNaN(Date.parse(deliveryDate))) continue;
        const currentDate = datesByService.get(serviceToken);
        if (!currentDate || Date.parse(deliveryDate) > Date.parse(currentDate)) {
          datesByService.set(serviceToken, deliveryDate);
        }
      }
    } catch {
      // Estimates are supplementary. Preserve valid carrier rates if Shippo's
      // prediction endpoint is unavailable, unsupported, or slower than expected.
    } finally {
      clearTimeout(timeoutId);
    }
  });

  return datesByService;
}

/** Requests Shippo rates and delivery date predictions for the packed shipment allocation. */
export async function fetchShipmentRates(
  request: CustomShipmentAllocationRequest,
  configuration?: Partial<ShippoConfiguration>,
): Promise<FulfillmentCourier[]> {
  const token = configuration?.shippoApiToken?.trim() || SHIPPO_API_TOKEN.trim();
  if (!token) throw new Error("A Shippo test token is required to request shipment rates.");

  const origin = toShippoAddress(request.pickupLocation.address, "origin address");
  const destination = toShippoAddress(parseDestination(request.destination), "destination address");
  const parcels = makeParcels(request);
  const payload = buildShippoShipmentRequest(origin, destination, parcels, false);
  const response = await fetch(`${getShippoApiBaseUrl(configuration)}/shipments/`, {
    method: "POST",
    headers: {
      Authorization: `ShippoToken ${token}`,
      "Content-Type": "application/json",
      "SHIPPO-API-VERSION": SHIPPO_API_VERSION,
    },
    body: JSON.stringify(payload),
  });

  const responseText = await response.text();
  let body: { rates?: ShippoRate[] } | string;
  try {
    body = JSON.parse(responseText) as { rates?: ShippoRate[] };
  } catch {
    body = responseText;
  }
  if (!response.ok) throw new Error(shippoError(body, response.status));

  const rates = (body && typeof body === "object" && Array.isArray(body.rates) ? body.rates : [])
    .map((rate, index): FulfillmentCourier | undefined => {
      const amount = Number(rate.amount);
      if (!Number.isFinite(amount) || amount < 0) return undefined;
      const courierName = rate.provider || "Carrier";
      return {
        courierCompanyId: index + 1,
        courierName,
        courierType: rate.servicelevel?.name || rate.servicelevel?.token || "Standard",
        providerRateId: rate.object_id,
        providerImage: rate.provider_image_200 || rate.provider_image_75,
        description: rate.duration_terms || undefined,
        rate: amount,
        estimatedDeliveryDays: rate.estimated_days == null ? rate.duration_terms || "—" : String(rate.estimated_days),
        edd: rate.estimated_delivery_date || undefined,
        courierOption: rate,
      };
    })
    .filter((rate): rate is FulfillmentCourier => rate !== undefined)
    .sort((first, second) => first.rate - second.rate);

  if (!rates.length) {
    const diagnostics = shippoResponseDiagnostics(body);
    const providerError = shippoError(body, response.status);
    throw new Error([
      "Shippo returned no rates for this origin, destination, and package set.",
      providerError !== `Shippo rate request failed with HTTP ${response.status}.` ? providerError : undefined,
      diagnostics,
    ].filter(Boolean).join(" "));
  }

  const estimatedDeliveryByService = await fetchEstimatedDeliveryByService(
    token,
    origin,
    destination,
    parcels,
    configuration,
  );
  return rates.map((rate) => {
    const rateOption = rate.courierOption as ShippoRate;
    const serviceToken = rateOption.servicelevel?.token?.trim().toLowerCase();
    return {
      ...rate,
      // Prefer a date included in the rate response. Otherwise, use the latest
      // Shippo prediction across this shipment's individual packed parcels.
      edd: rateOption.estimated_delivery_date
        || rateOption.arrives_by
        || (serviceToken ? estimatedDeliveryByService.get(serviceToken) : undefined),
    };
  });
}

export interface ShippoLabelPurchaseResult {
  shippoTransactionId: string;
  shippoRateId: string;
  labelStatus: string;
  labelUrl?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  carrier?: string;
  raw?: unknown;
}

export interface ShippoOrderPlacementResult {
  rate: FulfillmentCourier;
  label: ShippoLabelPurchaseResult;
}

export interface ShippoRefundResult {
  refundId: string;
  status: string;
}

export interface ShippoTrackingResult {
  trackingStatus: string;
  trackingStatusDetails?: string;
  trackingStatusDate?: string;
  eta?: string;
}

function shippoHeaders(token: string): Record<string, string> {
  return {
    Authorization: `ShippoToken ${token}`,
    "Content-Type": "application/json",
    "SHIPPO-API-VERSION": SHIPPO_API_VERSION,
  };
}

/** Purchases a Shippo shipping label (`POST /transactions/`) for a quoted rate object ID. */
export async function purchaseShippoLabel(
  rateObjectId: string,
  configuration?: Partial<ShippoConfiguration>,
): Promise<ShippoLabelPurchaseResult> {
  const token = configuration?.shippoApiToken?.trim() || SHIPPO_API_TOKEN.trim();
  if (!token) throw new Error("A Shippo test token is required to purchase a label.");
  const response = await fetch(`${getShippoApiBaseUrl(configuration)}/transactions/`, {
    method: "POST",
    headers: shippoHeaders(token),
    body: JSON.stringify({
      rate: rateObjectId,
      label_file_type: "PDF",
      async: false,
    }),
  });
  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    throw new Error(shippoError(body, response.status));
  }
  const rateObj = body.rate && typeof body.rate === "object" ? (body.rate as Record<string, unknown>) : undefined;
  return {
    shippoTransactionId: String(body.object_id ?? ""),
    shippoRateId: rateObjectId,
    labelStatus: String(body.status ?? "SUCCESS"),
    labelUrl: typeof body.label_url === "string" ? body.label_url : undefined,
    trackingNumber: typeof body.tracking_number === "string" ? body.tracking_number : undefined,
    trackingUrl: typeof body.tracking_url_provider === "string" ? body.tracking_url_provider : undefined,
    carrier: rateObj && typeof rateObj.provider === "string" ? rateObj.provider : undefined,
    raw: body,
  };
}

/** Creates a Shippo shipment, fetches live rates, and buys the selected/lowest label. */
export async function createShippoOrderAndLabel(
  request: CustomShipmentAllocationRequest,
  configuration?: Partial<ShippoConfiguration>,
  preferredRateId?: string,
): Promise<ShippoOrderPlacementResult> {
  const rates = await fetchShipmentRates(request, configuration);
  const selected = (preferredRateId ? rates.find((r) => r.providerRateId === preferredRateId) : undefined) ?? rates[0];
  if (!selected?.providerRateId) {
    throw new Error("Shippo returned rates without a purchasable rate object_id.");
  }
  const label = await purchaseShippoLabel(selected.providerRateId, configuration);
  return { rate: selected, label };
}

/** Creates a Shippo return shipment (`extra.is_return = true`) and buys a return label. */
export async function createShippoReturnOrder(
  request: CustomShipmentAllocationRequest,
  configuration?: Partial<ShippoConfiguration>,
): Promise<ShippoOrderPlacementResult> {
  const token = configuration?.shippoApiToken?.trim() || SHIPPO_API_TOKEN.trim();
  if (!token) throw new Error("A Shippo test token is required to create a return shipment.");

  const warehouseAddress = toShippoAddress(request.pickupLocation.address, "origin address");
  const customerAddress = toShippoAddress(parseDestination(request.destination), "destination address");
  const parcels = makeParcels(request);
  const basePayload = buildShippoShipmentRequest(customerAddress, warehouseAddress, parcels, false);

  const response = await fetch(`${getShippoApiBaseUrl(configuration)}/shipments/`, {
    method: "POST",
    headers: shippoHeaders(token),
    body: JSON.stringify({
      ...basePayload,
      extra: { is_return: true },
    }),
  });
  const body = (await response.json().catch(() => ({}))) as { rates?: ShippoRate[] };
  if (!response.ok) {
    throw new Error(shippoError(body, response.status));
  }

  const returnRates = (Array.isArray(body.rates) ? body.rates : [])
    .map((rate, index): FulfillmentCourier | undefined => {
      const amount = Number(rate.amount);
      if (!Number.isFinite(amount) || amount < 0 || !rate.object_id) return undefined;
      return {
        courierCompanyId: index + 1,
        courierName: rate.provider || "Carrier",
        courierType: rate.servicelevel?.name || rate.servicelevel?.token || "Return",
        providerRateId: rate.object_id,
        providerImage: rate.provider_image_200 || rate.provider_image_75,
        description: rate.duration_terms || undefined,
        rate: amount,
        estimatedDeliveryDays: rate.estimated_days == null ? "—" : String(rate.estimated_days),
        edd: rate.estimated_delivery_date || undefined,
        courierOption: rate,
      };
    })
    .filter((r): r is FulfillmentCourier => r !== undefined)
    .sort((a, b) => a.rate - b.rate);

  if (!returnRates.length || !returnRates[0].providerRateId) {
    throw new Error("Shippo returned no purchasable return rates.");
  }

  const label = await purchaseShippoLabel(returnRates[0].providerRateId, configuration);
  return { rate: returnRates[0], label };
}

/** Cancels/refunds a purchased Shippo label (`POST /refunds/`). */
export async function cancelShippoShipment(
  shippoTransactionId: string,
  configuration?: Partial<ShippoConfiguration>,
): Promise<ShippoRefundResult> {
  const token = configuration?.shippoApiToken?.trim() || SHIPPO_API_TOKEN.trim();
  if (!token) throw new Error("A Shippo test token is required to cancel a shipment.");

  const response = await fetch(`${getShippoApiBaseUrl(configuration)}/refunds/`, {
    method: "POST",
    headers: shippoHeaders(token),
    body: JSON.stringify({
      transaction: shippoTransactionId,
      async: false,
    }),
  });
  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    throw new Error(shippoError(body, response.status));
  }
  return {
    refundId: String(body.object_id ?? `refund_${Date.now()}`),
    status: String(body.status ?? "QUEUED"),
  };
}

/** Fetches live tracking status from Shippo (`GET /tracks/{carrier}/{trackingNumber}`). */
export async function fetchShippoTrackingStatus(
  carrier: string,
  trackingNumber: string,
  configuration?: Partial<ShippoConfiguration>,
): Promise<ShippoTrackingResult> {
  const token = configuration?.shippoApiToken?.trim() || SHIPPO_API_TOKEN.trim();
  if (!token) throw new Error("A Shippo test token is required to fetch tracking status.");

  const response = await fetch(
    `${getShippoApiBaseUrl(configuration)}/tracks/${encodeURIComponent(carrier.toLowerCase())}/${encodeURIComponent(trackingNumber)}`,
    { headers: shippoHeaders(token) },
  );
  const body = (await response.json().catch(() => ({}))) as {
    eta?: string;
    tracking_status?: { status?: string; status_details?: string; status_date?: string };
  };
  if (!response.ok) {
    throw new Error(shippoError(body, response.status));
  }
  return {
    trackingStatus: body.tracking_status?.status ?? "UNKNOWN",
    trackingStatusDetails: body.tracking_status?.status_details,
    trackingStatusDate: body.tracking_status?.status_date,
    eta: body.eta,
  };
}

export const shippoShipmentService = {
  fetchRates: fetchShipmentRates,
  purchaseLabel: purchaseShippoLabel,
  createOrderAndLabel: createShippoOrderAndLabel,
  createReturnOrder: createShippoReturnOrder,
  cancelShipment: cancelShippoShipment,
  fetchTrackingStatus: fetchShippoTrackingStatus,
};
