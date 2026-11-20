import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { GridDataCell } from "./GridCells";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridShippingAddressData {
  name?: string | null;
  nameOnAddress?: string | null;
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
  [key: string]: unknown;
}

export interface GridShippingAddressCellProps {
  data?: GridShippingAddressData | readonly GridShippingAddressData[] | null;
  value?: unknown;
  showContactInfo?: boolean;
  showEmptyContactFields?: boolean;
  emptyText?: string;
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

/** International shipping address renderer for grid cells or standalone cards. */
export function GridShippingAddressCell({
  data,
  value,
  showContactInfo = true,
  showEmptyContactFields = false,
  emptyText = "—",
  className,
  testId = "grid-shipping-address-cell",
  card,
  withCard,
  asCard,
}: Readonly<GridShippingAddressCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const input = data ?? value;
  const records = Array.isArray(input) ? input.map(asRecord).filter((item): item is GridShippingAddressData => Boolean(item)) : [asRecord(input)].filter((item): item is GridShippingAddressData => Boolean(item));
  const address = records[0];
  if (!address && typeof input !== "string") {
    return isCard ? (
      <div className={`${styles.gridShippingAddressCell} ${styles.gridShippingAddressCellCard} ${className ?? ""}`.trim()} data-test-id={testId}>
        <OpsText kind="secondary" component="span">{emptyText}</OpsText>
      </div>
    ) : (
      <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{emptyText}</OpsText>
    );
  }
  if (!address && typeof input === "string") {
    const raw = input.trim();
    return isCard ? (
      <div className={`${styles.gridShippingAddressCell} ${styles.gridShippingAddressCellCard} ${className ?? ""}`.trim()} data-test-id={testId}>
        {raw ? <OpsText kind="body" component="span">{raw}</OpsText> : <OpsText kind="secondary" component="span">{emptyText}</OpsText>}
      </div>
    ) : (
      raw ? <OpsText kind="body" component="span" className={className} data-test-id={testId}>{raw}</OpsText> : <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{emptyText}</OpsText>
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
  const name = text(address, ["nameOnAddress", "name", "fullName", "recipientName"]);
  const email = text(address, ["emailOnAddress", "email", "emailAddress"]);
  const phone = text(address, ["phoneOnAddress", "phone", "phoneNumber", "mobile"]);
  const phoneCountryCode = text(address, ["phoneCountryCode", "countryCode"]);
  const hasContact = name || email || phone || showEmptyContactFields;

  return (
    <div
      className={`${styles.gridShippingAddressCell} ${isCard ? styles.gridShippingAddressCellCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {(streets.length > 0 || locality || country) && (
        <div className={styles.gridShippingAddressLocation}>
          <LocationOnOutlinedIcon aria-hidden="true" />
          <span className={styles.gridShippingAddressLines}>
            {streets.map((line, index) => <OpsText key={`${line}-${index}`} kind="body" component="span">{line}</OpsText>)}
            {locality && <OpsText kind="body" component="span">{locality}</OpsText>}
            {country && <OpsText kind="secondary" component="span">{country}</OpsText>}
          </span>
        </div>
      )}
      {showContactInfo && hasContact && (
        <div className={styles.gridShippingAddressContact}>
          {name && <span className={styles.gridShippingAddressName}><PersonOutlineOutlinedIcon aria-hidden="true" /><OpsText kind="subheader" component="span">{name}</OpsText></span>}
          {(email || showEmptyContactFields) && (email
            ? <GridDataCell type="email" value={email} wrap testId={`${testId}-email`} />
            : <OpsText kind="secondary" component="span">{emptyText}</OpsText>)}
          {(phone || showEmptyContactFields) && (phone
            ? <GridDataCell type="phone" value={phone} countryCode={phoneCountryCode || undefined} showFlag wrap testId={`${testId}-phone`} />
            : <OpsText kind="secondary" component="span">{emptyText}</OpsText>)}
        </div>
      )}
    </div>
  );
}

export default GridShippingAddressCell;
