import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { AppAvatar } from "../Primitives";
import { GridDataCell } from "./GridCells";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridShippingAddressData {
  id?: number | string | null;
  type?: string | null;
  addressType?: string | null;
  nickname?: string | null;
  primary?: boolean | null;
  isPrimary?: boolean | null;
  recipient?: string | null;
  name?: string | null;
  nameOnAddress?: string | null;
  avatarUrl?: string | null;
  userAvatarUrl?: string | null;
  contactAvatarUrl?: string | null;
  recipientAvatarUrl?: string | null;
  email?: string | null;
  emailOnAddress?: string | null;
  phone?: string | number | null;
  phoneOnAddress?: string | number | null;
  phoneCountryCode?: string | null;
  countryCode?: string | null;
  streetAddress?: string | null;
  streetAddress2?: string | null;
  streetAddress3?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  region?: string | null;
  postalCode?: string | null;
  zipCode?: string | null;
  country?: string | null;
  countryName?: string | null;
  [key: string]: unknown;
}

export interface GridShippingAddressCellProps {
  data?: GridShippingAddressData | readonly GridShippingAddressData[] | null;
  value?: unknown;
  showContactInfo?: boolean;
  showEmptyContactFields?: boolean;
  emptyText?: string;
  /** Optional user-facing copy for card headings and contact fields. Omitted labels are not rendered. */
  labels?: GridShippingAddressCellLabels;
  /** Optional label shown in the standalone card header. */
  addressLabel?: string;
  className?: string;
  testId?: string;
  /**
   * Whether to render the shipping address inside a standalone OpsCards card surface
   * with borders, padding, and subtle elevation.
   * Default: false (for table/grid cell usage).
   */
  card?: boolean;
  withCard?: boolean;
  asCard?: boolean;
}

export interface GridShippingAddressCellLabels {
  /** Used when the address data has no nickname or type. */
  addressTitle?: string;
  primary?: string;
  email?: string;
  phone?: string;
  emptyText?: string;
}

const asRecord = (value: unknown): GridShippingAddressData | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as GridShippingAddressData
    : undefined;

const text = (record: GridShippingAddressData | undefined, fields: readonly string[]): string => {
  for (const field of fields) {
    const value = record?.[field];
    if (typeof value === "string" || typeof value === "number") {
      const result = String(value).trim();
      if (result) return result;
    }
  }
  return "";
};

const initials = (name: string): string => name
  .split(/\s+/u)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part.charAt(0).toLocaleUpperCase())
  .join("");

