import type { ReactNode } from "react";
import { InventoryLocationCard as OpsInventoryLocationCard } from "./InventoryLocationCard";
import type { InventoryLocationCardData } from "../../types";
import { formatOpsPhone } from "../../utils/formatters";

/** Pickup-location data accepted from product and package inventory APIs. */
export interface PickupLocationCardData {
  pickupLocation?: {
    pickupLocationId: number;
    addressNickName?: string;
    address?: {
      nameOnAddress?: string;
      streetAddress?: string;
      streetAddress2?: string;
      streetAddress3?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
      phoneOnAddress?: string;
      emailOnAddress?: string;
    };
  };
  availableStock?: number;
  reorderLevel?: number;
  maxStockLevel?: number;
  lastRestockDate?: string;
  pickupLocationId?: number;
  locationName?: string;
  addressNickName?: string;
  address?: {
    nameOnAddress?: string;
    streetAddress?: string;
    streetAddress2?: string;
    streetAddress3?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    phoneOnAddress?: string;
    emailOnAddress?: string;
  };
  nameOnAddress?: string;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phoneOnAddress?: string;
  emailOnAddress?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface PickupLocationCardProps {
  location: PickupLocationCardData;
  index?: number;
  action?: ReactNode;
}

const cleanPhoneUri = (phone?: string): string | undefined => {
  if (!phone) return undefined;
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : undefined;
};

const resolveCountryCode = (country?: string): string | undefined => {
  if (!country) return undefined;
  const normalized = country.trim().toUpperCase();
  if (normalized === "UNITED STATES" || normalized === "USA" || normalized === "US") return "US";
  if (normalized === "INDIA" || normalized === "IN") return "IN";
  if (normalized === "CANADA" || normalized === "CA") return "CA";
  if (normalized === "UNITED KINGDOM" || normalized === "UK" || normalized === "GB") return "GB";
  if (normalized.length === 2) return normalized;
  return undefined;
};

export const PickupLocationCard = ({
  location: item,
  index = 0,
}: PickupLocationCardProps): JSX.Element => {
  const location = item.pickupLocation ?? item;
  const locationId = location.pickupLocationId ?? item.pickupLocationId;
  const address = location.address ?? item.address;
  const streetLines = [
    address?.streetAddress ?? item.streetAddress,
    address?.streetAddress2 ?? item.streetAddress2,
    address?.streetAddress3 ?? item.streetAddress3,
  ].filter((line): line is string => Boolean(line?.trim()));
  const city = address?.city ?? item.city;
  const state = address?.state ?? item.state;
  const postalCode = address?.postalCode ?? item.postalCode;
  const country = address?.country ?? item.country;
  const cityLine = [
    [city, state].filter(Boolean).join(", "),
    postalCode,
  ].filter(Boolean).join(" ");
  const hasAddress = streetLines.length > 0 || Boolean(cityLine) || Boolean(country);
  const locationName =
    location.addressNickName ??
    item.addressNickName ??
    item.locationName ??
    `Location ${index + 1}`;
  const availableStock = item.availableStock;
  const reorderLevel = item.reorderLevel;
  const phone =
    address?.phoneOnAddress ?? item.phoneOnAddress ?? item.contactPhone;
  const email =
    address?.emailOnAddress ?? item.emailOnAddress ?? item.contactEmail;
  const lowStock =
    availableStock != null &&
    reorderLevel != null &&
    availableStock <= reorderLevel;

  const cardData: InventoryLocationCardData = {
    id: locationId == null ? undefined : String(locationId),
    name: locationName,
    address: streetLines.join(", ") || (!hasAddress ? "Address information unavailable" : undefined),
    city: cityLine || undefined,
    country: country || undefined,
    onHand: availableStock ?? 0,
    reorderPoint: reorderLevel,
    maxStockLevel: item.maxStockLevel,
    restockDate: item.lastRestockDate,
    contactName: address?.nameOnAddress ?? item.nameOnAddress,
    contactPhone: phone ? formatOpsPhone(phone) : undefined,
    contactPhoneHref: cleanPhoneUri(phone),
    contactCountryCode: resolveCountryCode(country),
    contactEmail: email,
    status:
      availableStock == null || reorderLevel == null
        ? null
        : lowStock
          ? "Low stock"
          : "Healthy stock",
    unitLabel: "units",
  };

  return (
    <div data-test-id={`pickup-location-card-${locationId ?? index}`}>
      <OpsInventoryLocationCard data={cardData} />
    </div>
  );
};

export default PickupLocationCard;
