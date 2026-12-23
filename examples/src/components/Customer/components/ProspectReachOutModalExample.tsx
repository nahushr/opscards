import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Add, EmailOutlined, PhoneIphoneOutlined } from "@mui/icons-material";
import { Button, Checkbox, FormControlLabel, Stack, Typography } from "@mui/material";
import type { GridValidRowModel } from "@mui/x-data-grid";
import { PhoneInput, TextFieldInput } from "@simplishelf/polyform";
import {
  DEFAULT_IMAGE_GALLERY_LABELS,
  OpsModalWithTabs,
  ProspectReachOutEmail,
  ProspectReachOutSms,
  SearchInput,
  toast,
  type OpsModalWithTabsLabels,
  type OpsModalWithTabsTab,
} from "@simplishelf/opscards";
import {
  CONTACTED_PROSPECTS_UPDATED_EVENT,
  mockContactedProspectService,
  type ContactedProspectSendRecord,
} from "../../../mockservices";
import { prospectEmailService, prospectSmsService } from "../../../integrations";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

type Channel = "email" | "phone";

interface ProspectReachOutModalExampleProps {
  open: boolean;
  prospects: readonly GridValidRowModel[];
  onClose: () => void;
  onSent?: () => void;
}

function collectStrings(value: unknown): string[] {
  if (value == null) return [];
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
      try {
        return collectStrings(JSON.parse(trimmed) as unknown);
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(collectStrings);
  return [];
}

function prospectId(row: GridValidRowModel): string {
  return String(row.id ?? row.prospectId ?? row.placeId ?? row.title ?? "prospect");
}

function contactsFor(row: GridValidRowModel, channel: Channel): string[] {
  const values = channel === "email"
    ? [...collectStrings(row.emails), ...collectStrings(row.email)]
    : [...collectStrings(row.phones), ...collectStrings(row.phone)];
  const matching = channel === "email"
    ? values.filter((value) => /[^\s@]+@[^\s@]+\.[^\s@]+/u.test(value))
    : values.flatMap((value) => value.match(/\+?\d[\d\s().-]{5,}\d/g) ?? [])
      .map((value) => value.trim())
      .filter((value) => value.replace(/\D/g, "").length >= 7);
  return [...new Set(matching)];
}

function isValidContact(value: string, channel: Channel): boolean {
  return channel === "email"
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value.trim())
    : value.replace(/\D/g, "").length >= 7;
}

function getSelection(selection: Record<string, string[]>, rowKey: string): string[] {
  return selection[rowKey] ?? [];
}