/** International shipping address renderer for grid cells or standalone cards. */
export function GridShippingAddressCell({
  data,
  value,
  showContactInfo = true,
  showEmptyContactFields = false,
  emptyText,
  labels,
  addressLabel,
  className,
  testId = "grid-shipping-address-cell",
  card,
  withCard,
  asCard,
}: Readonly<GridShippingAddressCellProps>): JSX.Element {
  const resolvedEmptyText = emptyText ?? labels?.emptyText;
  const isCard = Boolean(card ?? withCard ?? asCard);
  const input = data ?? value;
  const records = Array.isArray(input) ? input.map(asRecord).filter((item): item is GridShippingAddressData => Boolean(item)) : [asRecord(input)].filter((item): item is GridShippingAddressData => Boolean(item));
  const address = records[0];
  if (!address && typeof input !== "string") {
    return isCard ? (
      <div className={`${styles.gridShippingAddressCell} ${styles.gridShippingAddressCellCard} ${className ?? ""}`.trim()} data-test-id={testId}>
        {resolvedEmptyText && <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>}
      </div>
    ) : resolvedEmptyText ? (
      <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{resolvedEmptyText}</OpsText>
    ) : (
      <span className={className} data-test-id={testId} />
    );
  }
  if (!address && typeof input === "string") {
    const raw = input.trim();
    return isCard ? (
      <div className={`${styles.gridShippingAddressCell} ${styles.gridShippingAddressCellCard} ${className ?? ""}`.trim()} data-test-id={testId}>
        {raw ? <OpsText kind="body" component="span">{raw}</OpsText> : resolvedEmptyText && <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>}
      </div>
    ) : (
      raw ? <OpsText kind="body" component="span" className={className} data-test-id={testId}>{raw}</OpsText> : resolvedEmptyText ? <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{resolvedEmptyText}</OpsText> : <span className={className} data-test-id={testId} />
    );
  }

  const streets = [
    text(address, ["streetAddress", "addressLine1", "street", "address1"]),
    text(address, ["streetAddress2", "addressLine2", "address2"]),
    text(address, ["streetAddress3", "addressLine3", "address3"]),
  ].filter(Boolean);
  const locality = [
    text(address, ["city", "town"]),
    [text(address, ["state", "region", "province"]), text(address, ["postalCode", "zipCode", "zip"])].filter(Boolean).join(" "),
  ].filter(Boolean).join(", ");
  const country = text(address, ["country", "countryName"]);
  const type = text(address, ["type", "addressType"]);
  const nickname = text(address, ["nickname", "addressNickname", "addressName", "label"]);
  const title = addressLabel?.trim() || nickname || type || labels?.addressTitle;
  const isPrimary = address?.primary === true || address?.isPrimary === true;
  const name = text(address, ["recipient", "nameOnAddress", "name", "fullName", "recipientName", "contactName"]);
  const avatarUrl = text(address, ["avatarUrl", "userAvatarUrl", "contactAvatarUrl", "recipientAvatarUrl", "profileImageUrl", "photoUrl"]);
  const email = text(address, ["emailOnAddress", "email", "emailAddress"]);
  const phone = text(address, ["phoneOnAddress", "phone", "phoneNumber", "mobile"]);
  const phoneCountryCode = text(address, ["phoneCountryCode", "countryCode"]);
  const hasContact = name || email || phone || showEmptyContactFields;
  const hasVisibleContact = isCard ? email || phone || showEmptyContactFields : hasContact;

  return (
    <div
      className={`${styles.gridShippingAddressCell} ${isCard ? styles.gridShippingAddressCellCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {isCard && (
        <div className={styles.gridShippingAddressHeader}>
          <span className={styles.gridShippingAddressHeaderIcon} aria-hidden="true"><LocationOnOutlinedIcon /></span>
          <span className={styles.gridShippingAddressHeaderCopy}>
            {title && <OpsText kind="overline" component="span" className={styles.gridShippingAddressTitle}>{title}</OpsText>}
            {name && (
              <span className={styles.gridShippingAddressRecipientLine}>
                <AppAvatar
                  src={avatarUrl || undefined}
                  alt={name}
                  className={styles.gridShippingAddressAvatar}
                  aria-hidden="true"
                >
                  {initials(name)}
                </AppAvatar>
                <OpsText kind="subheader" component="span" className={styles.gridShippingAddressRecipient}>{name}</OpsText>
              </span>
            )}
          </span>
          {isPrimary && labels?.primary && <span className={styles.gridShippingAddressPrimary}>{labels.primary}</span>}
        </div>
      )}
      {(streets.length > 0 || locality || country) && (
        <div className={`${styles.gridShippingAddressLocation} ${isCard ? styles.gridShippingAddressCardLocation : ""}`.trim()}>
          {!isCard && <LocationOnOutlinedIcon aria-hidden="true" />}
          <span className={styles.gridShippingAddressLines}>
            {streets.map((line, index) => <OpsText key={`${line}-${index}`} kind="body" component="span">{line}</OpsText>)}
            {locality && <OpsText kind="body" component="span">{locality}</OpsText>}
            {country && <OpsText kind="secondary" component="span">{country}</OpsText>}
          </span>
        </div>
      )}
      {showContactInfo && hasVisibleContact && (
        <div className={`${styles.gridShippingAddressContact} ${isCard ? styles.gridShippingAddressCardContact : ""}`.trim()}>
          {!isCard && name && (
            <span className={styles.gridShippingAddressName}>
              <AppAvatar src={avatarUrl || undefined} alt={name} className={styles.gridShippingAddressAvatar} aria-hidden="true">
                {initials(name)}
              </AppAvatar>
              <OpsText kind="subheader" component="span">{name}</OpsText>
            </span>
          )}
          {(email || showEmptyContactFields) && (
            <div className={isCard ? styles.gridShippingAddressContactItem : undefined}>
              {isCard && labels?.email && <OpsText kind="overline" component="span" className={styles.gridShippingAddressContactLabel}>{labels.email}</OpsText>}
              {email
                ? <GridDataCell type="email" value={email} wrap className={isCard ? styles.gridShippingAddressContactLink : undefined} textClassName={isCard ? styles.gridShippingAddressContactValue : undefined} testId={`${testId}-email`} />
                : resolvedEmptyText && <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>}
            </div>
          )}
          {(phone || showEmptyContactFields) && (
            <div className={isCard ? styles.gridShippingAddressContactItem : undefined}>
              {isCard && labels?.phone && <OpsText kind="overline" component="span" className={styles.gridShippingAddressContactLabel}>{labels.phone}</OpsText>}
              {phone
                ? <GridDataCell type="phone" value={phone} countryCode={phoneCountryCode || undefined} showFlag wrap className={isCard ? styles.gridShippingAddressContactLink : undefined} textClassName={isCard ? styles.gridShippingAddressContactValue : undefined} testId={`${testId}-phone`} />
                : resolvedEmptyText && <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GridShippingAddressCell;
