import { type ReactNode } from "react";
import StorefrontOutlined from "@mui/icons-material/StorefrontOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { AppAvatar } from "../Primitives";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import styles from "../../styles/fulfillmentCenters.module.scss";

export interface FulfillmentCenterLocationData {
  pickupLocationId?: number | string;
  locationName?: string;
  name?: string;
  addressNickName?: string;
  facilityType?: string;
  address?: any;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string | number;
  contactAvatarUrl?: string;
  avatarUrl?: string;
  avatar?: string;
  role?: string;
  distanceMiles?: number;
  estimatedDistance?: boolean;
}

export interface FulfillmentCenterDetailsCardProps extends OpsBaseComponentProps {
  location: FulfillmentCenterLocationData | any;
  labels?: Partial<FulfillmentCenterDetailsCardLabels>;
  proximityLabel?: string;
  /** Whether to render the bordered, padded card frame. */
  showCard?: boolean;
  showLocationName?: boolean;
  /** Whether to render the facility type badge beside the location name. */
  showFacilityTag?: boolean;
  avatarUrl?: string;
  tag?: string;
  children?: ReactNode;
}

export const DEFAULT_FULFILLMENT_CENTER_DETAILS_CARD_LABELS: FulfillmentCenterDetailsCardLabels = {
  rootAriaLabelTemplate: "Fulfillment center details for {name}",
  locationFallbackTemplate: "Pickup location {locationId}",
  fallbackInitials: "FC",
  fallbackContactName: "Facility manager",
  fallbackRole: "Operations",
  fallbackTag: "Fulfillment Center",
  distanceTemplate: "{distance} {unit} away",
  approximateDistanceTemplate: "~{distance} {unit} away",
  distanceUnit: "mi",
  defaultPhoneCountry: "US",
  emailTitleTemplate: "Email {email}",
  phoneTitleTemplate: "Call {phone}",
  countryFallbackLabel: "United States",
};

export interface FulfillmentCenterDetailsCardLabels {
  rootAriaLabelTemplate: string;
  locationFallbackTemplate: string;
  fallbackInitials: string;
  fallbackContactName: string;
  fallbackRole: string;
  fallbackTag: string;
  distanceTemplate: string;
  approximateDistanceTemplate: string;
  distanceUnit: string;
  defaultPhoneCountry: string;
  emailTitleTemplate: string;
  phoneTitleTemplate: string;
  countryFallbackLabel: string;
}

