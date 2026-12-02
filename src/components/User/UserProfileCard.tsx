import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { GridShippingAddressCell, type GridShippingAddressData } from "../Grid/GridShippingAddressCell";
import type { GridShippingAddressCellLabels } from "../Grid/GridShippingAddressCell";
import { Icon } from "../Content/shared";
import { formatOpsPhoneDisplay, getInitials } from "../../utils/formatters";

export type UserProfileCardFieldId =
  | "firstName"
  | "lastName"
  | "email"
  | "phone"
  | "dateOfBirth"
  | "role";

export interface UserProfileCardFieldPlacement {
  row?: number;
  column?: number;
  columnSpan?: number;
}

export type UserProfileCardCustomFieldType = "text" | "email" | "phone" | "link";

export interface UserProfileCardCustomField extends UserProfileCardFieldPlacement {
  id?: string;
  title: string;
  data: ReactNode;
  type?: UserProfileCardCustomFieldType;
  icon?: ReactNode;
  href?: string;
  defaultCountry?: string;
}

export interface UserProfileCardProps extends Omit<HTMLAttributes<HTMLElement>, "role"> {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  dateOfBirth?: Date | string | null;
  profilePicture?: string | null;
  addresses?: readonly GridShippingAddressData[];
  title?: string;
  subtitle?: string;
  labels?: Partial<UserProfileCardLabels>;
  customFields?: readonly UserProfileCardCustomField[];
  fieldLayout?: Partial<Record<UserProfileCardFieldId, UserProfileCardFieldPlacement>>;
  columns?: number;
  testId?: string;
}

export interface UserProfileCardLabels {
  profileAriaSuffix: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  role: string;
  addressesSection: string;
  noAddresses: string;
  addressTitleTemplate: string;
  invalidDate: string;
  address: GridShippingAddressCellLabels;
}

export const DEFAULT_USER_PROFILE_CARD_LABELS: UserProfileCardLabels = {
  profileAriaSuffix: "profile",
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
  phone: "Phone",
  dateOfBirth: "Date of birth",
  role: "Role",
  addressesSection: "Saved addresses",
  noAddresses: "No addresses on file",
  addressTitleTemplate: "Address {index}",
  invalidDate: "Invalid date",
  address: {
    addressTitle: "Address",
    primary: "Primary",
    email: "Email",
    phone: "Phone",
    emptyText: "—",
  },
};

type ProfileFactProps = {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  placement?: UserProfileCardFieldPlacement;
};

type ProfileFactItem = {
  id: string;
  icon: ReactNode;
  label: string;
  data: ReactNode;
  placement?: UserProfileCardFieldPlacement;
};

const getPlacementStyle = ({ row, column, columnSpan }: UserProfileCardFieldPlacement = {}): CSSProperties | undefined => {
  const style: CSSProperties = {};
  if (row && row > 0) style.gridRow = row;
  if (column && column > 0) {
    style.gridColumn = columnSpan && columnSpan > 1 ? `${column} / span ${columnSpan}` : column;
  } else if (columnSpan && columnSpan > 1) {
    style.gridColumn = `span ${columnSpan}`;
  }
  return Object.keys(style).length ? style : undefined;
};

const ProfileFact = ({ icon, label, children, placement }: ProfileFactProps) => (
  <div className="ops-user-profile-card__fact" style={getPlacementStyle(placement)}>
    <OpsText kind="inherit" component="span" className="ops-user-profile-card__fact-icon" aria-hidden="true">
      {icon}
    </OpsText>
    <div className="ops-user-profile-card__fact-copy">
      <OpsText kind="overline" component="dt">{label}</OpsText>
      <OpsText kind="body" component="dd">{children}</OpsText>
    </div>
  </div>
);

const getRoleTone = (role: string): string => {
  const normalized = role.toUpperCase().replace(/[^A-Z0-9]+/gu, "");
  if (normalized === "SUPERADMIN" || normalized === "ADMIN") return "purple";
  if (normalized === "MANAGER") return "green";
  if (normalized === "CUSTOM") return "amber";
  return "slate";
};

const formatDateOfBirth = (value: Date | string, invalidDateText: string): string => {
  const date = value instanceof Date
    ? value
    : /^\d{4}-\d{2}-\d{2}$/u.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value);
  if (Number.isNaN(date.getTime())) return invalidDateText;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const clean = (value: string | null | undefined): string => value?.trim() ?? "";

const renderCustomFieldData = (field: UserProfileCardCustomField): ReactNode => {
  if (typeof field.data !== "string") return field.data;
  const value = field.data.trim();
  if (!value) return null;

  if (field.type === "email") {
    return <AppLink href={`mailto:${value}`} className="ops-user-profile-card__link">{value}</AppLink>;
  }

  if (field.type === "link" && field.href) {
    return <AppLink href={field.href} className="ops-user-profile-card__link">{value}</AppLink>;
  }

  if (field.type === "phone") {
    const phone = formatOpsPhoneDisplay(value, field.defaultCountry);
    return (
      <AppLink href={`tel:${value}`} className="ops-user-profile-card__link">
        {phone.flag && (
          <OpsText kind="inherit" component="span"
            className="ops-user-profile-card__phone-flag"
            role="img"
            aria-hidden="true"
          >
            {phone.flag}
          </OpsText>
        )}
        <OpsText kind="inherit" component="span" className="ops-user-profile-card__phone-number">{phone.display}</OpsText>
      </AppLink>
    );
  }

  return field.data;
};

