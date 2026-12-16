import { type ReactNode } from "react";
import StorefrontOutlined from "@mui/icons-material/StorefrontOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { ContactDetailsCard } from "../Grid/ContactDetailsCard";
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
        <ContactDetailsCard
          data={{ name: contactName, email, phone: rawPhone, avatarUrl: contactAvatar, countryCode: phoneInfo?.countryCode }}
          subtitle={location.role || labels.fallbackRole}
          phoneDisplay={phoneInfo?.display}
          phoneCountryCode={phoneInfo?.countryCode}
          emailTitle={email ? interpolate(labels.emailTitleTemplate, { email }, "Email {email}") : undefined}
          phoneTitle={phoneInfo?.display ? interpolate(labels.phoneTitleTemplate, { phone: phoneInfo.display }, "Call {phone}") : undefined}
          phoneAriaLabel={phoneInfo?.display ? interpolate(labels.phoneTitleTemplate, { phone: phoneInfo.display }, "Call {phone}") : undefined}
          showAddress={false}
          className={styles.contactDetails}
          testId={`${testId}-contact`}
        />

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

