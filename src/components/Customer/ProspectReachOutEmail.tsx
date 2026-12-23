import { memo, useCallback, useMemo, useState } from "react";
import { Add, EmailOutlined } from "@mui/icons-material";
import { Button, Checkbox, CircularProgress, FormControlLabel, Stack, Typography } from "@mui/material";
import { FieldType, PolyForm, TextFieldInput, type FieldConfig, type FormCardConfig, type PolyFormProps } from "@simplishelf/polyform";
import { useForm } from "react-hook-form";
import { SearchInput } from "../Primitives/inputs";
import { toast } from "../Toast";
import styles from "../../styles/customer.module.scss";

export interface ProspectReachOutEmailClient {
  id: string | number;
  name: string;
  emails: readonly string[];
  defaultSelectedEmails?: readonly string[];
}

export interface ProspectReachOutEmailRecipient {
  clientId: string | number;
  clientName: string;
  email: string;
}

export interface ProspectReachOutEmailValues {
  subject: string;
  htmlContent: string;
  selectedRecipients?: ProspectReachOutEmailRecipient[];
}

export interface ProspectReachOutEmailLabels {
  subject: string;
  subjectPlaceholder: string;
  message: string;
  messagePlaceholder: string;
  send: string;
  sending: string;
  sendFailed: string;
}

export interface ProspectReachOutEmailProps {
  /** Optional list of clients whose email checkboxes are rendered above the composer. */
  clients?: readonly ProspectReachOutEmailClient[];
  onSend: (values: ProspectReachOutEmailValues) => void | Promise<void>;
  defaultSubject?: string;
  defaultHtmlContent?: string;
  labels?: Partial<ProspectReachOutEmailLabels>;
  disabled?: boolean;
  submitLabel?: string;
  dataTestId?: string;
  className?: string;
}

const DEFAULT_LABELS: ProspectReachOutEmailLabels = {
  subject: "Subject",
  subjectPlaceholder: "A quick introduction",
  message: "Email message",
  messagePlaceholder: "Write a message to this business…",
  send: "Send email",
  sending: "Sending email…",
  sendFailed: "Email could not be sent. Check the provider connection and try again.",
};

const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value.trim());

