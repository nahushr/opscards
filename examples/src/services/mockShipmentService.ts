import {
  buildShippoShipmentRequest,
  getShippoApiBaseUrl,
  type ShippoAddressInput,
  type ShippoConfiguration,
  type ShippoParcelInput,
} from "@simplishelf/opscards";
import type { AddressPoint, CustomShipmentAllocationRequest, FulfillmentCourier } from "@simplishelf/opscards";

// Sandbox-only credential for the live carrier-rate showcase.
const SHIPPO_API_TOKEN = "";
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
  duration_terms?: string | null;
  provider_image_75?: string;
  provider_image_200?: string;
  [key: string]: unknown;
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
    const weight = Number(packedPackage.totalWeightKgs ?? contentsWeight + packedPackage.packageOption.tareWeightKgs);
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
  if (payload && typeof payload === "object") {
    const record = payload as { detail?: unknown; messages?: unknown };
    if (typeof record.detail === "string") return record.detail;
    if (Array.isArray(record.messages)) {
      const messages = record.messages.map((message) => {
        if (typeof message === "string") return message;
        if (message && typeof message === "object" && "text" in message) return String(message.text);
        return JSON.stringify(message);
      }).filter(Boolean);
      if (messages.length) return messages.join(" ");
    }
  }
  return `Shippo rate request failed with HTTP ${status}.`;
}

/** Requests live test rates from Shippo for the packed shipment allocation. */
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

  const body = await response.json().catch(() => ({})) as { rates?: ShippoRate[] };
  if (!response.ok) throw new Error(shippoError(body, response.status));

  const rates = (Array.isArray(body.rates) ? body.rates : [])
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

  if (!rates.length) throw new Error("Shippo returned no rates for this origin, destination, and package set.");
  return rates;
}

export const mockShipmentService = { fetchRates: fetchShipmentRates };
