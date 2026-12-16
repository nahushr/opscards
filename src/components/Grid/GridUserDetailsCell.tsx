import Avatar from "@mui/material/Avatar";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { GridChip, type GridChipAddressLabels } from "./GridChip";
import { GridDataCell } from "./GridCells";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridUserDetailsCellData {
  id?: string | number;
  name?: string | null;
  fullName?: string | null;
  displayName?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  emailAddress?: string | null;
  loginName?: string | null;
  phone?: string | number | Record<string, unknown> | null;
  phoneNumber?: string | number | null;
  mobile?: string | number | null;
  countryCode?: string | null;
  profilePicture?: string | null;
  profilePictureUrl?: string | null;
  avatarUrl?: string | null;
  photoUrl?: string | null;
  imageUrl?: string | null;
  address?: unknown;
  addresses?: unknown;
  [key: string]: unknown;
}

export interface GridUserDetailsCellProps {
  /** User details object. `value` is supported for grid renderer adapters. */
  user?: GridUserDetailsCellData | string | null;
  value?: unknown;
  row?: unknown;
  /** Address value, or a list of address values, overrides the user object's address fields. */
  addresses?: unknown;
  addressField?: string;
  /** Display and accessibility copy for address chips and the opened address panel. */
  addressLabels?: GridChipAddressLabels;
  showAvatar?: boolean;
  showNameIcon?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  showEmptyFields?: boolean;
  /** Accessible alternative text used only when the avatar has no name in the supplied user data. */
  avatarAlt?: string;
  emptyText?: string;
  className?: string;
  avatarClassName?: string;
  testId?: string;
  /**
   * Whether to render the user details inside a standalone OpsCards card surface
   * with borders, padding, and subtle elevation.
   * Default: false (for table/grid cell usage).
   */
  card?: boolean;
  /** Selects the pale green surface used by activity cards. */
  cardTone?: "default" | "green";
  withCard?: boolean;
  asCard?: boolean;
}

type UserRecord = Record<string, unknown>;

function recordOf(value: unknown): UserRecord | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as UserRecord
    : undefined;
}

function textFrom(record: UserRecord | undefined, keys: readonly string[]): string {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "string" || typeof value === "number") {
      const text = String(value).trim();
      if (text) return text;
    }
  }
  return "";
}

/** Contact and address details for a user column or standalone card. */
export function GridUserDetailsCell({
  user,
  value,
  row,
  addresses,
  addressField,
  addressLabels,
  showAvatar = true,
  showNameIcon = true,
  showPhone = true,
  showAddress = true,
  showEmptyFields = false,
  avatarAlt,
  emptyText,
  className,
  avatarClassName,
  testId = "grid-user-details-cell",
  card,
  cardTone = "default",
  withCard,
  asCard,
}: Readonly<GridUserDetailsCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const cardToneClass = isCard && cardTone === "green" ? styles.gridUserDetailsCellCardGreen : "";
  const resolvedEmptyText = emptyText ?? "";
  const input = user ?? value;
  const inputRecord = recordOf(input);
  const nestedUser = recordOf(inputRecord?.userDetails) ?? recordOf(inputRecord?.user) ?? recordOf(inputRecord?.person);
  const details = nestedUser ?? inputRecord;
  const fallback = recordOf(row);
  const name = textFrom(details, ["name", "fullName", "displayName", "userName"]) ||
    [textFrom(details, ["firstName"]), textFrom(details, ["lastName"])].filter(Boolean).join(" ") ||
    textFrom(fallback, ["name", "fullName", "displayName"]);
  const email = textFrom(details, ["email", "emailAddress", "loginName"]) ||
    textFrom(fallback, ["email", "emailAddress", "loginName"]);
  const phone = details?.phone ?? details?.phoneNumber ?? details?.mobile ??
    fallback?.phone ?? fallback?.phoneNumber ?? fallback?.mobile;
  const phoneCountry = textFrom(details, ["phoneCountryCode", "countryCode"]) ||
    textFrom(fallback, ["phoneCountryCode", "countryCode"]);
  const avatar = textFrom(details, ["profilePicture", "profilePictureUrl", "avatarUrl", "photoUrl", "imageUrl", "avatar", "image"]);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const explicitAddresses = addresses ?? (addressField ? details?.[addressField] : undefined) ??
    details?.addresses ?? details?.address ?? fallback?.addresses ?? fallback?.address;
  const hasAddress = Array.isArray(explicitAddresses)
    ? explicitAddresses.length > 0
    : explicitAddresses != null;
  const hasDetails = Boolean(name || email || (showPhone && phone) || (showAddress && hasAddress));

  if (!hasDetails && !showEmptyFields) {
    return isCard ? (
      <div className={`${styles.gridUserDetailsCell} ${styles.gridUserDetailsCellCard} ${cardToneClass} ${className ?? ""}`.trim()} data-test-id={testId}>
        <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>
      </div>
    ) : (
      <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{resolvedEmptyText}</OpsText>
    );
  }

  return (
    <div
      className={`${styles.gridUserDetailsCell} ${isCard ? styles.gridUserDetailsCellCard : ""} ${cardToneClass} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {(showAvatar || (showNameIcon && name)) && (
        <span className={styles.gridUserAvatarSlot}>
          {showAvatar ? (
            <Avatar src={avatar || undefined} alt={name || avatarAlt || ""} className={`${styles.gridUserAvatar} ${avatarClassName ?? ""}`.trim()}>
              {initials || <PersonOutlineOutlinedIcon aria-hidden="true" />}
            </Avatar>
          ) : <PersonOutlineOutlinedIcon className={styles.gridUserFallbackIcon} aria-hidden="true" />}
        </span>
      )}
      <span className={styles.gridUserDetailsContent}>
        {(name || showEmptyFields) && (
          <OpsText
            kind="inherit"
            component="span"
            className={styles.gridUserName}
            sx={{ color: "#26372d", fontSize: "0.92rem", fontWeight: 700, lineHeight: 1.3 }}
            title={name || resolvedEmptyText}
          >
            {name || resolvedEmptyText}
          </OpsText>
        )}
        {(email || showEmptyFields) && (
          email
            ? <GridDataCell type="email" value={email} wrap testId={`${testId}-email`} />
            : <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>
        )}
        {showPhone && (phone != null && String(phone).trim() !== "" || showEmptyFields) && (
          phone != null && String(phone).trim() !== ""
            ? <GridDataCell type="phone" value={phone} countryCode={phoneCountry || undefined} showFlag wrap testId={`${testId}-phone`} />
            : <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>
        )}
        {showAddress && hasAddress && <GridChip kind="addresses" value={explicitAddresses} addressLabels={addressLabels} testId={`${testId}-addresses`} />}
      </span>
    </div>
  );
}

export default GridUserDetailsCell;
