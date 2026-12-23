import { memo, useCallback, useMemo, useState } from "react";
import { Add, PhoneIphoneOutlined } from "@mui/icons-material";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import { Button, Checkbox, CircularProgress, FormControlLabel, Stack, Typography } from "@mui/material";
import { FieldType, PhoneInput, PolyForm, type FieldConfig, type FormCardConfig, type PolyFormProps } from "@simplishelf/polyform";
import { useForm } from "react-hook-form";
import { SearchInput } from "../Primitives/inputs";
import { toast } from "../Toast";
import styles from "../../styles/customer.module.scss";

export interface ProspectReachOutSmsClient {
  id: string | number;
  name: string;
  phones: readonly string[];
  defaultSelectedPhones?: readonly string[];
}

export interface ProspectReachOutSmsRecipient {
  clientId: string | number;
  clientName: string;
  phone: string;
}

export interface ProspectReachOutSmsValues {
  message: string;
  selectedRecipients?: ProspectReachOutSmsRecipient[];
}

export interface ProspectReachOutSmsLabels {
  message: string;
  messagePlaceholder: string;
  send: string;
  sending: string;
  sendFailed: string;
}

export interface ProspectReachOutSmsProps {
  /** Optional list of clients whose phone checkboxes are rendered above the SMS composer. */
  clients?: readonly ProspectReachOutSmsClient[];
  onSend: (values: ProspectReachOutSmsValues) => void | Promise<void>;
  defaultMessage?: string;
  labels?: Partial<ProspectReachOutSmsLabels>;
  disabled?: boolean;
  submitLabel?: string;
  dataTestId?: string;
  className?: string;
}

const DEFAULT_LABELS: ProspectReachOutSmsLabels = {
  message: "SMS message",
  messagePlaceholder: "Write a short, clear message to this business…",
  send: "Send SMS",
  sending: "Sending SMS…",
  sendFailed: "SMS could not be sent. Check the provider connection and try again.",
};

const isValidPhone = (value: string): boolean => value.replace(/\D/g, "").length >= 7;

const AddPhoneRecipientRow = memo(function AddPhoneRecipientRow({
  onAdd,
  disabled,
}: Readonly<{
  onAdd: (phone: string) => boolean;
  disabled?: boolean;
}>): JSX.Element {
  const [draft, setDraft] = useState("");
  const handleAdd = () => {
    if (onAdd(draft)) setDraft("");
  };
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "flex-end" }}>
      <div style={{ flex: 1, width: "100%" }}>
        <PhoneInput
          size="small"
          fullWidth
          defaultCountry="US"
          label="Add phone number"
          value={draft}
          disabled={disabled}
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
          height: 40,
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

