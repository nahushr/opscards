import { useState } from "react";
import DOMPurify from "dompurify";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import {
  AppBox,
  AppPaper,
  AppStack,
  GridChip,
  OpsModal,
  OpsText,
} from "../../internal";
import styles from "../../styles/resource-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

export interface ContactHistoryItem {
  prospectContactId?: number | string;
  channel: string;
  recipient?: string | null;
  subject?: string | null;
  content?: string | null;
  sentAt?: string | Date | null;
}

export interface ContactHistoryCellProps {
  history?: ContactHistoryItem[];
  prospectTitle?: string | null;
  prospectId: number | string;
  formatDate?: (date: string | Date) => string;
}

function defaultFormatDate(date: string | Date): string {
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleString(undefined, {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(date);
  }
}

/**
 * Displays outreach channel chips (Email / Phone) in the grid and opens
 * the exact sent message history in an interactive dialog.
 */
export function ContactHistoryCell({
  history,
  prospectTitle,
  prospectId,
  formatDate = defaultFormatDate,
}: Readonly<ContactHistoryCellProps>): JSX.Element {
  const labels = useSuperDataGridLabels().cells;
  const copy = labels.contactHistory;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<"EMAIL" | "SMS">(
    "EMAIL",
  );
  const contacts = history ?? [];
  const isEmailContact = (contact: ContactHistoryItem) =>
    contact.channel.toUpperCase().includes("EMAIL");
  const isPhoneContact = (contact: ContactHistoryItem) => {
    const channel = contact.channel.toUpperCase();
    return channel.includes("SMS") || channel.includes("PHONE");
  };
  const emailContacts = contacts.filter(isEmailContact);
  const phoneContacts = contacts.filter(isPhoneContact);
  const hasEmail = emailContacts.length > 0;
  const hasPhone = phoneContacts.length > 0;
  const visibleContacts =
    selectedChannel === "EMAIL" ? emailContacts : phoneContacts;

  const renderContact = (
    contact: ContactHistoryItem,
    index: number,
  ) => {
    const isSms = isPhoneContact(contact);
    const sentAt = contact.sentAt ? formatDate(contact.sentAt) : labels.emptyValue;

    return (
      <AppPaper
        key={`${contact.prospectContactId ?? index}-${index}`}
        variant="outlined"
        className={styles.contactCard}
      >
        <AppStack spacing={1}>
          <AppBox className={styles.cellRowBetween}>
            <AppStack direction="row" spacing={1} alignItems="center">
              {isSms ? (
                <ChatBubbleOutlineIcon fontSize="small" color="info" />
              ) : (
                <EmailOutlinedIcon fontSize="small" color="success" />
              )}
              <OpsText kind="subtitle" component="span" sx={{ fontWeight: 700 }}>
                {isSms ? copy.smsSent : copy.emailSent}
              </OpsText>
              <GridChip
                size="small"
                variant="outlined"
                tone={isSms ? "info" : "success"}
                label={contact.recipient || copy.recipientUnavailable}
              />
            </AppStack>
            <OpsText kind="caption" component="span">
              {sentAt}
            </OpsText>
          </AppBox>

          {!isSms && contact.subject && (
            <AppBox>
              <OpsText kind="caption" component="span" sx={{ display: "block" }}>
                {copy.subject}
              </OpsText>
              <OpsText kind="body" component="span" sx={{ fontWeight: 600 }} className={styles.cellTextWrap}>
                {contact.subject}
              </OpsText>
            </AppBox>
          )}

          <AppBox
            className={
              isSms ? styles.contactContentSms : styles.contactContentEmail
            }
          >
            {isSms ? (
              <OpsText kind="body" component="span" className={styles.cellTextWrap}>
                {contact.content || labels.emptyValue}
              </OpsText>
            ) : (
              <AppBox
                className={styles.cellTextWrap}
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(contact.content || labels.emptyValue),
                }}
              />
            )}
          </AppBox>
        </AppStack>
      </AppPaper>
    );
  };

  return (
    <AppStack className={styles.contactedContainer} direction="row" spacing={0.5}>
      <GridChip
        size="small"
        label={copy.channelStatusTemplate.replace("{channel}", copy.emailChannel).replace("{answer}", hasEmail ? copy.yes : copy.no)}
        tone={hasEmail ? "success" : "neutral"}
        variant={hasEmail ? "solid" : "outlined"}
        className={hasEmail ? styles.contactedChipActive : styles.contactedChipMuted}
        aria-label={
          hasEmail ? copy.emailContactedYesAria : copy.emailContactedNoAria
        }
        aria-haspopup={hasEmail ? "dialog" : undefined}
        aria-expanded={hasEmail ? dialogOpen && selectedChannel === "EMAIL" : undefined}
        data-test-id={`prospect-contact-history-${prospectId}-email`}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={
          hasEmail
            ? (event) => {
                event.stopPropagation();
                setSelectedChannel("EMAIL");
                setDialogOpen(true);
              }
            : undefined
        }
      />
      <GridChip
        size="small"
        label={copy.channelStatusTemplate.replace("{channel}", copy.phoneChannel).replace("{answer}", hasPhone ? copy.yes : copy.no)}
        tone={hasPhone ? "info" : "neutral"}
        variant={hasPhone ? "solid" : "outlined"}
        className={hasPhone ? styles.contactedChipActive : styles.contactedChipMuted}
        aria-label={
          hasPhone ? copy.phoneContactedYesAria : copy.phoneContactedNoAria
        }
        aria-haspopup={hasPhone ? "dialog" : undefined}
        aria-expanded={hasPhone ? dialogOpen && selectedChannel === "SMS" : undefined}
        data-test-id={`prospect-contact-history-${prospectId}-phone`}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={
          hasPhone
            ? (event) => {
                event.stopPropagation();
                setSelectedChannel("SMS");
                setDialogOpen(true);
              }
            : undefined
        }
      />

      <OpsModal
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onClick={(event) => event.stopPropagation()}
        maxWidth="md"
        fullWidth
        title={selectedChannel === "EMAIL" ? copy.emailHistoryTitle : copy.phoneHistoryTitle}
        subtitle={prospectTitle || copy.prospectFallback}
        closeButtonLabel={copy.closeDialog}
        closeButtonTestId={`prospect-contact-history-${prospectId}-close`}
        classNames={{ content: styles.contactDialogContent }}
      >
        <AppStack className={styles.contactDialogStack}>
            <OpsText kind="body" component="span">
              {copy.sentMessageDescription}
            </OpsText>
            {visibleContacts.map((contact, index) =>
              renderContact(contact, index),
            )}
        </AppStack>
      </OpsModal>
    </AppStack>
  );
}

export default ContactHistoryCell;