const AddEmailRecipientRow = memo(function AddEmailRecipientRow({
  onAdd,
  disabled,
}: Readonly<{
  onAdd: (email: string) => boolean;
  disabled?: boolean;
}>): JSX.Element {
  const [draft, setDraft] = useState("");
  const handleAdd = () => {
    if (onAdd(draft)) setDraft("");
  };
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "flex-end" }}>
      <div style={{ flex: 1, width: "100%" }}>
        <TextFieldInput
          size="small"
          fullWidth
          type="email"
          label="Add email address"
          value={draft}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleAdd();
            }
          }}
        />
      </div>
      <Button
        type="button"
        variant="outlined"
        color="success"
        startIcon={<Add />}
        disabled={disabled}
        onClick={handleAdd}
        sx={{
          flex: "0 0 auto",
          height: 44,
          mb: "2px",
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

/** Standalone PolyForm email editor for prospect outreach with optional multi-client recipient checkboxes. */
export function ProspectReachOutEmail({
  clients,
  onSend,
  defaultSubject = "",
  defaultHtmlContent = "",
  labels,
  disabled = false,
  submitLabel,
  dataTestId = "prospect-reach-out-email",
  className,
}: Readonly<ProspectReachOutEmailProps>): JSX.Element {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedByClient, setSelectedByClient] = useState<Record<string, string[]>>(() => {
    if (!clients) return {};
    return Object.fromEntries(
      clients.map((client) => [
        String(client.id),
        client.defaultSelectedEmails
          ? [...client.defaultSelectedEmails]
          : client.emails.slice(0, 1),
      ]),
    );
  });
  const [customByClient, setCustomByClient] = useState<Record<string, string[]>>({});

  const selectedRecipients = useMemo<ProspectReachOutEmailRecipient[]>(() => {
    if (!clients) return [];
    const seen = new Set<string>();
    const unique: ProspectReachOutEmailRecipient[] = [];
    for (const client of clients) {
      const key = String(client.id);
      for (const email of selectedByClient[key] ?? []) {
        const normalized = email.trim().toLowerCase();
        if (!normalized || seen.has(normalized)) continue;
        seen.add(normalized);
        unique.push({
          clientId: client.id,
          clientName: client.name,
          email: email.trim(),
        });
      }
    }
    return unique;
  }, [clients, selectedByClient]);

  const toggleRecipient = useCallback((clientKey: string, email: string, checked: boolean) => {
    setSelectedByClient((current) => {
      const existing = current[clientKey] ?? [];
      const next = checked
        ? [...new Set([...existing, email])]
        : existing.filter((item) => item !== email);
      return { ...current, [clientKey]: next };
    });
  }, []);

  const setAllForClient = useCallback((clientKey: string, emails: string[]) => {
    setSelectedByClient((current) => ({ ...current, [clientKey]: emails }));
  }, []);

  const addCustomEmail = useCallback((clientKey: string, rawEmail: string): boolean => {
    const email = rawEmail.trim();
    if (!isValidEmail(email)) {
      toast.warning("Enter a valid email address.");
      return false;
    }
    setCustomByClient((current) => ({
      ...current,
      [clientKey]: [...new Set([...(current[clientKey] ?? []), email])],
    }));
    toggleRecipient(clientKey, email, true);
    return true;
  }, [toggleRecipient]);

  const { control, handleSubmit, formState: { errors }, setValue, trigger } = useForm<ProspectReachOutEmailValues>({
    defaultValues: { subject: defaultSubject, htmlContent: defaultHtmlContent },
  });

  const cards = useMemo<Array<FormCardConfig<ProspectReachOutEmailValues>>>(() => [{
    id: "prospect-reach-out-email",
    appearance: "embedded",
    sections: [{
      fields: [
        {
          name: "subject",
          label: copy.subject,
          type: FieldType.Text,
          required: true,
          placeholder: copy.subjectPlaceholder,
          gridSize: { xs: 12, sm: 12 },
        } as FieldConfig<ProspectReachOutEmailValues>,
        {
          name: "htmlContent",
          label: copy.message,
          type: FieldType.RichText,
          required: true,
          placeholder: copy.messagePlaceholder,
          gridSize: { xs: 12, sm: 12 },
        } as FieldConfig<ProspectReachOutEmailValues>,
      ],
    }],
  }], [copy.message, copy.messagePlaceholder, copy.subject, copy.subjectPlaceholder]);

  const submit = handleSubmit(async (values) => {
    if (clients && selectedRecipients.length === 0) {
      setError("Select at least one email recipient.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      await onSend(clients ? { ...values, selectedRecipients } : values);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : copy.sendFailed);
    } finally {
      setSending(false);
    }
  });

  const hasClients = Boolean(clients && clients.length > 0);
  const query = searchTerm.trim().toLocaleLowerCase();
  const submitDisabled = disabled || sending || (hasClients && selectedRecipients.length === 0);

  return (
    <form
      className={[styles.prospectReachOutEmail, className].filter(Boolean).join(" ")}
      onSubmit={submit}
      data-test-id={dataTestId}
      data-testid={dataTestId}
    >
      {hasClients && clients && (
        <Stack spacing={1.5} sx={{ mb: 2.5 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <Typography variant="subtitle1" fontWeight={700} color="#173e2c">
              Choose email recipients ({selectedRecipients.length} selected)
            </Typography>
            <div style={{ width: "min(100%, 280px)" }}>
              <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                onClear={() => setSearchTerm("")}
                placeholder="Filter email addresses..."
                inputAriaLabel="Filter email addresses"
                minCharacters={0}
              />
            </div>
          </div>

          {clients.map((client) => {
            const clientKey = String(client.id);
            const allEmails = [...new Set([...client.emails, ...(customByClient[clientKey] ?? [])])];
            const filtered = query ? allEmails.filter((email) => email.toLocaleLowerCase().includes(query)) : allEmails;
            const selected = selectedByClient[clientKey] ?? [];

            return (
              <section
                key={clientKey}
                style={{
                  border: "1px solid #dce9df",
                  borderRadius: 12,
                  padding: "14px 16px",
                  background: "#f7fbf8",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <Typography variant="subtitle2" fontWeight={700} color="#173e2c">
                    {client.name} · {selected.length} / {allEmails.length} selected
                  </Typography>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Button
                      type="button"
                      size="small"
                      variant="outlined"
                      color="success"
                      disabled={disabled || sending}
                      onClick={() => setAllForClient(clientKey, allEmails)}
                      sx={{ textTransform: "none", fontWeight: 600, py: 0.25, px: 1.25, fontSize: 12 }}
                    >
                      Select all
                    </Button>
                    <Button
                      type="button"
                      size="small"
                      variant="text"
                      color="inherit"
                      disabled={disabled || sending}
                      onClick={() => setAllForClient(clientKey, [])}
                      sx={{ textTransform: "none", fontWeight: 600, py: 0.25, px: 1.25, fontSize: 12, color: "#647b6c" }}
                    >
                      Clear
                    </Button>
                  </div>
                </div>

                {filtered.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {allEmails.length === 0 ? "No email address available. Add one below." : `No email matches "${searchTerm}".`}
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
                    {filtered.map((email) => (
                      <FormControlLabel
                        key={email}
                        control={(
                          <Checkbox
                            size="small"
                            disabled={disabled || sending}
                            checked={selected.includes(email)}
                            onChange={(event) => toggleRecipient(clientKey, email, event.target.checked)}
                            inputProps={{ "aria-label": `Select ${email}` }}
                            sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#087d70" } }}
                          />
                        )}
                        label={
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, overflowWrap: "anywhere" }}>
                            <EmailOutlined sx={{ fontSize: 15, color: "#087d70" }} />
                            {email}
                          </span>
                        }
                        sx={{ mr: 0, minWidth: 0, "& .MuiFormControlLabel-label": { fontSize: 12.5, overflowWrap: "anywhere" } }}
                      />
                    ))}
                  </div>
                )}

                <AddEmailRecipientRow
                  disabled={disabled || sending}
                  onAdd={(email) => addCustomEmail(clientKey, email)}
                />
              </section>
            );
          })}
        </Stack>
      )}

      <PolyForm<ProspectReachOutEmailValues>
        cards={cards}
        control={control as unknown as PolyFormProps<ProspectReachOutEmailValues>["control"]}
        errors={errors}
        setValue={setValue as PolyFormProps<ProspectReachOutEmailValues>["setValue"]}
        trigger={trigger as PolyFormProps<ProspectReachOutEmailValues>["trigger"]}
        disabled={disabled || sending}
      />
      {error && <div className={styles.prospectReachOutEmailError} role="alert">{error}</div>}
      <div className={styles.prospectReachOutEmailActions}>
        <Button
          type="submit"
          variant="contained"
          color="success"
          disabled={submitDisabled}
          data-test-id={`${dataTestId}-send`}
          data-testid={`${dataTestId}-send`}
          startIcon={sending ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {sending ? copy.sending : submitLabel ?? copy.send}
        </Button>
      </div>
    </form>
  );
}

export default ProspectReachOutEmail;
