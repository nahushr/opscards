import Avatar from "@mui/material/Avatar";
import { getCountries } from "libphonenumber-js";
import StorefrontOutlined from "@mui/icons-material/StorefrontOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import MailOutline from "@mui/icons-material/MailOutline";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { formatOpsPhoneDisplay, getInitials } from "../../utils/formatters";
import {
  DEFAULT_LOCATION_DETAILS_LABELS,
  getLocationDetailsLabel,
  type LocationDetailsLabels,
  type LocationDetailsData,
} from "./utils/locationDetails";
import styles from "../../styles/fulfillmentCenters.module.scss";

export * from "./utils/locationDetails";

export interface LocationDetailsProps extends OpsBaseComponentProps {
  location: LocationDetailsData;
  labels?: Partial<LocationDetailsLabels>;
  showFacilityTag?: boolean;
  /** Render the bordered card frame. Grid cells disable it. */
  showCard?: boolean;
  proximityLabel?: string;
}

function recordOf(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function textOf(...values: unknown[]): string {
  const value = values.find((item) => typeof item === "string" && item.trim());
  return typeof value === "string" ? value.trim() : "";
}

const countryCodes = getCountries();
let countryNames: Intl.DisplayNames | undefined;

function phoneCountryCode(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value !== "string" || !value.trim()) continue;
    const normalized = value.trim();
    const code = countryCodes.find((country) => country === normalized.toUpperCase());
    if (code) return code;
    if (typeof Intl.DisplayNames === "function") {
      countryNames ??= new Intl.DisplayNames(["en"], { type: "region" });
      const match = countryCodes.find((country) => countryNames?.of(country)?.toLowerCase() === normalized.toLowerCase());
      if (match) return match;
    }
  }
  return "";
}

/** Resolve common grid row shapes into the shared location-details contract. */
export function getLocationDetails(value: unknown, row?: unknown): LocationDetailsData {
  const outer = recordOf(row) ?? {};
  const data = { ...outer, ...recordOf(value) };
  const contact = recordOf(data.contact) ?? {};
  const address = recordOf(data.address)
    ?? recordOf(Array.isArray(data.addresses) ? data.addresses[0] : undefined);
  const contactName = [textOf(contact.firstName), textOf(contact.lastName)].filter(Boolean).join(" ");
  const id = data.pickupLocationId ?? data.locationId ?? data.id;
  const phone = data.contactPhone ?? contact.phone ?? address?.phoneOnAddress;
  return {
    pickupLocationId: typeof id === "string" || typeof id === "number" ? id : undefined,
    locationName: textOf(data.locationName, data.name, typeof value === "string" ? value : undefined),
    addressNickName: textOf(data.addressNickName, address?.addressNickName, address?.nickname),
    facilityType: textOf(data.facilityType),
    country: textOf(data.country),
    countryCode: textOf(data.countryCode),
    address: address ?? (typeof data.address === "string" ? data.address : undefined),
    contactName: textOf(data.contactName, contact.name, contactName, address?.nameOnAddress),
    contactEmail: textOf(data.contactEmail, contact.email, address?.emailOnAddress),
    contactPhone: typeof phone === "string" || typeof phone === "number" ? phone : undefined,
    contactAvatarUrl: textOf(data.contactAvatarUrl, contact.avatarUrl, data.avatarUrl, data.avatar),
    role: textOf(data.role, contact.role),
    distanceMiles: typeof data.distanceMiles === "number" ? data.distanceMiles : undefined,
    estimatedDistance: Boolean(data.estimatedDistance),
  };
}

