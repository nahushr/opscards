import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { CSSProperties, HTMLAttributes } from "react";
import { Icon } from "../Content/shared";
import { formatOpsPhoneDisplay } from "../../utils/formatters";

export interface AddressCardData {
  id?: number | string;
  type?: string;
  nickname?: string;
  primary?: boolean;
  recipient?: string;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  email?: string;
  phone?: string;
}

export interface AddressCardsProps extends HTMLAttributes<HTMLDivElement> {
  addresses: readonly AddressCardData[];
  emptyText?: string;
  minCardWidth?: string;
  maxCardWidth?: string;
}

export interface AddressCardProps extends HTMLAttributes<HTMLElement> {
  address: AddressCardData;
  index?: number;
}

const text = (...values: Array<string | undefined>): string[] =>
  values.map((value) => value?.trim() ?? "").filter(Boolean);

/** A single read-only address card, suitable for standalone use. */
export function AddressCard({
  address,
  index = 0,
  className,
  ...rootProps
}: Readonly<AddressCardProps>): JSX.Element {
  const locality = text(address.city, address.state, address.postalCode).join(", ");
  const key = address.id ?? `${address.type ?? "address"}-${index}`;
  const addressType = address.type?.trim() || `Address ${index + 1}`;
  const phone = address.phone?.trim()
    ? formatOpsPhoneDisplay(address.phone)
    : undefined;

  return (
    <article
      {...rootProps}
      className={["ops-address-card", className].filter(Boolean).join(" ")}
    >
      <header className="ops-address-card__header">
        <span className="ops-address-card__icon" aria-hidden="true">
          <Icon name="map-pin" size={18} />
        </span>
        <div className="ops-address-card__heading">
          <OpsText kind="inherit" component="span" className="ops-address-card__type">{addressType}</OpsText>
          {address.recipient?.trim() && (
            <OpsText kind="subtitle" component="h4" className="ops-address-card__recipient">{address.recipient}</OpsText>
          )}
        </div>
        {address.primary && (
          <OpsText kind="inherit" component="span" className="ops-address-card__primary">Primary</OpsText>
        )}
      </header>

      <div className="ops-address-card__body">
        {text(address.streetAddress, address.streetAddress2, address.streetAddress3).map(
          (line, lineIndex) => (
            <OpsText kind="body" component="p" className="ops-address-card__street" key={`${key}-street-${lineIndex}`}>
              {line}
            </OpsText>
          ),
        )}
        {locality && (
          <OpsText kind="body" component="p" className="ops-address-card__locality">
            {locality}
          </OpsText>
        )}
        {address.country?.trim() && (
          <OpsText kind="body" component="p" className="ops-address-card__country">{address.country}</OpsText>
        )}
      </div>

      {(address.email?.trim() || address.phone?.trim()) && (
        <footer className="ops-address-card__contact">
          {phone && (
            <AppLink
              className="ops-address-card__contact-link"
              href={`tel:${address.phone?.replace(/[^+\d]/g, "")}`}
              aria-label={`Call ${phone.display}`}
            >
              <span className="ops-address-card__contact-icon" aria-hidden="true">
                <Icon name="phone" size={15} />
              </span>
              <span className="ops-address-card__contact-copy">
                <OpsText kind="inherit" component="span" className="ops-address-card__contact-label">Phone</OpsText>
                <OpsText kind="body" component="strong" className="ops-address-card__contact-value" sx={{ fontWeight: 700 }}>
                  {phone.flag && (
                    <OpsText kind="inherit" component="span"
                      className="ops-address-card__country-flag"
                      role="img"
                      aria-label={`${phone.countryCode} flag`}
                    >
                      {phone.flag}
                    </OpsText>
                  )}
                  {phone.display}
                </OpsText>
              </span>
            </AppLink>
          )}
          {address.email?.trim() && (
            <AppLink
              className="ops-address-card__contact-link"
              href={`mailto:${address.email.trim()}`}
              aria-label={`Email ${address.email.trim()}`}
            >
              <span className="ops-address-card__contact-icon" aria-hidden="true">
                <Icon name="mail" size={15} />
              </span>
              <span className="ops-address-card__contact-copy">
                <OpsText kind="inherit" component="span" className="ops-address-card__contact-label">Email</OpsText>
                <OpsText kind="body" component="strong" className="ops-address-card__contact-value" sx={{ fontWeight: 700 }}>{address.email.trim()}</OpsText>
              </span>
            </AppLink>
          )}
        </footer>
      )}
    </article>
  );
}

/** Read-only address cards for profile and record detail views. */
export function AddressCards({
  addresses = [],
  emptyText = "No addresses on file.",
  minCardWidth = "24rem",
  maxCardWidth = "38rem",
  className,
  style,
  ...rootProps
}: AddressCardsProps) {
  const list = addresses ?? [];
  const classes = ["ops-address-cards", className].filter(Boolean).join(" ");
  const rootStyle = {
    ...style,
    "--ops-address-card-min-width": minCardWidth,
    "--ops-address-card-max-width": maxCardWidth,
  } as CSSProperties;

  if (!list.length) {
    return (
      <div {...rootProps} className={`${classes} ops-address-cards--empty`} style={rootStyle}>
        {emptyText}
      </div>
    );
  }

  return (
    <div {...rootProps} className={classes} style={rootStyle} aria-label="Addresses">
      {list.map((address, index) => (
        <AddressCard
          key={address.id ?? `${address.type ?? "address"}-${index}`}
          address={address}
          index={index}
        />
      ))}
    </div>
  );
}

