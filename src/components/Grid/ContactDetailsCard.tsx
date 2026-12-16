import Avatar from "@mui/material/Avatar";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import type { CSSProperties, ReactNode } from "react";
import { GridChip, type GridChipAddressLabels } from "./GridChip";
import { GridDataCell } from "./GridCells";
import type { GridUserDetailsCellData } from "./GridUserDetailsCell";
import { OpsText } from "../Primitives/typography";
import { formatOpsPhoneDisplay, getInitials } from "../../utils/formatters";
import styles from "../../styles/grid.module.scss";

export interface ContactDetailsCardData extends GridUserDetailsCellData {
  role?: string | null;
  timestamp?: string | number | Date | null;
  phoneDisplay?: string | null;
}

export interface ContactDetailsCardLabels {
  emptyValue: string;
  name?: string;
  email?: string;
  phone?: string;
  timestamp?: string;
  address?: GridChipAddressLabels;
}

export interface ContactDetailsCardIcons {
  title?: ReactNode;
  name?: ReactNode;
  email?: ReactNode;
  phone?: ReactNode;
  timestamp?: ReactNode;
  address?: ReactNode;
}

export const DEFAULT_CONTACT_DETAILS_CARD_LABELS: ContactDetailsCardLabels = {
  emptyValue: "No contact details available.",
};

export interface ContactDetailsCardProps {
  data: ContactDetailsCardData;
  labels?: Partial<ContactDetailsCardLabels>;
  /** Optional section label. */
  title?: ReactNode;
  /** Optional icon supplied by the host for the section label. */
  icon?: ReactNode;
  /** Optional contact role or supporting text. */
  subtitle?: ReactNode;
  icons?: Partial<ContactDetailsCardIcons>;
  timestamp?: string | number | Date | null;
  timestampIcon?: ReactNode;
  showTimestamp?: boolean;
  locale?: string;
  timeZone?: string;
  emailHref?: string;
  emailTitle?: string;
  emailAriaLabel?: string;
  phoneHref?: string;
  phoneTitle?: string;
  phoneDisplay?: string;
  phoneCountryCode?: string;
  phoneFlag?: ReactNode;
  phoneFlagLabel?: string;
  phoneAriaLabel?: string;
  showAvatar?: boolean;
  showNameIcon?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  showEmptyFields?: boolean;
  cardTone?: "default" | "green";
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

type ContactRecord = Record<string, unknown>;

function recordOf(value: unknown): ContactRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as ContactRecord
    : undefined;
}

function firstText(record: ContactRecord | undefined, keys: readonly string[]): string {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "string" || typeof value === "number") {
      const text = String(value).trim();
      if (text) return text;
    }
  }
  return "";
}

function lineIcon(icon: ReactNode | undefined, fallback: ReactNode, testId: string): ReactNode {
  return <span className={styles.contactDetailsCardIcon} aria-hidden="true" data-test-id={testId}>{icon ?? fallback}</span>;
}