/** A responsive, unframed location summary for grids and other containing cards. */
export function LocationDetails({
  location,
  labels: labelsInput,
  showFacilityTag = false,
  showCard = true,
  proximityLabel,
  className,
  style,
  testId = "location-details",
}: LocationDetailsProps): JSX.Element {
  const labels = { ...DEFAULT_LOCATION_DETAILS_LABELS, ...labelsInput };
  const name = getLocationDetailsLabel(location, labels);
  const address = recordOf(location.address);
  const contact = textOf(location.contactName, address?.nameOnAddress);
  const email = textOf(location.contactEmail, address?.emailOnAddress);
  const rawPhone = location.contactPhone ?? address?.phoneOnAddress;
  const phone = rawPhone != null ? String(rawPhone) : "";
  const countryHint = phoneCountryCode(address?.countryCode, location.countryCode, address?.country, location.country, labels.defaultPhoneCountry);
  const phoneInfo = phone ? formatOpsPhoneDisplay(phone, countryHint) : undefined;
  const phoneDisplay = phoneInfo?.display ?? "";
  const distance = proximityLabel || (location.distanceMiles != null
    ? (location.estimatedDistance ? labels.approximateDistanceTemplate : labels.distanceTemplate)
      .replace(/\{distance\}/g, String(location.distanceMiles)).replace(/\{unit\}/g, labels.distanceUnit)
    : "");
  const avatar = textOf(location.contactAvatarUrl, location.avatarUrl, location.avatar);
  const street = typeof location.address === "string" ? location.address : [
    textOf(address?.streetAddress, address?.street1),
    textOf(address?.streetAddress2, address?.street2),
    textOf(address?.streetAddress3),
  ].filter(Boolean).join(", ");
  const cityState = [textOf(address?.city), textOf(address?.state, address?.province)].filter(Boolean).join(", ");
  const cityLine = [cityState, textOf(address?.postalCode, address?.zip)].filter(Boolean).join(" ");
  const country = textOf(address?.country);
  const hasContact = Boolean(contact || email || phone || avatar);
  const contactLabel = contact || labels.fallbackContactName;

  return (
    <section
      className={[styles.locationDetails, showCard && styles.locationDetailsCard, className].filter(Boolean).join(" ")}
      style={style}
      aria-label={labels.rootAriaLabelTemplate.replace(/\{name\}/g, name)}
      data-testid={testId}
    >
      <div className={styles.locationDetailsHeading}>
        <StorefrontOutlined aria-hidden="true" />
        <strong>{name}</strong>
        {distance && <span className={styles.proximityBadge}>{distance}</span>}
        {showFacilityTag && (location.facilityType || labels.fallbackTag) && (
          <span className={styles.facilityBadge}>{location.facilityType || labels.fallbackTag}</span>
        )}
      </div>
      <div className={styles.locationDetailsBody}>
        {hasContact && (
          <div className={styles.locationDetailsContact}>
            <Avatar src={avatar || undefined} className={styles.locationDetailsAvatar}>
              {getInitials(contactLabel) || labels.fallbackInitials}
            </Avatar>
            <div className={styles.locationDetailsText}>
              <strong>{contactLabel}</strong>
              <span className={styles.locationDetailsRole}>{location.role || labels.fallbackRole}</span>
              {email && (
                <a href={`mailto:${email}`} title={labels.emailTitleTemplate.replace(/\{email\}/g, email)} onClick={(event) => event.stopPropagation()}>
                  <MailOutline aria-hidden="true" /><span>{email}</span>
                </a>
              )}
              {phone && (
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} title={labels.phoneTitleTemplate.replace(/\{phone\}/g, phoneDisplay)} onClick={(event) => event.stopPropagation()}>
                  <PhoneOutlined aria-hidden="true" />
                  {phoneInfo?.flag && <span className={styles.locationPhoneFlag} role="img" aria-label={phoneInfo.countryCode}>{phoneInfo.flag}</span>}
                  <span>{phoneDisplay}</span>
                </a>
              )}
            </div>
          </div>
        )}
        {(street || cityLine || country) && (
          <div className={styles.locationDetailsAddress}>
            <PlaceOutlined aria-hidden="true" />
            <div className={styles.locationDetailsText}>
              {street && <span>{street}</span>}
              {cityLine && <span>{cityLine}</span>}
              {country && <span>{country}</span>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