/** Standalone PolyForm SMS composer for prospect outreach with optional multi-client phone checkboxes and segment counter. */
export function ProspectReachOutSms({
  clients,
  onSend,
  defaultMessage = "",
  labels,
  disabled = false,
  submitLabel,
  dataTestId = "prospect-reach-out-sms",
  className,
}: Readonly<ProspectReachOutSmsProps>): JSX.Element {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedByClient, setSelectedByClient] = useState<Record<string, string[]>>(() => {
    if (!clients) return {};
    return Object.fromEntries(
      clients.map((client) => [
        String(client.id),
        client.defaultSelectedPhones
          ? [...client.defaultSelectedPhones]
          : client.phones.slice(0, 1),
      ]),
    );
  });
  const [customByClient, setCustomByClient] = useState<Record<string, string[]>>({});

  const selectedRecipients = useMemo<ProspectReachOutSmsRecipient[]>(() => {
    if (!clients) return [];
    const seen = new Set<string>();
    const unique: ProspectReachOutSmsRecipient[] = [];
    for (const client of clients) {
      const key = String(client.id);
      for (const phone of selectedByClient[key] ?? []) {
        const normalized = phone.replace(/\D/g, "");
        if (!normalized || seen.has(normalized)) continue;
        seen.add(normalized);
        unique.push({
          clientId: client.id,
          clientName: client.name,
          phone: phone.trim(),
        });
      }
    }
    return unique;
  }, [clients, selectedByClient]);

  const toggleRecipient = useCallback((clientKey: string, phone: string, checked: boolean) => {
    setSelectedByClient((current) => {
      const existing = current[clientKey] ?? [];
      const next = checked
        ? [...new Set([...existing, phone])]
        : existing.filter((item) => item !== phone);
      return { ...current, [clientKey]: next };
    });
  }, []);

  const setAllForClient = useCallback((clientKey: string, phones: string[]) => {
    setSelectedByClient((current) => ({ ...current, [clientKey]: phones }));
  }, []);

  const addCustomPhone = useCallback((clientKey: string, rawPhone: string): boolean => {
    const phone = rawPhone.trim();
    if (!isValidPhone(phone)) {
      toast.warning("Enter a valid phone number.");
      return false;
    }
    setCustomByClient((current) => ({
      ...current,
      [clientKey]: [...new Set([...(current[clientKey] ?? []), phone])],
    }));
    toggleRecipient(clientKey, phone, true);
    return true;
  }, [toggleRecipient]);

  const { control, handleSubmit, watch, formState: { errors }, setValue, trigger } = useForm<ProspectReachOutSmsValues>({
    defaultValues: { message: defaultMessage },
  });

  const messageValue = watch("message") ?? "";
  const charCount = messageValue.length;
  const segments = charCount === 0 ? 0 : Math.ceil(charCount / 160);

  const cards = useMemo<Array<FormCardConfig<ProspectReachOutSmsValues>>>(() => [{
    id: "prospect-reach-out-sms",
    appearance: "embedded",
    sections: [{
      fields: [
        {
          name: "message",
          label: copy.message,
          type: FieldType.Textarea,
          rows: 5,
          required: true,
          placeholder: copy.messagePlaceholder,
          gridSize: { xs: 12, sm: 12 },
        } as FieldConfig<ProspectReachOutSmsValues>,
      ],
    }],
  }], [copy.message, copy.messagePlaceholder]);

  const submit = handleSubmit(async (values) => {
    if (clients && selectedRecipients.length === 0) {
      setError("Select at least one phone recipient.");
      return;
    }
    if (!values.message.trim()) {
      setError("Write a message before sending.");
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
  const submitDisabled = disabled || sending || !messageValue.trim() || (hasClients && selectedRecipients.length === 0);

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
              Choose phone recipients ({selectedRecipients.length} selected)
            </Typography>
            <div style={{ width: "min(100%, 280px)" }}>
              <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                onClear={() => setSearchTerm("")}
                placeholder="Filter phone numbers..."
                inputAriaLabel="Filter phone numbers"
                minCharacters={0}
              />
            </div>
          </div>

          {clients.map((client) => {
            const clientKey = String(client.id);
            const allPhones = [...new Set([...client.phones, ...(customByClient[clientKey] ?? [])])];
            const filtered = query ? allPhones.filter((phone) => phone.toLocaleLowerCase().includes(query)) : allPhones;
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
                    {client.name} · {selected.length} / {allPhones.length} selected
                  </Typography>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Button
                      type="button"
                      size="small"
                      variant="outlined"
                      color="success"
                      disabled={disabled || sending}
                      onClick={() => setAllForClient(clientKey, allPhones)}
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
                    {allPhones.length === 0 ? "No phone number available. Add one below." : `No phone number matches "${searchTerm}".`}
                  </Typography>
                ) : (
                  <div
                    style={{
                      maxHeight: 170,
                      overflowY: "auto",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                      gap: "2px 12px",
                      padding: "6px 8px",
                      background: "#fff",
                      borderRadius: 10,
                      border: "1px solid #e2ece5",
                    }}
                  >
                    {filtered.map((phone) => (
                      <FormControlLabel
                        key={phone}
                        control={(
                          <Checkbox
                            size="small"
                            disabled={disabled || sending}
                            checked={selected.includes(phone)}
                            onChange={(event) => toggleRecipient(clientKey, phone, event.target.checked)}
                            inputProps={{ "aria-label": `Select ${phone}` }}
                            sx={{ color: "#94a3b8", "&.Mui-checked": { color: "#087d70" } }}
                          />
                        )}
                        label={
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, overflowWrap: "anywhere" }}>
                            <PhoneIphoneOutlined sx={{ fontSize: 15, color: "#087d70" }} />
                            {phone}
                          </span>
                        }
                        sx={{ mr: 0, minWidth: 0, "& .MuiFormControlLabel-label": { fontSize: 12.5, overflowWrap: "anywhere" } }}
                      />
                    ))}
                  </div>
                )}

                <AddPhoneRecipientRow
                  disabled={disabled || sending}
                  onAdd={(phone) => addCustomPhone(clientKey, phone)}
                />
              </section>
            );
          })}
        </Stack>
      )}

      <PolyForm<ProspectReachOutSmsValues>
        cards={cards}
        control={control as unknown as PolyFormProps<ProspectReachOutSmsValues>["control"]}
        errors={errors}
        setValue={setValue as PolyFormProps<ProspectReachOutSmsValues>["setValue"]}
        trigger={trigger as PolyFormProps<ProspectReachOutSmsValues>["trigger"]}
        disabled={disabled || sending}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 12,
          color: "#647b6c",
          marginTop: 6,
        }}
      >
        <span>Standard GSM-7 SMS segment limit: 160 characters</span>
        <strong style={{ color: charCount > 320 ? "#b91c1c" : "#173e2c" }}>
          {charCount} chars · {segments} {segments === 1 ? "segment" : "segments"}
        </strong>
      </div>
      {error && <div className={styles.prospectReachOutEmailError} role="alert">{error}</div>}
      <div className={styles.prospectReachOutEmailActions}>
        <Button
          type="submit"
          variant="contained"
          color="success"
          startIcon={sending ? <CircularProgress size={16} color="inherit" /> : <SendOutlinedIcon />}
          disabled={submitDisabled}
          data-test-id={`${dataTestId}-send`}
          sx={{ fontWeight: 700, textTransform: "none", borderRadius: 2 }}
        >
          {sending ? copy.sending : (submitLabel ?? copy.send)}
        </Button>
      </div>
    </form>
  );
}

export default ProspectReachOutSms;
