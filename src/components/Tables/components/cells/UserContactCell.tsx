import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import Avatar from "@mui/material/Avatar";
import type { ReactNode } from "react";
import EmailCell from "./EmailCell";
import PhoneCell from "./PhoneCell";
import styles from "../../styles/common-cells.module.css";

export interface UserContactCellProps {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | number | null;
  avatarUrl?: string | null;
  label?: string;
  labelTone?: "default" | "primary" | "secondary";
  showName?: boolean;
  showNameIcon?: boolean;
  showAvatar?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showEmptyFields?: boolean;
  emptyText: string;
  wrap?: boolean;
  testId?: string;
  className?: string;
  nameClassName?: string;
  icon?: ReactNode;
}

function getName({ name, firstName, lastName }: Pick<UserContactCellProps, "name" | "firstName" | "lastName">): string {
  const combined = [firstName, lastName]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" ")
    .trim();
  if (combined) return combined;
  return name && !name.includes("@") ? name.trim() : "";
}

export function UserContactCell({
  name,
  firstName,
  lastName,
  email,
  phone,
  avatarUrl,
  label,
  labelTone = "default",
  showName = true,
  showNameIcon = true,
  showAvatar = true,
  showEmail = true,
  showPhone = true,
  showEmptyFields = false,
  emptyText,
  wrap = true,
  testId = "user-contact-cell",
  className,
  nameClassName,
  icon,
}: UserContactCellProps) {
  const displayName = getName({ name, firstName, lastName });
  const hasEmail = Boolean(email?.trim());
  const hasPhone = phone != null && String(phone).trim() !== "";
  const resolvedLabelTone = labelTone === "primary"
    ? styles.contactLabelPrimary
    : labelTone === "secondary"
      ? styles.contactLabelSecondary
      : styles.contactLabel;

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className={`${styles.peopleDetails} ${className ?? ""}`.trim()} data-test-id={testId}>
      {label && <span className={`${styles.contactLabel} ${resolvedLabelTone}`}>{label}</span>}
      {showName && (displayName || showEmptyFields) && (
        <div className={styles.personRow}>
          {showAvatar ? (
            <Avatar
              src={avatarUrl || undefined}
              alt={displayName || emptyText}
              sx={{
                width: 22,
                height: 22,
                fontSize: "0.68rem",
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {initials || <PersonOutlineIcon className={styles.personIcon} aria-hidden="true" />}
            </Avatar>
          ) : showNameIcon ? (
            icon ?? <PersonOutlineIcon className={styles.personIcon} aria-hidden="true" />
          ) : null}
          <span className={`${styles.personName} ${nameClassName ?? ""}`.trim()} title={displayName || emptyText}>
            {displayName || emptyText}
          </span>
        </div>
      )}
      {showEmail && (hasEmail || showEmptyFields) && (
        hasEmail
          ? <EmailCell value={email} wrap={wrap} />
          : <span className={styles.emptyContactValue}>{emptyText}</span>
      )}
      {showPhone && (hasPhone || showEmptyFields) && (
        hasPhone
          ? <PhoneCell value={phone} wrap={wrap} />
          : <span className={styles.emptyContactValue}>{emptyText}</span>
      )}
    </div>
  );
}

export default UserContactCell;