/** Unified profile card with optional contact facts, custom facts, and saved addresses. */
export function UserProfileCard({
  firstName,
  lastName,
  email,
  phone,
  role,
  dateOfBirth,
  profilePicture,
  addresses,
  title,
  subtitle,
  labels: providedLabels,
  customFields,
  fieldLayout,
  columns,
  className,
  style,
  testId = "user-profile-card",
  ...rootProps
}: UserProfileCardProps) {
  const labels: UserProfileCardLabels = {
    ...DEFAULT_USER_PROFILE_CARD_LABELS,
    ...providedLabels,
    address: {
      ...DEFAULT_USER_PROFILE_CARD_LABELS.address,
      ...providedLabels?.address,
    },
  };
  const first = clean(firstName);
  const last = clean(lastName);
  const fullName = [first, last].filter(Boolean).join(" ");
  const emailValue = clean(email);
  const phoneValue = clean(phone);
  const roleValue = clean(role);
  const phoneDisplay = phoneValue ? formatOpsPhoneDisplay(phoneValue) : undefined;
  const classes = ["ops-user-profile-card", className].filter(Boolean).join(" ");
  const profileFacts: ProfileFactItem[] = [];

  if (first) profileFacts.push({ id: "firstName", icon: <Icon name="user" size={17} />, label: labels.firstName, data: first, placement: fieldLayout?.firstName });
  if (last) profileFacts.push({ id: "lastName", icon: <Icon name="user" size={17} />, label: labels.lastName, data: last, placement: fieldLayout?.lastName });
  if (emailValue) {
    profileFacts.push({
      id: "email",
      icon: <Icon name="mail" size={17} />,
      label: labels.email,
      data: <AppLink href={`mailto:${emailValue}`} className="ops-user-profile-card__link">{emailValue}</AppLink>,
      placement: fieldLayout?.email,
    });
  }
  if (phoneValue && phoneDisplay) {
    profileFacts.push({
      id: "phone",
      icon: <Icon name="phone" size={17} />,
      label: labels.phone,
      data: (
        <AppLink href={`tel:${phoneValue}`} className="ops-user-profile-card__link">
          {phoneDisplay.flag && (
            <OpsText kind="inherit" component="span"
              className="ops-user-profile-card__phone-flag"
              aria-hidden="true"
            >
              {phoneDisplay.flag}
            </OpsText>
          )}
          <OpsText kind="inherit" component="span" className="ops-user-profile-card__phone-number">{phoneDisplay.display}</OpsText>
        </AppLink>
      ),
      placement: fieldLayout?.phone,
    });
  }
  if (dateOfBirth) {
    profileFacts.push({ id: "dateOfBirth", icon: <Icon name="calendar" size={17} />, label: labels.dateOfBirth, data: formatDateOfBirth(dateOfBirth, labels.invalidDate), placement: fieldLayout?.dateOfBirth });
  }
  if (roleValue) {
    profileFacts.push({
      id: "role",
      icon: <Icon name="shield-check" size={17} />,
      label: labels.role,
      data: (
        <OpsText kind="inherit" component="span" className={`ops-user-profile-card__role ops-user-profile-card__role--${getRoleTone(roleValue)}`}>
          <Icon name="shield-check" size={14} />
          {roleValue}
        </OpsText>
      ),
      placement: fieldLayout?.role,
    });
  }

  customFields?.forEach((field, index) => {
    const data = renderCustomFieldData(field);
    if (!field.title.trim() || data == null || data === "") return;
    profileFacts.push({
      id: field.id ?? `custom-${index}`,
      icon: field.icon ?? <Icon name="spark" size={17} />,
      label: field.title,
      data,
      placement: field,
    });
  });

  const profileColumns = Number.isFinite(columns) && columns ? Math.max(1, Math.floor(columns)) : undefined;
  const factsStyle = profileColumns
    ? ({
        "--ops-user-profile-columns": profileColumns,
        gridTemplateColumns: `repeat(${profileColumns}, minmax(0, 1fr))`,
      } as CSSProperties)
    : undefined;

  return (
    <article
      {...rootProps}
      className={classes}
      style={style}
      data-testid={testId}
      data-test-id={testId}
      aria-label={fullName ? `${fullName} ${labels.profileAriaSuffix}` : title}
    >
      <header className="ops-user-profile-card__header" data-testid={`${testId}-header`}>
        <span className="ops-user-profile-card__avatar" aria-hidden="true">
          {profilePicture ? (
            <img src={profilePicture} alt="" />
          ) : (
            fullName ? getInitials(fullName) : null
          )}
        </span>
        <div className="ops-user-profile-card__heading">
          {title && <OpsText kind="inherit" component="span" className="ops-user-profile-card__eyebrow">{title}</OpsText>}
          {fullName && <OpsText kind="title" component="h2">{fullName}</OpsText>}
          {subtitle && <OpsText kind="body" component="p">{subtitle}</OpsText>}
        </div>
      </header>

      {profileFacts.length > 0 && (
        <dl className="ops-user-profile-card__facts" style={factsStyle}>
          {profileFacts.map((fact) => (
            <ProfileFact key={fact.id} icon={fact.icon} label={fact.label} placement={fact.placement}>
              {fact.data}
            </ProfileFact>
          ))}
        </dl>
      )}

      {addresses !== undefined && (
        <section className="ops-user-profile-card__addresses" aria-label={labels.addressesSection}>
          <div className="ops-user-profile-card__addresses-grid">
            {addresses.length === 0 ? (
              <OpsText kind="secondary" component="span">{labels.noAddresses}</OpsText>
            ) : addresses.map((address, index) => (
              <GridShippingAddressCell
                key={String(address.id ?? `${address.type ?? "address"}-${index}`)}
                data={address}
                addressLabel={address.nickname || address.type || labels.addressTitleTemplate.replaceAll("{index}", String(index + 1))}
                labels={labels.address}
                card
                testId={`user-profile-address-${String(address.id ?? index)}`}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
