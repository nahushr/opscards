/** Client-side configuration supplied by the host application for server-side Shippo rate and label requests. */
export interface ShippoConfiguration {
  shippoApiToken: string;
  apiBaseUrl?: string;
}

export const SHIPPO_API_BASE_URL = "https://api.goshippo.com";

export interface ShippoAddressInput {
  name?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface ShippoParcelInput {
  length: string | number;
  width: string | number;
  height: string | number;
  distance_unit: "cm" | "in";
  weight: string | number;
  mass_unit: "kg" | "lb";
}

export interface ShippoShipmentRateRequest {
  address_from: ShippoAddressInput;
  address_to: ShippoAddressInput;
  parcels: ShippoParcelInput[];
  async?: boolean;
}

export interface ShippoRateQuote {
  object_id: string;
  provider: string;
  servicelevel?: {
    name?: string;
    token?: string;
  };
  amount: string;
  currency: string;
  estimated_days?: number;
  duration_terms?: string;
}

/** Validates Shippo configuration fields before invoking host rate endpoints. */
export function getShippoConfigurationErrors(configuration: ShippoConfiguration): string[] {
  const errors: string[] = [];
  if (!configuration.shippoApiToken?.trim()) {
    errors.push("Shippo API token is required.");
  }
  if (configuration.apiBaseUrl?.trim()) {
    try {
      const url = new URL(configuration.apiBaseUrl.trim());
      if (url.protocol !== "https:") errors.push("Shippo API base URL must use HTTPS.");
    } catch {
      errors.push("Enter a valid Shippo API base URL.");
    }
  }
  return errors;
}

/** Resolves the Shippo API endpoint base URL. */
export function getShippoApiBaseUrl(configuration?: Pick<ShippoConfiguration, "apiBaseUrl">): string {
  const configured = configuration?.apiBaseUrl?.trim();
  return (configured || SHIPPO_API_BASE_URL).replace(/\/+$/, "");
}

/** Builds a normalized Shippo `/shipments/` payload from origin, destination, and parcels. */
export function buildShippoShipmentRequest(
  origin: ShippoAddressInput,
  destination: ShippoAddressInput,
  parcels: readonly ShippoParcelInput[],
  async = false,
): ShippoShipmentRateRequest {
  return {
    address_from: origin,
    address_to: destination,
    parcels: parcels.map((parcel) => ({
      ...parcel,
      length: String(parcel.length),
      width: String(parcel.width),
      height: String(parcel.height),
      weight: String(parcel.weight),
    })),
    async,
  };
}
