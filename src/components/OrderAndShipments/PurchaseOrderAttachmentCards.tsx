import type { JSX } from "react";
import {
  AttachmentCards,
  type AttachmentCardsProps,
  type AttachmentCardLabels,
  AttachmentCard,
  type AttachmentCardProps,
  type AttachmentItem,
} from "../Grid/AttachmentCard";

export type PurchaseOrderAttachmentCardsLabels = AttachmentCardLabels;
export type PurchaseOrderAttachmentCardsProps = AttachmentCardsProps;

/**
 * Shared purchase-order attachment cards used in both resource dialogs and detail views.
 * Reuses the generic standalone AttachmentCards component.
 */
export function PurchaseOrderAttachmentCards({
  attachments,
  labels,
  locale = "en-US",
  ...rest
}: Readonly<PurchaseOrderAttachmentCardsProps>): JSX.Element {
  return (
    <AttachmentCards
      attachments={attachments}
      labels={{
        fallbackName: labels?.fallbackName ?? "Purchase order attachment",
        ...labels,
      }}
      locale={locale}
      {...rest}
    />
  );
}

export { AttachmentCard, AttachmentCards };
export type { AttachmentCardProps, AttachmentItem };
export default PurchaseOrderAttachmentCards;
