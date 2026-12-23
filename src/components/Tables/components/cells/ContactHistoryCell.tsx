import { useState } from "react";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { OpsPressable, SearchInput } from "../../../Primitives/inputs";
import { OpsModalWithTabs, type OpsModalWithTabsLabels, type OpsModalWithTabsTab } from "../../../Dialog/OpsModalWithTabs";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../../defaultGridLabels";
import { SentEmailCard } from "../../../Customer/SentEmailCard";
import { SentSmsCard } from "../../../Customer/SentSmsCard";
import gridStyles from "../../../../styles/grid.module.scss";
import miscStyles from "../../../../styles/miscellaneous.module.scss";
import purchaseOrderResourceStyles from "../../styles/predefined-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

export interface ContactHistoryItem {
  prospectContactId?: number | string;
  channel: string;
  recipient?: string | null;
  countryCode?: string | null;
  subject?: string | null;
  content?: string | null;
  sentAt?: string | Date | null;
  status?: string | null;
}

export interface ContactHistoryCellProps {
  history?: ContactHistoryItem[];
  prospectTitle?: string | null;
  prospectId: number | string;
  formatDate?: (date: string | Date) => string;
}

const renderTabLabel = (title: string, icon: JSX.Element, count: number): JSX.Element => (
  <span className="product-details-gallery__variant-label">
    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
      {icon}
    </span>
    <span className="product-details-gallery__variant-text">
      <span className="product-details-gallery__variant-size">{title}</span>
    </span>
    <span className="ops-modal__tab-count">{count}</span>
  </span>
);

/**
 * Displays outreach channel chips (Email / Phone) in the grid and opens
 * the exact sent message history inside OpsModalWithTabs using SentEmailCard and SentSmsCard.
 */