function interpolate(template: string | undefined, values: Record<string, string | number>, fallbackTemplate = ""): string {
  return (template ?? fallbackTemplate).replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

function getInitials(name: string | undefined, fallback: string): string {
  if (!name) return fallback;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/** Display label for fulfillment center and pickup location details. */
export function getFulfillmentCenterLabel(location: {
  pickupLocationId?: number | string;
  locationName?: string;
  name?: string;
  addressNickName?: string;
  [key: string]: any;
}, labels: FulfillmentCenterDetailsCardLabels): string {
  return location.locationName?.trim() || location.addressNickName?.trim() ||
    location.name?.trim() || interpolate(labels.locationFallbackTemplate, {
      locationId: location.pickupLocationId ?? "",
    }, "Pickup location {locationId}");
}

/**
 * Compact, modern Fulfillment Center / Pickup Location Details Card.
 * Displays facility identity, contact person with user avatar, communication links, and postal address.
 */
export function FulfillmentCenterDetailsCard({
  location,
  labels: labelsInput,
  proximityLabel,
  showCard = true,
  showLocationName = true,
  showFacilityTag = true,
  avatarUrl,
  tag,
  className,
  style,
  testId = "fulfillment-center-details-card",
  disabledBgCard = false,
  children,
}: FulfillmentCenterDetailsCardProps): JSX.Element {
  const labels: FulfillmentCenterDetailsCardLabels = {
    ...DEFAULT_FULFILLMENT_CENTER_DETAILS_CARD_LABELS,
    ...labelsInput,
  };
  const name = getFulfillmentCenterLabel(location, labels);
  const address = location.address;

  const contactName = (
    location.contactName ||
    (typeof address?.nameOnAddress === "string" ? address.nameOnAddress : "") ||
    labels.fallbackContactName
  ).trim();

  const contactAvatar = avatarUrl || location.contactAvatarUrl || location.avatarUrl || (typeof location.avatar === "string" ? location.avatar : undefined);
  const email = (location.contactEmail || address?.emailOnAddress || "") as string;
  const rawPhone = (location.contactPhone || address?.phoneOnAddress || "") as string;
  const phoneCountryHint = (address?.country || address?.countryCode || location.country || labels.defaultPhoneCountry) as string;
  const phoneInfo = rawPhone ? formatOpsPhoneDisplay(rawPhone, phoneCountryHint) : undefined;

  let street = "";
  let cityStateZipCountry = "";
  if (typeof address === "string") {
    street = address;
  } else if (address && typeof address === "object") {
    street = [address.streetAddress, address.streetAddress2, address.streetAddress3]
      .filter(Boolean)
      .join(", ");
    const cityState = [address.city, address.state].filter(Boolean).join(", ");
    const postal = address.postalCode || "";
    const cityStateZip = [cityState, postal].filter(Boolean).join(" ");
    cityStateZipCountry = [cityStateZip, address.country].filter(Boolean).join(", ");
  }

  const fullAddressTitle = [street, cityStateZipCountry].filter(Boolean).join(", ");

  const resolvedProximity = proximityLabel || (
    location.distanceMiles != null
      ? interpolate(location.estimatedDistance ? labels.approximateDistanceTemplate : labels.distanceTemplate, {
        distance: location.distanceMiles,
        unit: labels.distanceUnit,
      }, "{distance} {unit} away")
      : undefined
  );

  const initials = getInitials(contactName, labels.fallbackInitials);

  return (
    <section
      aria-label={interpolate(labels.rootAriaLabelTemplate, { name }, "Fulfillment center details for {name}")}
      className={[
        styles.fulfillmentCard,
        (!showCard || disabledBgCard) && styles.fulfillmentCardUnframed,
        className,
      ].filter(Boolean).join(" ")}
      style={style}
      data-testid={testId}
      data-test-id={testId}
    >
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <StorefrontOutlined className={styles.facilityIcon} aria-hidden="true" />
          {showLocationName && (
            <strong className={styles.title} data-testid={`${testId}-title`} data-test-id={`${testId}-title`}>
              {name}
            </strong>
          )}
          {showFacilityTag && (
            <span className={styles.facilityBadge} data-testid={`${testId}-facility-type`} data-test-id={`${testId}-facility-type`}>
              {tag || location.facilityType || labels.fallbackTag}
            </span>
          )}
        </div>
        {resolvedProximity && (
          <span className={styles.proximityBadge} data-testid={`${testId}-proximity`} data-test-id={`${testId}-proximity`}>
            {resolvedProximity}
          </span>
        )}
      </div>

      <div className={styles.contentGrid}>
        <div className={styles.contactBlock}>
          <AppAvatar
            src={contactAvatar || undefined}
            alt={contactName}
            className={styles.contactAvatar}
            sx={{
              width: 36,
              height: 36,
              fontSize: "0.825rem",
              fontWeight: 750,
              bgcolor: "#087d70",
              color: "#ffffff",
            }}
          >
            {initials}
          </AppAvatar>
          <div className={styles.contactInfo}>
            <div className={styles.contactNameRow}>
              <span className={styles.contactName} data-testid={`${testId}-contact-name`} data-test-id={`${testId}-contact-name`}>
                {contactName}
              </span>
              <span className={styles.contactRole} data-testid={`${testId}-contact-role`} data-test-id={`${testId}-contact-role`}>
                {location.role || labels.fallbackRole}
              </span>
            </div>
            <div className={styles.contactLinks}>
              {email && (
                <a
                  href={`mailto:${email}`}
                  className={styles.contactLink}
                  title={interpolate(labels.emailTitleTemplate, { email }, "Email {email}")}
                  data-testid={`${testId}-contact-email`}
                  data-test-id={`${testId}-contact-email`}
                >
                  <EmailOutlined aria-hidden="true" />
                  <span>{email}</span>
                </a>
              )}
              {phoneInfo?.display && (
                <a
                  href={`tel:${rawPhone}`}
                  className={styles.contactLink}
                  title={interpolate(labels.phoneTitleTemplate, { phone: phoneInfo.display }, "Call {phone}")}
                  data-testid={`${testId}-contact-phone`}
                  data-test-id={`${testId}-contact-phone`}
                >
                  <PhoneOutlined aria-hidden="true" />
                  {phoneInfo.flag && (
                    <span className={styles.flagIcon} role="img" aria-label={phoneInfo.countryCode || labels.countryFallbackLabel}>
                      {phoneInfo.flag}
                    </span>
                  )}
                  <span>{phoneInfo.display}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {(street || cityStateZipCountry) && (
          <div className={styles.addressBlock} title={fullAddressTitle} data-testid={`${testId}-address`} data-test-id={`${testId}-address`}>
            <PlaceOutlined className={styles.addressIcon} aria-hidden="true" />
            <div className={styles.addressText}>
              {street && (
                <div className={styles.addressLine} data-testid={`${testId}-address-line-1`} data-test-id={`${testId}-address-line-1`}>
                  {street}
                </div>
              )}
              {cityStateZipCountry && (
                <div className={styles.addressLine} data-testid={`${testId}-address-line-2`} data-test-id={`${testId}-address-line-2`}>
                  {cityStateZipCountry}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {children}
    </section>
  );
}