/** Shared green contact and activity card for read-only views and detail surfaces. */
export function ContactDetailsCard({
  data,
  labels: suppliedLabels,
  title,
  icon,
  subtitle,
  icons,
  timestamp,
  timestampIcon,
  showTimestamp,
  locale = "en-US",
  timeZone,
  emailHref,
  emailTitle,
  emailAriaLabel,
  phoneHref,
  phoneTitle,
  phoneDisplay: phoneDisplayOverride,
  phoneCountryCode,
  phoneFlag,
  phoneFlagLabel,
  phoneAriaLabel,
  showAvatar = true,
  showNameIcon = true,
  showEmail = true,
  showPhone = true,
  showAddress = false,
  showEmptyFields = false,
  cardTone = "green",
  className,
  style,
  testId = "contact-details-card",
}: Readonly<ContactDetailsCardProps>): JSX.Element {
  const labels = { ...DEFAULT_CONTACT_DETAILS_CARD_LABELS, ...suppliedLabels };
  const record = recordOf(data);
  const nested = recordOf(record?.userDetails) ?? recordOf(record?.user) ?? recordOf(record?.person) ?? record;
  const name = firstText(nested, ["name", "fullName", "displayName", "userName"]) ||
    [firstText(nested, ["firstName"]), firstText(nested, ["lastName"])].filter(Boolean).join(" ");
  const email = firstText(nested, ["email", "emailAddress", "loginName"]);
  const rawPhoneValue = nested?.phone ?? nested?.phoneNumber ?? nested?.mobile;
  const rawPhone = typeof rawPhoneValue === "string" || typeof rawPhoneValue === "number"
    ? String(rawPhoneValue).trim()
    : firstText(recordOf(rawPhoneValue), ["phone", "phoneNumber", "mobile", "value"]);
  const country = phoneCountryCode ?? firstText(nested, ["phoneCountryCode", "countryCode"]);
  const formattedPhone = rawPhone ? formatOpsPhoneDisplay(rawPhone, country ?? "") : undefined;
  const resolvedPhone = phoneDisplayOverride || firstText(nested, ["phoneDisplay"]) || formattedPhone?.display || rawPhone;
  const resolvedPhoneHref = phoneHref ?? `tel:${rawPhone.replace(/[^+\d]/gu, "")}`;
  const resolvedPhoneFlag = phoneFlag ?? formattedPhone?.flag;
  const avatar = firstText(nested, ["profilePicture", "profilePictureUrl", "avatarUrl", "photoUrl", "imageUrl"]);
  const explicitAddresses = nested?.addresses ?? nested?.address;
  const hasAddress = Array.isArray(explicitAddresses) ? explicitAddresses.length > 0 : explicitAddresses != null;
  const resolvedTimestamp = timestamp ?? data.timestamp;
  const hasTimestamp = resolvedTimestamp != null && String(resolvedTimestamp).trim() !== "";
  const renderTimestamp = showTimestamp ?? hasTimestamp;
  const role = subtitle ?? data.role;
  const hasContact = Boolean(name || (showEmail && email) || (showPhone && rawPhone) || (showAddress && hasAddress) || role || hasTimestamp);
  const showEmpty = showEmptyFields;
  const emptyOnly = !hasContact && !showEmptyFields;
  const toneClass = cardTone === "green" ? styles.contactDetailsCardGreen : styles.contactDetailsCardDefault;

  return (
    <section
      className={`${styles.contactDetailsCard} ${toneClass} ${className ?? ""}`.trim()}
      style={style}
      data-testid={testId}
      data-test-id={testId}
    >
      {title != null && (
        <header className={styles.contactDetailsCardHeader}>
          {(icon ?? icons?.title) != null && <span className={styles.contactDetailsCardTitleIcon} aria-hidden="true">{icon ?? icons?.title}</span>}
          <OpsText kind="overline" component="h4">{title}</OpsText>
        </header>
      )}

      <div className={styles.contactDetailsCardContent}>
        {(name || showEmpty) && (
          <div className={styles.contactDetailsCardPerson} data-test-id={`${testId}-name-row`}>
            {(showAvatar || showNameIcon) && (
              showAvatar ? (
                <Avatar src={avatar || undefined} alt={name} className={styles.contactDetailsCardAvatar}>
                  {getInitials(name) || <PersonOutlineOutlinedIcon aria-hidden="true" />}
                </Avatar>
              ) : lineIcon(icons?.name, <PersonOutlineOutlinedIcon />, `${testId}-name-icon`)
            )}
            <div className={styles.contactDetailsCardPersonCopy}>
              {labels.name && <span className={styles.contactDetailsCardFieldLabel}>{labels.name}</span>}
              {name ? <strong data-test-id={`${testId}-name`}>{name}</strong> : <OpsText kind="secondary" component="span">{labels.emptyValue}</OpsText>}
              {role && <OpsText kind="secondary" component="span" data-test-id={`${testId}-subtitle`}>{role}</OpsText>}
            </div>
          </div>
        )}

        {!name && role && <OpsText kind="secondary" component="span" data-test-id={`${testId}-subtitle`}>{role}</OpsText>}

        {showEmail && (email || showEmpty) && (
          <div className={styles.contactDetailsCardRow} data-test-id={`${testId}-email-row`}>
            {lineIcon(icons?.email, <EmailOutlinedIcon />, `${testId}-email-icon`)}
            <div className={styles.contactDetailsCardRowCopy}>
              {labels.email && <span className={styles.contactDetailsCardFieldLabel}>{labels.email}</span>}
              {email ? <a href={emailHref ?? `mailto:${email}`} title={emailTitle} aria-label={emailAriaLabel} data-test-id={`${testId}-email`}>{email}</a> : <OpsText kind="secondary" component="span">{labels.emptyValue}</OpsText>}
            </div>
          </div>
        )}

        {showPhone && (rawPhone || showEmpty) && (
          <div className={styles.contactDetailsCardRow} data-test-id={`${testId}-phone-row`}>
            {lineIcon(icons?.phone, <PhoneOutlinedIcon />, `${testId}-phone-icon`)}
            <div className={styles.contactDetailsCardRowCopy}>
              {labels.phone && <span className={styles.contactDetailsCardFieldLabel}>{labels.phone}</span>}
              {rawPhone ? (
                <a href={resolvedPhoneHref} title={phoneTitle} aria-label={phoneAriaLabel} data-test-id={`${testId}-phone`}>
                  {resolvedPhoneFlag != null && <span className={styles.contactDetailsCardFlag} role="img" aria-label={phoneFlagLabel ?? country ?? ""}>{resolvedPhoneFlag}</span>}
                  <span>{resolvedPhone}</span>
                </a>
              ) : <OpsText kind="secondary" component="span">{labels.emptyValue}</OpsText>}
            </div>
          </div>
        )}

        {showAddress && hasAddress && (
          <div className={styles.contactDetailsCardRow} data-test-id={`${testId}-address-row`}>
            {lineIcon(icons?.address, <PersonOutlineOutlinedIcon />, `${testId}-address-icon`)}
            <GridChip kind="addresses" value={explicitAddresses} addressLabels={labels.address} testId={`${testId}-addresses`} />
          </div>
        )}

        {renderTimestamp && (
          <div className={styles.contactDetailsCardRow} data-test-id={`${testId}-timestamp-row`}>
            {lineIcon(icons?.timestamp ?? timestampIcon, <AccessTimeOutlinedIcon />, `${testId}-timestamp-icon`)}
            <div className={styles.contactDetailsCardRowCopy}>
              {labels.timestamp && <span className={styles.contactDetailsCardFieldLabel}>{labels.timestamp}</span>}
              <GridDataCell
                type="datetime"
                value={resolvedTimestamp}
                options={{ locale, timeZone, showIcon: false, formatOptions: { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short" } }}
                emptyText={labels.emptyValue}
                testId={`${testId}-timestamp`}
              />
            </div>
          </div>
        )}

        {emptyOnly && <OpsText kind="secondary" component="span" data-test-id={`${testId}-empty`}>{labels.emptyValue}</OpsText>}
      </div>
    </section>
  );
}

export default ContactDetailsCard;