const AddRecipientRow = memo(function AddRecipientRow({
  channel,
  label,
  onAdd,
}: Readonly<{
  channel: Channel;
  label: string;
  onAdd: (value: string) => boolean;
}>): JSX.Element {
  const [draft, setDraft] = useState("");
  const handleAdd = () => {
    if (onAdd(draft)) setDraft("");
  };
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "flex-end" }}>
      <div style={{ flex: 1, width: "100%" }}>
        {channel === "phone" ? (
          <PhoneInput
            size="small"
            fullWidth
            defaultCountry="US"
            label={`Add ${label}`}
            value={draft}
            onChange={(eventOrValue) => {
              const next = typeof eventOrValue === "string"
                ? eventOrValue
                : eventOrValue?.target?.value ?? "";
              setDraft(next);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAdd();
              }
            }}
          />
        ) : (
          <TextFieldInput
            size="small"
            fullWidth
            type="email"
            label={`Add ${label}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAdd();
              }
            }}
          />
        )}
      </div>
      <Button
        variant="outlined"
        color="success"
        startIcon={<Add />}
        onClick={handleAdd}
        sx={{
          flex: "0 0 auto",
          height: channel === "phone" ? 40 : 44,
          mb: channel === "phone" ? 0 : "2px",
          fontWeight: 700,
          textTransform: "none",
          borderRadius: 2,
          whiteSpace: "nowrap",
        }}
      >
        Add
      </Button>
    </Stack>
  );
});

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

export default function ProspectReachOutModalExample({
  open,
  prospects,
  onClose,
  onSent,
}: ProspectReachOutModalExampleProps): JSX.Element {
  const [activeTab, setActiveTab] = useState("email");
  const [emailSelection, setEmailSelection] = useState<Record<string, string[]>>({});
  const [phoneSelection, setPhoneSelection] = useState<Record<string, string[]>>({});
  const [customEmails, setCustomEmails] = useState<Record<string, string[]>>({});
  const [customPhones, setCustomPhones] = useState<Record<string, string[]>>({});
  const [recipientSearch, setRecipientSearch] = useState("");

  useEffect(() => {
    if (!open) return;
    setActiveTab("email");
    setEmailSelection(Object.fromEntries(prospects.map((row) => [prospectId(row), contactsFor(row, "email").slice(0, 1)])));
    setPhoneSelection(Object.fromEntries(prospects.map((row) => [prospectId(row), contactsFor(row, "phone").slice(0, 1)])));
    setCustomEmails({});
    setCustomPhones({});
    setRecipientSearch("");
  }, [open, prospects]);

  const emailRecipients = useMemo(() => {
    const seen = new Set<string>();
    const unique: Array<{ prospectId: string; businessName: string; email: string }> = [];
    for (const row of prospects) {
      const key = prospectId(row);
      for (const email of getSelection(emailSelection, key)) {
        const normalized = email.trim().toLowerCase();
        if (!normalized || seen.has(normalized)) continue;
        seen.add(normalized);
        unique.push({
          prospectId: String(row.prospectId ?? row.id ?? key),
          businessName: String(row.title ?? "Unknown business"),
          email: email.trim(),
        });
      }
    }
    return unique;
  }, [emailSelection, prospects]);

  const phoneRecipients = useMemo(() => {
    const seen = new Set<string>();
    const unique: Array<{ prospectId: string; businessName: string; phone: string }> = [];
    for (const row of prospects) {
      const key = prospectId(row);
      for (const phone of getSelection(phoneSelection, key)) {
        const normalized = phone.replace(/\D/g, "");
        if (!normalized || seen.has(normalized)) continue;
        seen.add(normalized);
        unique.push({
          prospectId: String(row.prospectId ?? row.id ?? key),
          businessName: String(row.title ?? "Unknown business"),
          phone: phone.trim(),
        });
      }
    }
    return unique;
  }, [phoneSelection, prospects]);

  const setRecipientChecked = useCallback((channel: Channel, rowKey: string, recipient: string, checked: boolean) => {
    const update = channel === "email" ? setEmailSelection : setPhoneSelection;
    update((current) => {
      const existing = current[rowKey] ?? [];
      const next = checked
        ? [...new Set([...existing, recipient])]
        : existing.filter((value) => value !== recipient);
      return { ...current, [rowKey]: next };
    });
  }, []);

  const setAllForRow = useCallback((channel: Channel, rowKey: string, values: string[]) => {
    const update = channel === "email" ? setEmailSelection : setPhoneSelection;
    update((current) => ({ ...current, [rowKey]: values }));
  }, []);

  const addCustomRecipient = useCallback((channel: Channel, rowKey: string, rawDraft: string): boolean => {
    const draft = rawDraft.trim();
    if (!isValidContact(draft, channel)) {
      toast.warning(channel === "email" ? "Enter a valid email address." : "Enter a valid phone number.");
      return false;
    }
    const setCustom = channel === "email" ? setCustomEmails : setCustomPhones;
    setCustom((current) => ({ ...current, [rowKey]: [...new Set([...(current[rowKey] ?? []), draft])] }));
    setRecipientChecked(channel, rowKey, draft, true);
    return true;
  }, [setRecipientChecked]);

  const recipientPicker = (channel: Channel) => {
    const selection = channel === "email" ? emailSelection : phoneSelection;
    const custom = channel === "email" ? customEmails : customPhones;
    const label = channel === "email" ? "email address" : "phone number";
    const icon = channel === "email" ? <EmailOutlined sx={{ fontSize: 15, color: "#087d70" }} /> : <PhoneIphoneOutlined sx={{ fontSize: 15, color: "#087d70" }} />;
    const q = recipientSearch.trim().toLocaleLowerCase();

    return (
      <Stack spacing={1.5} sx={{ mb: 2.5 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <Typography variant="subtitle1" fontWeight={700} color="#173e2c">
            Choose {channel === "email" ? "email" : "phone"} recipients
          </Typography>
          <div style={{ width: "min(100%, 280px)" }}>
            <SearchInput
              value={recipientSearch}
              onChange={setRecipientSearch}
              onClear={() => setRecipientSearch("")}
              placeholder={`Filter ${label}s...`}
              inputAriaLabel={`Filter ${label}s`}
              minCharacters={0}
            />
          </div>
        </div>
        {prospects.map((row) => {
          const rowKey = prospectId(row);
          const allContacts = [...new Set([...contactsFor(row, channel), ...(custom[rowKey] ?? [])])];
          const filteredContacts = q ? allContacts.filter((c) => c.toLocaleLowerCase().includes(q)) : allContacts;
          const selected = getSelection(selection, rowKey);
          return (
            <section
              key={`${channel}-${rowKey}`}
              style={{ border: "1px solid #dce9df", borderRadius: 12, padding: "14px 16px", background: "#f7fbf8", display: "flex", flexDirection: "column", gap: 10 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <Typography variant="subtitle2" fontWeight={700} color="#173e2c">
                  {String(row.title ?? "Unknown business")} · {selected.length} / {allContacts.length} selected
                </Typography>
                <div style={{ display: "flex", gap: 6 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    color="success"
                    onClick={() => setAllForRow(channel, rowKey, allContacts)}
                    sx={{ textTransform: "none", fontWeight: 600, py: 0.25, px: 1.25, fontSize: 12 }}
                  >
                    Select all
                  </Button>
                  <Button
                    size="small"
                    variant="text"
                    color="inherit"
                    onClick={() => setAllForRow(channel, rowKey, [])}
                    sx={{ textTransform: "none", fontWeight: 600, py: 0.25, px: 1.25, fontSize: 12, color: "#647b6c" }}
                  >
                    Clear
                  </Button>
                </div>
              </div>

              {filteredContacts.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {allContacts.length === 0 ? `No ${label} was returned. Add one below.` : `No ${label} matches "${recipientSearch}".`}
                </Typography>
              ) : (
                <div
                  style={{
                    maxHeight: 170,
                    overflowY: "auto",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                    gap: "2px 12px",
                    padding: "6px 8px",
                    background: "#fff",
                    borderRadius: 10,
                    border: "1px solid #e2ece5",
                  }}
                >
                  {filteredContacts.map((contact) => (
                    <FormControlLabel
                      key={contact}
                      control={(
                        <Checkbox
                          size="small"
                          checked={selected.includes(contact)}
                          onChange={(event) => setRecipientChecked(channel, rowKey, contact, event.target.checked)}
                          inputProps={{ "aria-label": `Select ${contact}` }}
                          sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#087d70" } }}
                        />
                      )}
                      label={<span style={{ display: "inline-flex", alignItems: "center", gap: 5, overflowWrap: "anywhere" }}>{icon}{contact}</span>}
                      sx={{ mr: 0, minWidth: 0, "& .MuiFormControlLabel-label": { fontSize: 12.5, overflowWrap: "anywhere" } }}
                    />
                  ))}
                </div>
              )}

              <AddRecipientRow
                channel={channel}
                label={label}
                onAdd={(value) => addCustomRecipient(channel, rowKey, value)}
              />
            </section>
          );
        })}
      </Stack>
    );
  };

  const recordSentContacts = (
    sentRecipients: Array<{ prospectId: string; businessName: string; email?: string; phone?: string }>,
    channel: "EMAIL" | "SMS",
    content: string,
    subject?: string,
  ) => {
    const rowsByProspectId = new Map(prospects.map((row) => [String(row.prospectId ?? row.id ?? prospectId(row)), row]));
    const records: ContactedProspectSendRecord[] = sentRecipients.flatMap((recipient) => {
      const row = rowsByProspectId.get(String(recipient.prospectId));
      const value = channel === "EMAIL" ? recipient.email : recipient.phone;
      return row && value ? [{ prospect: row, channel, recipient: value, content, ...(subject ? { subject } : {}) }] : [];
    });
    const count = mockContactedProspectService.recordContacts(records);
    window.dispatchEvent(new Event(CONTACTED_PROSPECTS_UPDATED_EVENT));
    logToShowcaseConsole(`[ProspectReachOut] recorded ${count} ${channel} contact(s)`);
    return count;
  };

  const handleEmailSend = async (values: { subject: string; htmlContent: string }) => {
    if (emailRecipients.length === 0) throw new Error("Select at least one email recipient.");
    const result = await prospectEmailService.send({ recipients: emailRecipients, ...values });
    recordSentContacts(result.sentRecipients, "EMAIL", values.htmlContent, values.subject);
    toast.success(`Email sent to ${result.sentCount} recipient${result.sentCount === 1 ? "" : "s"}.`);
    onSent?.();
    onClose();
  };

  const handleSmsSend = async (values: { message: string }) => {
    if (phoneRecipients.length === 0) throw new Error("Select at least one phone recipient.");
    const result = await prospectSmsService.send({ recipients: phoneRecipients, message: values.message });
    recordSentContacts(result.sentRecipients, "SMS", values.message);
    if (result.errors?.length) toast.warning(`Sent ${result.sentCount} SMS message(s). ${result.errors.length} recipient(s) failed.`);
    else toast.success(`SMS sent to ${result.sentCount} recipient${result.sentCount === 1 ? "" : "s"}.`);
    onSent?.();
    onClose();
  };

  const tabs: OpsModalWithTabsTab[] = [
    {
      id: "email",
      label: renderTabLabel("Email", <EmailOutlined fontSize="small" />, emailRecipients.length),
      content: (
        <div style={{ padding: "20px 24px 64px", overflowY: "auto", maxHeight: "calc(90vh - 165px)", boxSizing: "border-box" }}>
          {recipientPicker("email")}
          <ProspectReachOutEmail
            onSend={handleEmailSend}
            defaultSubject="Partnership opportunity"
            defaultHtmlContent="<p>Hello,</p><p>I’m reaching out to explore a potential partnership with your team.</p><p>Best,<br />Nike Partnerships</p>"
            disabled={emailRecipients.length === 0}
          />
        </div>
      ),
    },
    {
      id: "phone",
      label: renderTabLabel("Phone / SMS", <PhoneIphoneOutlined fontSize="small" />, phoneRecipients.length),
      content: (
        <div style={{ padding: "20px 24px 64px", overflowY: "auto", maxHeight: "calc(90vh - 165px)", boxSizing: "border-box" }}>
          {recipientPicker("phone")}
          <ProspectReachOutSms
            onSend={handleSmsSend}
            defaultMessage="Hi! Reaching out to explore a potential partnership with your team. Reply anytime if you'd like to connect."
            disabled={phoneRecipients.length === 0}
          />
        </div>
      ),
    },
  ];

  const modalLabels: OpsModalWithTabsLabels = {
    ...DEFAULT_IMAGE_GALLERY_LABELS,
    modalTabsAriaLabel: "Prospect outreach channel",
    closeModalLabel: "Close prospect outreach",
  };

  return (
    <OpsModalWithTabs
      open={open}
      onClose={onClose}
      labels={modalLabels}
      title="Reach out to prospects"
      subtitle={`Contact ${prospects.length} selected prospect${prospects.length === 1 ? "" : "s"} by email or SMS.`}
      closeButtonLabel="Close"
      maxWidth={false}
      fullWidth
      tabs={tabs}
      activeTabId={activeTab}
      onTabChange={(tabId) => {
        setRecipientSearch("");
        setActiveTab(String(tabId));
      }}
      dataTestId="prospect-reach-out-modal"
    />
  );
}
