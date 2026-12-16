import type { CSSProperties, ReactNode } from "react";
import { GridUserDetailsCell, type GridUserDetailsCellData } from "./GridUserDetailsCell";
import type { GridChipAddressLabels } from "./GridChip";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface ContactDetailsCardData extends GridUserDetailsCellData {}

export interface ContactDetailsCardLabels {
  emptyValue: string;
  address?: GridChipAddressLabels;
}

export const DEFAULT_CONTACT_DETAILS_CARD_LABELS: ContactDetailsCardLabels = {
  emptyValue: "No contact details available.",
};

export interface ContactDetailsCardProps {
  data: ContactDetailsCardData;
  labels?: Partial<ContactDetailsCardLabels>;
  /** Optional heading rendered with the green actor-card styling used by Record activity. */
  title?: ReactNode;
  showAvatar?: boolean;
  showNameIcon?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  showEmptyFields?: boolean;
  cardTone?: "default" | "green";
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

/** Standalone contact card built on the same identity cell used by view activity cards. */
export function ContactDetailsCard({
  data,
  labels: suppliedLabels,
  title,
  showAvatar = true,
  showNameIcon = true,
  showPhone = true,
  showAddress = false,
  showEmptyFields = false,
  cardTone = "default",
  className,
  style,
  testId = "contact-details-card",
}: Readonly<ContactDetailsCardProps>): JSX.Element {
  const labels = { ...DEFAULT_CONTACT_DETAILS_CARD_LABELS, ...suppliedLabels };

  if (title != null) {
    return (
      <section className={`${styles.auditTrailEntry} ${className ?? ""}`.trim()} style={style} data-testid={testId} data-test-id={testId}>
        <OpsText kind="overline" component="h4">{title}</OpsText>
        <GridUserDetailsCell
          user={data}
          addressLabels={labels.address}
          showAvatar={showAvatar}
          showNameIcon={showNameIcon}
          showPhone={showPhone}
          showAddress={showAddress}
          showEmptyFields={showEmptyFields}
          emptyText={labels.emptyValue}
          testId={`${testId}-identity`}
        />
      </section>
    );
  }

  return (
    <div className={className} style={style} data-testid={testId} data-test-id={testId}>
      <GridUserDetailsCell
        user={data}
        addressLabels={labels.address}
        showAvatar={showAvatar}
        showNameIcon={showNameIcon}
        showPhone={showPhone}
        showAddress={showAddress}
        showEmptyFields={showEmptyFields}
        cardTone={cardTone}
        emptyText={labels.emptyValue}
        card
        testId={`${testId}-identity`}
      />
    </div>
  );
}

export default ContactDetailsCard;