export function ContactHistoryCell({
  history,
  prospectTitle,
  prospectId,
  formatDate,
}: Readonly<ContactHistoryCellProps>): JSX.Element {
  const labels = useSuperDataGridLabels().cells;
  const copy = labels.contactHistory;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState<"EMAIL" | "SMS">("EMAIL");
  const [searchTerm, setSearchTerm] = useState("");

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

  const filterList = (list: ContactHistoryItem[]) => {
    const q = searchTerm.trim().toLocaleLowerCase();
    if (!q) return list;
    return list.filter((contact) =>
      [contact.recipient, contact.subject, contact.content]
        .some((value) => value?.toLocaleLowerCase().includes(q)),
    );
  };

  const renderChannelTabContent = (channel: "EMAIL" | "SMS", list: ContactHistoryItem[]) => {
    const filtered = filterList(list);
    const isSms = channel === "SMS";

    return (
      <section className={miscStyles.resourceList} key={`${prospectId}-${channel}`}>
        <div className={miscStyles.resourceListToolbar} role="search">
          <SearchInput
            value={searchTerm}
            onChange={(value) => setSearchTerm(value)}
            onClear={() => setSearchTerm("")}
            placeholder={copy.searchMessagesPlaceholder}
            inputAriaLabel={copy.searchMessages}
            minCharacters={0}
            testId={`prospect-contact-history-${prospectId}-search-${channel.toLowerCase()}`}
            className={miscStyles.resourceListSearch}
          />
          <span className={miscStyles.resourceListCount} aria-live="polite">
            {filtered.length} of {list.length}
          </span>
        </div>

        {list.length === 0 ? (
          <p className={miscStyles.resourceListEmpty}>
            {isSms ? copy.phoneContactedNoAria : copy.emailContactedNoAria}
          </p>
        ) : filtered.length === 0 ? (
          <p className={miscStyles.resourceListEmpty} role="status">
            {copy.noMessagesMatch}
          </p>
        ) : (
          <div
            className={miscStyles.resourceListItems}
            style={{ gridTemplateColumns: "1fr", gap: 14 }}
          >
            {filtered.map((contact, index) =>
              isSms ? (
                <SentSmsCard
                  key={`${contact.prospectContactId ?? index}-${index}`}
                  data={{
                    id: contact.prospectContactId,
                    recipient: contact.recipient,
                    countryCode: contact.countryCode,
                    content: contact.content,
                    sentAt: contact.sentAt,
                    status: contact.status,
                  }}
                  formatDate={formatDate}
                  testId={`prospect-contact-history-${prospectId}-sms-${index}`}
                />
              ) : (
                <SentEmailCard
                  key={`${contact.prospectContactId ?? index}-${index}`}
                  data={{
                    id: contact.prospectContactId,
                    recipient: contact.recipient,
                    subject: contact.subject,
                    content: contact.content,
                    sentAt: contact.sentAt,
                    status: contact.status,
                  }}
                  formatDate={formatDate}
                  testId={`prospect-contact-history-${prospectId}-email-${index}`}
                />
              ),
            )}
          </div>
        )}
      </section>
    );
  };

  const tabs: OpsModalWithTabsTab[] = [
    {
      id: "EMAIL",
      label: renderTabLabel("Email", <EmailOutlinedIcon fontSize="small" />, emailContacts.length),
      content: renderChannelTabContent("EMAIL", emailContacts),
    },
    {
      id: "SMS",
      label: renderTabLabel("SMS", <ChatBubbleOutlineIcon fontSize="small" />, phoneContacts.length),
      content: renderChannelTabContent("SMS", phoneContacts),
    },
  ];

  const modalLabels: OpsModalWithTabsLabels = {
    ...DEFAULT_IMAGE_GALLERY_LABELS,
    modalTabsAriaLabel: copy.viewContactHistory,
    closeModalLabel: "Close",
  };

  return (
    <div className={purchaseOrderResourceStyles.purchaseOrderResources} aria-label={copy.viewContactHistory}>
      <div className={purchaseOrderResourceStyles.purchaseOrderResourceRow}>
        <OpsPressable
          type="button"
          className={`${purchaseOrderResourceStyles.purchaseOrderResourcePill} ${purchaseOrderResourceStyles.poResourceProducts}`}
          disabled={!hasEmail}
          aria-label={hasEmail ? `${copy.emailSent} (${emailContacts.length})` : copy.emailContactedNoAria}
          title={hasEmail ? `${copy.emailSent} (${emailContacts.length})` : copy.emailContactedNoAria}
          data-test-id={`prospect-contact-email-${prospectId}`}
          onClick={(e) => {
            e.stopPropagation();
            setSearchTerm("");
            setSelectedChannel("EMAIL");
            setDialogOpen(true);
          }}
        >
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceIcon} aria-hidden="true">
            <EmailOutlinedIcon />
          </span>
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceLabel}>Email</span>
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceCount}>{emailContacts.length}</span>
        </OpsPressable>

        <OpsPressable
          type="button"
          className={`${purchaseOrderResourceStyles.purchaseOrderResourcePill} ${purchaseOrderResourceStyles.poResourceShipments}`}
          disabled={!hasPhone}
          aria-label={hasPhone ? `${copy.smsSent} (${phoneContacts.length})` : copy.phoneContactedNoAria}
          title={hasPhone ? `${copy.smsSent} (${phoneContacts.length})` : copy.phoneContactedNoAria}
          data-test-id={`prospect-contact-phone-${prospectId}`}
          onClick={(e) => {
            e.stopPropagation();
            setSearchTerm("");
            setSelectedChannel("SMS");
            setDialogOpen(true);
          }}
        >
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceIcon} aria-hidden="true">
            <ChatBubbleOutlineIcon />
          </span>
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceLabel}>Phone</span>
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceCount}>{phoneContacts.length}</span>
        </OpsPressable>
      </div>

      {dialogOpen && (
        <OpsModalWithTabs
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          labels={modalLabels}
          title={selectedChannel === "EMAIL" ? copy.emailHistoryTitle : copy.phoneHistoryTitle}
          subtitle={prospectTitle || copy.prospectFallback}
          closeButtonLabel={copy.closeDialog}
          maxWidth={false}
          fullWidth
          tabs={tabs}
          activeTabId={selectedChannel}
          onTabChange={(tabId) => {
            setSearchTerm("");
            setSelectedChannel(tabId as "EMAIL" | "SMS");
          }}
          surfaceClassName={`${gridStyles.purchaseOrderResourcesModalSurface} pickup-location-inventory-modal-surface`}
          className={`pickup-location-inventory-modal-content ${gridStyles.purchaseOrderResourcesModalContent}`}
          dataTestId={`prospect-contact-history-${prospectId}-dialog`}
        />
      )}
    </div>
  );
}

export default ContactHistoryCell;
